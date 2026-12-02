import { CAN_CAPACITY, CROPS, DAYS_PER_SEASON, SEASONS, TOOLS, YEAR_DAYS } from './config.js';
import { advanceDay, buySeed, createGarden, produceValue, refillCan, score, seasonIndex, sellBasket, tendPlot, totalHarvest } from './world.js';
import { createRenderer, inventoryIcon, plotBox } from './render.js';
import { bindInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const get = id => document.getElementById(id);
const canvas = get('garden');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) >>> 0;
const shot = params.get('shot');
const staged = ['start', 'play', 'harvest', 'end'].includes(shot) ? stageShot(shot, seed) : null;
const draw = createRenderer(canvas, seed);
const sound = createAudio();
const live = 'Plant a seed, then water its soil before nightfall.';
const toolNotes = ['Choose a seed and an empty plot.', 'Soak a plot for three nights of moisture.', 'Pick a crop marked with a gold diamond.', 'Spend 3 coins to boost one watered night.'];
let garden = staged?.garden ?? createGarden();
let screen = staged ? ({ start: 'title', end: 'over' }[shot] ?? 'play') : 'title';
let tool = shot === 'play' ? 1 : shot === 'harvest' ? 2 : 0;
let selectedSeed = 0;
let selectedPlot = shot === 'play' ? 10 : -1;
let muted = false;
let frozen = Boolean(staged);
let time = 0;
let nightStart = null;
let effects = [];

function overnightText(summary) {
  return `${summary.grew} grew · ${summary.ripened} ripened · ${summary.dry} dry · +${summary.earned} coins in sales`;
}

function note(message, label = 'FIELD NOTES') {
  get('journal-label').textContent = label;
  get('status').textContent = message;
}

function calendarDates(start, current, year) {
  return Array.from({ length: DAYS_PER_SEASON }, (_, i) => {
    const day = start + i;
    const state = day === current ? ' today' : day < current ? ' past' : '';
    const label = day === current ? ' aria-current="date"' : '';
    return `<span class="date${state}"${label}${year ? ' title="Next year"' : ''}>${day}</span>`;
  }).join('');
}

function buildShelf() {
  get('seeds').innerHTML = CROPS.map((crop, i) => `
    <div class="seed-row">
      <button class="packet" id="seed-${i}" data-seed="${i}" title="${crop.value} coins per crop. Favored season speeds growth and doubles harvest.">
        <img alt="" src="${inventoryIcon(i, true)}">
        <span><strong>${crop.name}</strong><small>${SEASONS[crop.season].name} · ${crop.days} nights base</small></span>
        <b id="stock-${i}"></b>
      </button>
      <button class="buy" data-buy="${i}" aria-label="Buy ${crop.name} seed for ${crop.cost} coins">+${crop.cost} <span aria-hidden="true">¢</span></button>
    </div>`).join('');
  get('basket').innerHTML = CROPS.map((crop, i) => `
    <div class="produce" title="${crop.name} · ${crop.value} coins each">
      <img alt="${crop.name}" src="${inventoryIcon(i, false)}"><strong id="picked-${i}"></strong>
    </div>`).join('');
  get('tools').innerHTML = TOOLS.map((name, i) =>
    `<button data-tool="${i}" title="${toolNotes[i]}"><kbd>${i + 1}</kbd>${name}</button>`).join('');
}

function updateHud() {
  const season = seasonIndex(garden.day);
  const nextIndex = (season + 1) % SEASONS.length;
  const next = SEASONS[nextIndex];
  const nextYear = nextIndex === 0;
  const active = screen === 'play' && nightStart === null;
  get('coins').textContent = garden.coins;
  get('water').textContent = `${garden.water} / ${CAN_CAPACITY}`;
  get('score').textContent = score(garden);
  get('season').textContent = `${SEASONS[season].name} · Day ${garden.day}`;
  get('dates').style.setProperty('--season', SEASONS[season].color);
  get('dates').innerHTML = calendarDates(season * DAYS_PER_SEASON + 1, garden.day, false);
  get('next').style.setProperty('--next', next.color);
  get('next').innerHTML = `<strong>${nextYear ? 'Next ' : ''}${next.name}</strong>${calendarDates(nextIndex * DAYS_PER_SEASON + 1, 0, nextYear)}`;
  get('fill-price').textContent = garden.freeFill ? 'FREE' : '2¢';
  get('sell').textContent = `Sell basket · ${produceValue(garden.basket)} coins`;
  get('well').disabled = !active;
  get('sell').disabled = !active || !produceValue(garden.basket);
  get('end-day').disabled = !active;
  get('end-day').innerHTML = `${garden.day === YEAR_DAYS ? 'Finish Year' : 'End Day'} <kbd>Space</kbd>`;
  get('mute').innerHTML = `Sound ${muted ? 'off' : 'on'} <kbd>M</kbd>`;
  get('mute').setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  document.querySelectorAll('[data-tool]').forEach(button => {
    button.disabled = !active;
    button.setAttribute('aria-pressed', Number(button.dataset.tool) === tool);
  });
  CROPS.forEach((crop, i) => {
    get(`stock-${i}`).textContent = garden.seeds[i];
    get(`picked-${i}`).textContent = garden.basket[i];
    get(`seed-${i}`).disabled = !active;
    get(`seed-${i}`).setAttribute('aria-pressed', i === selectedSeed);
    document.querySelector(`[data-buy="${i}"]`).disabled = !active || garden.coins < crop.cost;
  });
  document.body.dataset.screen = screen;
}

function paintOverlay() {
  get('overlay').hidden = screen === 'play';
  if (screen === 'play') return;
  const title = get('overlay-title');
  const copy = get('overlay-copy');
  const kicker = get('overlay-kicker');
  const primary = get('primary');
  if (screen === 'title') {
    kicker.textContent = 'FOUR SEASONS · TWENTY-EIGHT DAYS';
    title.textContent = 'Emberbrook Garden';
    copy.innerHTML = '<p>Bring six hillside beds to life before the year turns.</p><div class="steps"><span><b>1–4</b> · Plant, water, harvest or compost</span><span><b>Click a bed</b> · Apply the selected tool to a plot</span><span><b>Space</b> · End the day and grow overnight</span><span><b>P / R / M</b> · Pause, restart or mute</span></div>';
    primary.textContent = 'Open the garden';
  } else if (screen === 'over') {
    const best = garden.totals.indexOf(Math.max(...garden.totals));
    kicker.textContent = 'WINTER · DAY 28 COMPLETE';
    title.textContent = 'Year in bloom';
    copy.innerHTML = `<div class="results">
      <div><strong>${score(garden)}</strong><span>Final score</span></div>
      <div><strong>${totalHarvest(garden)}</strong><span>Produce picked</span></div>
      <div><strong>${garden.coins}</strong><span>Coins in purse</span></div>
    </div><p>Best crop · ${garden.totals[best] ? CROPS[best].name + ' · ' + garden.totals[best] + ' picked' : 'No harvest this year'}</p>`;
    primary.textContent = 'Plant a new year';
  } else {
    kicker.textContent = 'FIELD NOTES';
    title.textContent = 'Garden paused';
    copy.innerHTML = '<p>Your terraces will keep until you return.</p>';
    primary.textContent = 'Resume tending';
  }
}

function openGarden() {
  garden = createGarden();
  tool = selectedSeed = 0;
  selectedPlot = -1;
  effects = [];
  nightStart = null;
  frozen = false;
  screen = 'play';
  note(live);
  updateHud();
  paintOverlay();
  canvas.focus();
}

function resume() {
  screen = 'play';
  updateHud();
  paintOverlay();
  canvas.focus();
}

function respond(outcome, x, y) {
  if (!outcome) return;
  note(outcome.message);
  sound(outcome.kind, muted);
  if (outcome.floating) effects.push({ x, y, text: outcome.floating, kind: outcome.kind, time });
  updateHud();
}

function available() {
  return screen === 'play' && nightStart === null;
}

function usePlot(index) {
  if (!available()) return;
  selectedPlot = index;
  frozen = false;
  const cell = plotBox(index);
  respond(tendPlot(garden, index, tool, selectedSeed), cell.x + cell.w / 2, cell.y + 24);
}

function chooseTool(index) {
  if (!available()) return;
  frozen = false;
  tool = index;
  note(toolNotes[index]);
  updateHud();
}

function endDay() {
  if (screen === 'title' || screen === 'over') {
    openGarden();
  } else if (available()) {
    frozen = false;
    nightStart = time;
    sound('night', muted);
    note('The terraces settle for the night.', 'NIGHTFALL');
    updateHud();
  }
}

function finishNight() {
  const summary = advanceDay(garden);
  nightStart = null;
  note(overnightText(summary), garden.done ? 'FINAL NIGHT' : 'OVERNIGHT REPORT');
  if (garden.done) screen = 'over';
  updateHud();
  paintOverlay();
  if (garden.done) get('primary').focus();
}

function pause() {
  if (screen === 'paused') resume();
  else if (available()) {
    screen = 'paused';
    updateHud();
    paintOverlay();
    get('primary').focus();
  }
}

function mute() {
  muted = !muted;
  updateHud();
}

buildShelf();
get('tools').addEventListener('click', event => {
  const button = event.target.closest('[data-tool]');
  if (button) {
    chooseTool(Number(button.dataset.tool));
    canvas.focus();
  }
});
get('seeds').addEventListener('click', event => {
  if (!available()) return;
  const button = event.target.closest('button');
  if (!button) return;
  frozen = false;
  if ('seed' in button.dataset) {
    selectedSeed = Number(button.dataset.seed);
    chooseTool(0);
    canvas.focus();
  } else {
    respond(buySeed(garden, Number(button.dataset.buy)), 804, 158);
  }
});
get('well').addEventListener('click', () => {
  frozen = false;
  respond(refillCan(garden), 737, 133);
  canvas.focus();
});
get('sell').addEventListener('click', () => {
  frozen = false;
  respond(sellBasket(garden), 765, 169);
  canvas.focus();
});
get('end-day').addEventListener('click', () => {
  endDay();
  canvas.focus();
});
get('primary').addEventListener('click', () => screen === 'paused' ? resume() : openGarden());
get('mute').addEventListener('click', mute);
bindInput(canvas, {
  hover: index => { if (available()) selectedPlot = index; },
  plot: usePlot,
  keyboardPlot: () => usePlot(Math.max(0, selectedPlot)),
  move: direction => {
    if (available()) selectedPlot = Math.max(0, Math.min(23, Math.max(0, selectedPlot) + direction));
  },
  tool: chooseTool,
  day: endDay,
  pause,
  mute,
  restart: openGarden,
});

note(staged?.overnight ? overnightText(staged.overnight) : live, garden.done ? 'FINAL NIGHT' : staged ? 'OVERNIGHT REPORT' : 'FIELD NOTES');
if (staged?.sale?.floating) {
  note(staged.sale.message, 'MARKET RECEIPT');
  effects.push({ x: 762, y: 184, text: staged.sale.floating, kind: 'harvest', time: -.35 });
}
updateHud();
paintOverlay();

let previous = performance.now();
function frame(now) {
  if (!frozen && screen !== 'paused') time += Math.min(.05, (now - previous) / 1000);
  previous = now;
  if (nightStart !== null && time - nightStart >= .42) finishNight();
  effects = effects.filter(effect => time - effect.time < 1.25);
  const dusk = nightStart === null ? 0 : Math.sin((time - nightStart) / .42 * Math.PI);
  draw(garden, time, selectedPlot, effects, dusk);
  window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
