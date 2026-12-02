import { CROPS, SEASONS } from './config.js';
import { createRandom } from './random.js';
import { isRipe, seasonIndex } from './world.js';

const W = 880;
const H = 500;
const CELL = 85;

function shape(ctx, fill, points, stroke, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function oval(ctx, fill, x, y, rx, ry, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(ctx, fill, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, stroke, width, ...points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function paintProduce(ctx, index, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const color = CROPS[index].color;
  if (index === 0) {
    for (let p = 0; p < 8; p++) {
      const a = p * Math.PI / 4;
      oval(ctx, color, Math.cos(a) * 10, Math.sin(a) * 10, 8, 4.4, a);
    }
    oval(ctx, '#9d522c', 0, 0, 8, 8);
    oval(ctx, '#d99a4d', -2, -2, 4, 3);
  } else if (index === 1) {
    for (const [bx, by] of [[-8, -4], [7, -6], [0, 5], [9, 5], [2, 12]]) {
      oval(ctx, '#594678', bx, by, 6.7, 7.2);
      oval(ctx, color, bx - 1, by - 2, 5, 5);
      oval(ctx, '#e8daf5', bx - 2, by - 4, 1.6, 1.5);
    }
  } else if (index === 2) {
    shape(ctx, color, [[-10, -6], [-6, -10], [7, -10], [11, -4], [5, 9], [-2, 17], [-5, 8]]);
    line(ctx, '#e16c35', 2, [-7, -1], [0, 1]);
    line(ctx, '#ffd388', 2, [4, -5], [8, -4]);
    line(ctx, '#91ac56', 3, [0, -7], [-5, -17], [1, -12], [6, -19]);
  } else {
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.bezierCurveTo(15, -20, 18, 14, -14, 15);
    ctx.bezierCurveTo(-3, 8, -16, -1, -9, -10);
    ctx.fillStyle = color;
    ctx.fill();
    line(ctx, '#ffad79', 3, [-6, -7], [1, -6], [5, -1]);
    line(ctx, '#87a75b', 3, [-4, -10], [-8, -17], [-13, -17]);
  }
  ctx.restore();
}

export function inventoryIcon(index, packet) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext('2d');
  if (packet) {
    box(ctx, '#c68f59', 9, 3, 54, 66, 7);
    box(ctx, '#edc992', 12, 9, 48, 54, 4);
    line(ctx, '#aa754b', 2, [15, 15], [57, 15]);
    line(ctx, '#aa754b', 2, [15, 57], [57, 57]);
  }
  paintProduce(ctx, index, 36, 36, packet ? 1.13 : 1.66);
  return canvas.toDataURL();
}

function paintLandscape(ctx, seed, season) {
  const rng = createRandom(seed);
  const gradient = ctx.createLinearGradient(0, 0, 0, 171);
  gradient.addColorStop(0, SEASONS[season].sky[0]);
  gradient.addColorStop(1, SEASONS[season].sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  oval(ctx, '#ffe4a063', 591, 58, 48, 48);
  oval(ctx, '#ffe7aa', 591, 58, 29, 29);
  for (let i = 0; i < 12; i++) {
    oval(ctx, '#ffe2ae75', rng() * W, 16 + rng() * 71, 26 + rng() * 91, 1 + rng() * 3);
  }
  shape(ctx, '#a47470', [[0, 109], [92, 68], [173, 95], [244, 49], [310, 80], [345, 63], [425, 109], [468, 99], [550, 132], [671, 89], [721, 105], [787, 51], [880, 91], [880, 260], [0, 260]]);
  shape(ctx, '#946a5f', [[0, 131], [107, 91], [203, 137], [279, 111], [369, 140], [451, 116], [559, 147], [606, 118], [668, 143], [779, 100], [880, 144], [880, 260], [0, 260]]);
  ctx.fillStyle = ['#999558', '#9b9052', '#aa874d', '#93916c'][season];
  ctx.fillRect(0, 153, W, H - 153);
  shape(ctx, '#777e4c', [[0, 171], [58, 132], [145, 124], [222, 137], [324, 163], [387, 153], [478, 170], [623, 131], [774, 127], [880, 162], [880, 204], [0, 204]]);
  for (let i = 0; i < 68; i++) {
    const x = rng() * W;
    const y = 137 + rng() * 43;
    const s = 5 + rng() * 16;
    shape(ctx, i % 2 ? '#646c48' : '#555f42', [[x, y - s], [x - s * .35, y], [x + s * .4, y]]);
  }
  shape(ctx, '#b0925c', [[478, 163], [503, 163], [462, 203], [471, 500], [408, 500], [422, 208]]);
  shape(ctx, '#c4a26d', [[483, 164], [495, 164], [451, 212], [464, 500], [420, 500], [430, 208]]);
  for (let i = 0; i < 2300; i++) {
    const x = rng() * W;
    const y = 175 + rng() * 325;
    oval(ctx, i % 3 ? '#e2bc753b' : '#464d3334', x, y, 1 + rng() * 3, .6 + rng());
  }
  for (const y of [268, 373, 478]) {
    box(ctx, '#b79a63', 8, y, 863, 14, 7);
    line(ctx, '#ebc88365', 2, [17, y + 2], [856, y + 2]);
  }
  paintCabin(ctx);
  paintWell(ctx);
  for (let i = 0; i < 235; i++) {
    const x = rng() * W;
    const y = 188 + rng() * 312;
    if ((x > 33 && x < 394) || (x > 486 && x < 846) || (x > 424 && x < 455)) continue;
    line(ctx, '#666c41', 1.3, [x, y], [x - 3, y - 6], [x, y - 3], [x + 4, y - 8]);
    if (i % 3 === 0) oval(ctx, i % 2 ? '#fbd587' : '#f0aa8e', x + 4, y - 8, 2.1, 1.8);
  }
}

function paintCabin(ctx) {
  oval(ctx, '#585c3d91', 216, 166, 74, 9);
  shape(ctx, '#a5734c', [[162, 117], [241, 117], [241, 165], [162, 165]]);
  shape(ctx, '#cd9c62', [[241, 119], [268, 110], [268, 154], [241, 165]]);
  for (let y = 126; y < 165; y += 8) line(ctx, '#65463079', 1, [164, y], [239, y]);
  box(ctx, '#564032', 210, 130, 18, 35, 3);
  box(ctx, '#633d30', 173, 131, 26, 20, 2);
  box(ctx, '#ffd681', 176, 134, 20, 14, 1);
  line(ctx, '#93613f', 2, [186, 134], [186, 148]);
  box(ctx, '#774d42', 227, 72, 13, 37, 2);
  shape(ctx, '#703e36', [[148, 121], [182, 86], [235, 82], [281, 111], [242, 126]]);
  shape(ctx, '#9c5342', [[182, 86], [235, 82], [281, 111], [224, 114]]);
  line(ctx, '#d68962', 3, [148, 121], [182, 86], [235, 82]);
  for (let i = 0; i < 3; i++) oval(ctx, '#fae2b04f', 235 + i * 12, 68 - i * 8, 9 + i * 3, 4);
}

function paintWell(ctx) {
  oval(ctx, '#4e533c79', 738, 166, 43, 10);
  box(ctx, '#76695b', 710, 139, 55, 25, 8);
  oval(ctx, '#ab9981', 737, 140, 30, 10);
  oval(ctx, '#567c79', 737, 140, 23, 6);
  line(ctx, '#644331', 5, [715, 140], [715, 111]);
  line(ctx, '#644331', 5, [760, 140], [760, 111]);
  shape(ctx, '#9b5342', [[700, 117], [726, 94], [750, 94], [775, 117]]);
  line(ctx, '#df9869', 3, [700, 118], [775, 118]);
}

export function plotBox(index) {
  const bed = Math.floor(index / 4);
  return {
    x: (bed % 2 ? 493 : 47) + index % 4 * CELL,
    y: 190 + Math.floor(bed / 2) * 104,
    w: CELL,
    h: 74,
  };
}

export function plotAt(x, y) {
  for (let i = 0; i < 24; i++) {
    const cell = plotBox(i);
    if (x >= cell.x && x < cell.x + cell.w && y >= cell.y && y < cell.y + cell.h) return i;
  }
  return -1;
}

function paintBed(ctx, bed) {
  const { x, y } = plotBox(bed * 4);
  box(ctx, '#51452d88', x - 12, y + 9, 366, 77, 11);
  box(ctx, '#65412d', x - 10, y - 8, 360, 92, 9);
  box(ctx, '#c18b59', x - 10, y - 10, 360, 84, 9);
  box(ctx, '#694635', x - 4, y - 3, 348, 72, 5);
  line(ctx, '#ebba7e', 2, [x - 2, y - 9], [x + 339, y - 9]);
  line(ctx, '#905c3f', 2, [x - 3, y + 77], [x + 343, y + 77]);
  for (const offset of [-6, 345]) oval(ctx, '#704a36', x + offset, y + 73, 2, 2);
}

function paintPlant(ctx, plot, x, y, time, index) {
  const crop = CROPS[plot.crop];
  const ripe = isRipe(plot);
  const stage = ripe ? 2 : Number(plot.growth > 0);
  const size = [0.45, 0.8, 1][stage];
  const stem = [33, 33, 25, 38][plot.crop] * size;
  const sway = Math.sin(time * 2 + index) * size * 2;
  const leaf = crop.leaf;
  oval(ctx, '#271a1760', x, y + 4, 21 * size, 5);
  line(ctx, '#35482e', 5 * size, [x, y], [x - 2, y - stem * .55], [x + sway, y - stem]);
  const branches = plot.crop === 2 ? 4 : (stage ? 3 : 2);
  for (let i = 0; i < branches; i++) {
    const side = i % 2 ? 1 : -1;
    const up = y - (10 + i * 6) * size;
    const spread = (i > 1 ? 10 : 15) * size;
    const leafY = up - (plot.crop === 2 ? 12 : 5) * size;
    oval(ctx, '#42563a', x + side * spread * .82, leafY + 2, spread, 5.3 * size, side * .49);
    oval(ctx, leaf, x + side * spread, leafY, spread * .87, 4.8 * size, side * .49);
    line(ctx, '#dfd39272', 1, [x + side * 4, up - 1], [x + side * spread * 1.55, leafY + side]);
  }
  if (stage === 0) {
    oval(ctx, crop.color, x + sway, y - stem - 1, 3, 2.8);
  } else if (plot.crop === 2 && ripe) {
    paintProduce(ctx, plot.crop, x + 1, y - 9, .87);
  } else {
    paintProduce(ctx, plot.crop, x + sway, y - stem, ripe ? .97 : .46);
    if (ripe && (plot.crop === 1 || plot.crop === 3)) {
      paintProduce(ctx, plot.crop, x + 17, y - stem + 15, .60);
    }
  }
}

function paintPlot(ctx, plot, index, chosen, time) {
  const { x, y } = plotBox(index);
  const center = x + CELL / 2;
  box(ctx, ['#84583c', '#75503c', '#654b3b', '#574134'][plot.moisture], x, y, CELL - 3, 65, 4);
  for (let i = 0; i < 16; i++) {
    const px = x + 7 + (i * 29 + index * 19) % 68;
    const py = y + 6 + (i * 41 + index * 13) % 51;
    oval(ctx, i % 3 ? '#d399654e' : '#30201966', px, py, 1.4 + i % 3, 1);
  }
  if (plot.crop === null) {
    for (const dy of [19, 34, 49]) line(ctx, '#512f2464', 2, [x + 15, y + dy], [x + 65, y + dy - 3]);
  } else {
    paintPlant(ctx, plot, center, y + 60, time, index);
  }
  for (let i = 0; i < 3; i++) oval(ctx, i < plot.moisture ? '#a0d8d4' : '#b091765f', x + 9 + i * 7, y + 59, 2, 2);
  if (plot.compost) oval(ctx, '#dcaf74', x + 70, y + 58, 3, 3);
  if (isRipe(plot)) {
    shape(ctx, '#ffda78', [[x + 68, y + 5], [x + 73, y + 10], [x + 68, y + 15], [x + 63, y + 10]], '#764933');
  }
  if (chosen) {
    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, CELL - 5, 63, 5);
    ctx.strokeStyle = '#ffe7a1';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function paintCan(ctx, x, y, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.arc(-7, -3, 9, 1.6, 4.9);
  ctx.strokeStyle = '#b7e0d2';
  ctx.lineWidth = 3;
  ctx.stroke();
  shape(ctx, '#88c7bd', [[8, 1], [25, -11], [29, -7], [12, 9]], '#3e625b', 1.6);
  oval(ctx, '#b6e0cb', 28, -9, 4, 6, -.65);
  box(ctx, '#375b55', -10, -9, 26, 24, 5);
  box(ctx, '#76b5a7', -8, -8, 22, 20, 4);
  oval(ctx, '#bce3c9', 2, -8, 9, 2.6);
  line(ctx, '#a9d4b8', 2, [-4, -3], [-4, 7]);
  ctx.restore();
}

function paintGardener(ctx, time) {
  const x = 433;
  const y = 435;
  const bob = Math.sin(time * 2) * 1.3;
  oval(ctx, '#49352c6e', x, y + 27, 24, 7);
  ctx.save();
  ctx.translate(x, y + bob);
  line(ctx, '#4c392f', 8, [-7, 12], [-9, 24], [-14, 24]);
  line(ctx, '#4c392f', 8, [7, 12], [8, 24], [13, 24]);
  box(ctx, '#ac5d46', -13, -18, 25, 35, 8);
  box(ctx, '#d48e64', -12, -16, 22, 15, 7);
  box(ctx, '#5a6b53', -9, -5, 16, 21, 4);
  line(ctx, '#edb67d', 6, [8, -10], [18, -2], [22, -4]);
  oval(ctx, '#efb883', 1, -24, 12, 13);
  oval(ctx, '#5e3e31', -7, -23, 5, 9);
  oval(ctx, '#52382b', 7, -23, 1.5, 1.7);
  oval(ctx, '#d8a364', 0, -38, 13, 10);
  oval(ctx, '#f1c981', 1, -32, 21, 5.5);
  line(ctx, '#995c44', 3, [-10, -35], [10, -35]);
  paintCan(ctx, 27, 1);
  ctx.restore();
}

function paintEffects(ctx, effects, time) {
  for (const effect of effects) {
    const age = time - effect.time;
    const lift = age * 29;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1.25 - age) * 2.8);
    const tint = effect.kind === 'water' ? '#aaeced' : '#ffde8c';
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.4;
      const radius = 4 + age * (11 + i);
      oval(ctx, tint, effect.x + Math.cos(angle) * radius, effect.y + Math.sin(angle) * radius - lift, 2, 2.4);
    }
    ctx.font = 'bold 15px system-ui';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#3e281f';
    ctx.lineWidth = 4;
    ctx.strokeText(effect.text, effect.x, effect.y - lift - 15);
    ctx.fillStyle = tint;
    ctx.fillText(effect.text, effect.x, effect.y - lift - 15);
    ctx.restore();
  }
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const landscape = document.createElement('canvas');
  landscape.width = canvas.width;
  landscape.height = canvas.height;
  const scenery = landscape.getContext('2d');
  scenery.scale(canvas.width / W, canvas.height / H);
  ctx.scale(canvas.width / W, canvas.height / H);
  let lastSeason = -1;
  return (garden, time, selected, effects, dusk) => {
    const season = seasonIndex(garden.day);
    if (season !== lastSeason) {
      paintLandscape(scenery, seed, season);
      lastSeason = season;
    }
    ctx.drawImage(landscape, 0, 0, W, H);
    for (let b = 0; b < 6; b++) paintBed(ctx, b);
    garden.plots.forEach((plot, i) => paintPlot(ctx, plot, i, selected === i, time));
    paintGardener(ctx, time);
    paintEffects(ctx, effects, time);
    if (dusk) {
      ctx.fillStyle = `rgba(44, 27, 58, ${dusk * .43})`;
      ctx.fillRect(0, 0, W, H);
    }
  };
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return [(event.clientX - rect.left) * W / rect.width, (event.clientY - rect.top) * H / rect.height];
}
