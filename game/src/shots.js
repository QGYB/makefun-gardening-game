import { CROPS } from './config.js';
import { createRandom } from './random.js';
import { advanceDay, buySeed, createGarden, isRipe, refillCan, seasonIndex, sellBasket, tendPlot } from './world.js';

const TERRACE_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2];

function water(garden, index) {
  if (!garden.water) refillCan(garden);
  tendPlot(garden, index, 1, 0);
}

function workTerraces(garden, random, limit, keepRipe) {
  garden.plots.forEach((plot, index) => {
    if (isRipe(plot) && (!keepRipe || (index + garden.day) % 3 === 0)) tendPlot(garden, index, 2, 0);
  });
  if (garden.day % 3 === 0) sellBasket(garden);
  for (let index = 0; index < garden.plots.length && garden.day < 26; index++) {
    const plot = garden.plots[index];
    if (plot.crop !== null) continue;
    if (garden.plots.filter(cell => cell.crop !== null).length >= limit) break;
    const crop = garden.day < 13 ? TERRACE_PATTERN[index % TERRACE_PATTERN.length]
      : (seasonIndex(garden.day) + (random() > .73 ? 1 : 0)) % CROPS.length;
    if (!garden.seeds[crop]) buySeed(garden, crop);
    tendPlot(garden, index, 0, crop);
  }
  garden.plots.forEach((plot, index) => {
    if (plot.crop !== null && !isRipe(plot) && !plot.moisture) water(garden, index);
  });
}

export function stageShot(name, seed) {
  const garden = createGarden();
  const random = createRandom(seed);
  const target = { start: 4, play: 10, harvest: 11, end: 28 }[name];
  let overnight;
  while (garden.day < target) {
    const limit = Math.min(23, 4 + 2 * garden.day);
    workTerraces(garden, random, limit, garden.day < 12);
    overnight = advanceDay(garden);
  }
  if (name === 'end') {
    workTerraces(garden, random, 23, false);
    sellBasket(garden);
    for (const [index, crop] of [[0, 0], [4, 1], [13, 2], [21, 3]]) {
      buySeed(garden, crop);
      tendPlot(garden, index, 0, crop);
      if (index % 2 === 0) water(garden, index);
    }
    overnight = advanceDay(garden);
  }
  let sale;
  if (name === 'harvest') {
    garden.plots.forEach((plot, index) => {
      if (index % 2 === 0 && isRipe(plot)) tendPlot(garden, index, 2, 0);
    });
    sale = sellBasket(garden);
    garden.plots.forEach((plot, index) => {
      if (index % 3 === 0 && isRipe(plot)) tendPlot(garden, index, 2, 0);
    });
    buySeed(garden, 3);
    tendPlot(garden, 23, 0, 3);
  }
  if (name === 'play') {
    for (const index of [2, 6, 11]) tendPlot(garden, index, 2, 0);
    for (let crop = 0; crop < CROPS.length; crop++) {
      buySeed(garden, crop);
      buySeed(garden, crop);
    }
    for (const index of [19, 22, 23]) {
      if (garden.plots[index].crop !== null) continue;
      const crop = TERRACE_PATTERN[index % TERRACE_PATTERN.length];
      if (!garden.seeds[crop]) buySeed(garden, crop);
      tendPlot(garden, index, 0, crop);
      water(garden, index);
    }
    if (garden.water < 3) refillCan(garden);
  }
  return { garden, overnight, sale };
}
