import { CAN_CAPACITY, CROPS, DAYS_PER_SEASON, SEASONS, YEAR_DAYS } from './config.js';

export function seasonIndex(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function createGarden() {
  const garden = {
    day: 1, coins: 18, water: CAN_CAPACITY, freeFill: true, done: false,
    seeds: [5, 4, 3, 3], basket: [0, 0, 0, 0], totals: [0, 0, 0, 0],
    sales: 0,
    plots: Array.from({ length: 24 }, () => ({ crop: null, growth: 0, moisture: 0, compost: false })),
  };
  // A few plants survived the winter in the inherited beds.
  garden.plots[0] = { crop: 0, growth: 2, moisture: 1, compost: false };
  garden.plots[1] = { crop: 1, growth: 1, moisture: 2, compost: false };
  garden.plots[9] = { crop: 2, growth: 0, moisture: 2, compost: false };
  return garden;
}

export function produceValue(basket) {
  return basket.reduce((sum, count, index) => sum + count * CROPS[index].value, 0);
}

export function totalHarvest(garden) {
  return garden.totals.reduce((sum, count) => sum + count, 0);
}

export function score(garden) {
  return garden.coins + produceValue(garden.basket) + 2 * totalHarvest(garden);
}

export function isRipe(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

function result(kind, message, floating = '') {
  return { kind, message, floating };
}

export function tendPlot(garden, index, tool, seed) {
  const plot = garden.plots[index];
  if (!plot || garden.done) return null;
  if (tool === 0) {
    if (plot.crop !== null) return result('blocked', 'Choose an empty plot.');
    if (!garden.seeds[seed]) return result('blocked', 'Buy more of this seed from the shelf.');
    garden.seeds[seed]--;
    plot.crop = seed;
    plot.growth = 0;
    return result('plant', `Planted ${CROPS[seed].name}. Water it to grow overnight.`, '+ seed');
  }
  if (tool === 1) {
    if (plot.moisture === 3) return result('blocked', 'This soil is already soaked.');
    if (!garden.water) return result('blocked', 'The can is empty. Refill at the well.');
    garden.water--;
    plot.moisture = 3;
    return result('water', 'Watered soil holds moisture for three nights.', '+ moisture');
  }
  if (tool === 2) {
    if (!isRipe(plot)) return result('blocked', 'Harvest a ripe crop marked with a gold diamond.');
    const crop = CROPS[plot.crop];
    const quantity = seasonIndex(garden.day) === crop.season ? 2 : 1;
    garden.basket[plot.crop] += quantity;
    garden.totals[plot.crop] += quantity;
    plot.crop = null;
    plot.growth = 0;
    plot.compost = false;
    return result('harvest', `Picked ${quantity} × ${crop.name}. Sell it from the basket.`, `+${quantity} ${crop.name}`);
  }
  if (tool === 3) {
    if (plot.crop === null || isRipe(plot) || plot.compost) return result('blocked', 'Compost an unripe crop once before it grows.');
    if (garden.coins < 3) return result('blocked', 'Compost costs 3 coins.');
    garden.coins -= 3;
    plot.compost = true;
    return result('plant', 'Compost boosts the next watered night.', '+ compost');
  }
  return null;
}

export function refillCan(garden) {
  if (garden.done) return null;
  if (garden.water === CAN_CAPACITY) return result('blocked', 'The can is already full.');
  const cost = garden.freeFill ? 0 : 2;
  if (garden.coins < cost) return result('blocked', 'The well refills for free tomorrow.');
  garden.coins -= cost;
  garden.freeFill = false;
  garden.water = CAN_CAPACITY;
  return result('water', cost ? 'Refilled the can for 2 coins.' : 'Used today’s free refill.', 'Can refilled');
}

export function buySeed(garden, index) {
  if (garden.done) return null;
  const crop = CROPS[index];
  if (garden.coins < crop.cost) return result('blocked', 'Sell produce to afford this seed.');
  garden.coins -= crop.cost;
  garden.seeds[index]++;
  return result('plant', `Bought one ${crop.name} seed.`, '+1 seed');
}

export function sellBasket(garden) {
  if (garden.done) return null;
  const earned = produceValue(garden.basket);
  if (!earned) return result('blocked', 'The harvest basket is empty.');
  garden.basket.fill(0);
  garden.coins += earned;
  garden.sales += earned;
  return result('harvest', `Sold the basket for ${earned} coins.`, `+${earned} coins`);
}

export function advanceDay(garden) {
  if (garden.done) return null;
  const season = seasonIndex(garden.day);
  const overnight = { grew: 0, ripened: 0, dry: 0, earned: garden.sales };
  for (const plot of garden.plots) {
    if (plot.crop !== null && !isRipe(plot)) {
      if (plot.moisture) {
        const crop = CROPS[plot.crop];
        plot.growth = Math.min(crop.days, plot.growth + (crop.season === season ? 1.5 : 1) + Number(plot.compost));
        plot.compost = false;
        overnight.grew++;
        if (isRipe(plot)) overnight.ripened++;
      } else {
        overnight.dry++;
      }
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
  }
  garden.sales = 0;
  garden.done = garden.day === YEAR_DAYS;
  if (!garden.done) {
    garden.day++;
    garden.freeFill = true;
  }
  return overnight;
}
