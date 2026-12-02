// Verdant Acres rules and state, with no drawing and no browser in it: the garden
// plots, coins, seed and harvest inventories, seasons, weather, weeds, pests,
// fertilizer, quests and score. Days advance only when the player ends one, so
// soil moisture and growth carry between days exactly as the player left them.

import {
  DAYS_PER_SEASON, FERTILIZER_COST, GOLDEN_MULTIPLIER, QUESTS, SPRAY_COST,
  START_COINS, START_FERTILIZER, START_SEEDS, START_SPRAY, TOOLS, TOTAL_DAYS,
} from './config.js';
import { cropById, moistureFactor, seasonFactor } from './crops.js';
import { pickWeighted } from './random.js';

export const EVENT_HARVEST = 1;
export const EVENT_QUEST = 2;
export const EVENT_OVER = 4;
export const EVENT_DAY = 8;

const WEATHER_TABLE = [['sunny', 0.55], ['cloudy', 0.25], ['rainy', 0.2]];
const WEED_CHANCE = 0.08;
const PEST_CHANCE = 0.06;

function emptyPlot() {
  return {
    crop: null, growth: 0, moisture: 0.55, weed: false, pest: false,
    fert: false, perfect: true, wateredToday: false, daysGrown: 0,
  };
}

export function createGarden(random) {
  const plots = [];
  for (let index = 0; index < 18; index += 1) plots.push(emptyPlot());
  const state = {
    day: 1,
    weather: 'sunny',
    coins: START_COINS,
    earned: 0,
    seeds: { ...START_SEEDS },
    harvest: {},
    golden: {},
    plots,
    spray: START_SPRAY,
    fertilizer: START_FERTILIZER,
    quests: QUESTS.map((q) => ({ ...q, progress: 0, done: false })),
    harvested: 0,
    goldenCount: 0,
    score: 0,
    selectedTool: TOOLS.WATER,
    selectedSeed: 'radish',
    message: '',
    messageT: 0,
    dayBanner: 0,
    over: false,
    particles: [],
    floats: [],
  };

  function seasonIndex() {
    return Math.min(3, Math.floor((state.day - 1) / DAYS_PER_SEASON));
  }

  function dayInSeason() {
    return ((state.day - 1) % DAYS_PER_SEASON) + 1;
  }

  function say(text) {
    state.message = text;
    state.messageT = 3;
  }

  function addFloat(x, y, text, color) {
    state.floats.push({ x, y, text, color: color || '#f2c531', life: 1.4 });
  }

  function burst(x, y, kind, count) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x: x + (random() - 0.5) * 30, y: y + (random() - 0.5) * 10,
        vx: (random() - 0.5) * 60, vy: -40 - random() * 60,
        life: 0.6 + random() * 0.5, max: 1.1, kind,
      });
    }
  }

  function plotCentre(index) {
    const col = index % 6;
    const row = Math.floor(index / 6);
    return { x: 213 + col * 144 + 67, y: 70 + row * 192 + 100 };
  }

  function recomputeScore() {
    const questsDone = state.quests.filter((q) => q.done).length;
    state.score = state.earned + state.harvested * 5 + state.goldenCount * 20 + questsDone * 50;
  }

  function checkQuests() {
    let events = 0;
    for (const quest of state.quests) {
      if (quest.done) continue;
      if (quest.kind === 'crop') {
        quest.progress = state.harvestedCropCount?.[quest.crop] ?? 0;
      } else if (quest.kind === 'earn') {
        quest.progress = state.earned;
      } else if (quest.kind === 'golden') {
        quest.progress = state.goldenCount;
      }
      if (quest.progress >= quest.target) {
        quest.done = true;
        quest.progress = quest.target;
        state.coins += quest.reward;
        state.earned += quest.reward;
        say(`Quest done: ${quest.text}  +${quest.reward} coins!`);
        events |= EVENT_QUEST;
      }
    }
    recomputeScore();
    return events;
  }

  function reset() {
    state.day = 1;
    state.weather = 'sunny';
    state.coins = START_COINS;
    state.earned = 0;
    state.seeds = { ...START_SEEDS };
    state.harvest = {};
    state.golden = {};
    state.harvestedCropCount = {};
    for (let i = 0; i < 18; i += 1) state.plots[i] = emptyPlot();
    state.spray = START_SPRAY;
    state.fertilizer = START_FERTILIZER;
    state.quests = QUESTS.map((q) => ({ ...q, progress: 0, done: false }));
    state.harvested = 0;
    state.goldenCount = 0;
    state.score = 0;
    state.selectedTool = TOOLS.WATER;
    state.selectedSeed = 'radish';
    state.message = '';
    state.messageT = 0;
    state.dayBanner = 0;
    state.over = false;
    state.particles = [];
    state.floats = [];
  }

  function plantAt(index) {
    const plot = state.plots[index];
    if (plot.crop) return { ok: false, msg: 'Already planted here.' };
    const crop = cropById(state.selectedSeed);
    if (!crop) return { ok: false, msg: 'Pick a seed first.' };
    if ((state.seeds[crop.id] ?? 0) <= 0) return { ok: false, msg: `No ${crop.name} seeds — buy some in the Shop!` };
    state.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.growth = 0;
    plot.perfect = true;
    plot.wateredToday = false;
    plot.daysGrown = 0;
    const c = plotCentre(index);
    burst(c.x, c.y, 'leaf', 8);
    return { ok: true, msg: `${crop.name} planted.`, sfx: 'plant' };
  }

  function waterAt(index) {
    const plot = state.plots[index];
    plot.moisture = 1;
    plot.wateredToday = true;
    const c = plotCentre(index);
    burst(c.x, c.y - 10, 'drop', 12);
    if (plot.crop) return { ok: true, msg: '', sfx: 'water' };
    return { ok: true, msg: '', sfx: 'water' };
  }

  function harvestAt(index) {
    const plot = state.plots[index];
    if (!plot.crop) return { ok: false, msg: 'Nothing to harvest here.' };
    if (plot.growth < 1) return { ok: false, msg: 'Not ready yet — wait for it to ripen.' };
    const crop = cropById(plot.crop);
    const golden = plot.perfect;
    state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + 1;
    if (golden) state.golden[crop.id] = (state.golden[crop.id] ?? 0) + 1;
    state.harvestedCropCount[crop.id] = (state.harvestedCropCount[crop.id] ?? 0) + 1;
    state.harvested += 1;
    if (golden) state.goldenCount += 1;
    const c = plotCentre(index);
    burst(c.x, c.y, 'spark', 14);
    addFloat(c.x, c.y - 40, golden ? `Golden ${crop.name}!` : `+1 ${crop.name}`, golden ? '#ffd94d' : '#eef1f5');
    state.plots[index] = { ...emptyPlot(), moisture: plot.moisture };
    const events = checkQuests();
    return { ok: true, msg: '', sfx: 'harvest', events };
  }

  function hoeAt(index) {
    const plot = state.plots[index];
    if (!plot.weed) return { ok: false, msg: 'No weeds here.' };
    plot.weed = false;
    const c = plotCentre(index);
    burst(c.x, c.y, 'leaf', 8);
    return { ok: true, msg: 'Weeds cleared.', sfx: 'hoe' };
  }

  function sprayAt(index) {
    const plot = state.plots[index];
    if (!plot.pest) return { ok: false, msg: 'No pests here.' };
    if (state.spray <= 0) return { ok: false, msg: 'Out of bug spray — buy more in the Shop!' };
    state.spray -= 1;
    plot.pest = false;
    const c = plotCentre(index);
    burst(c.x, c.y, 'spark', 8);
    return { ok: true, msg: 'Pests sprayed away.', sfx: 'spray' };
  }

  function fertilizeAt(index) {
    const plot = state.plots[index];
    if (!plot.crop) return { ok: false, msg: 'Fertilizer only helps a planted crop.' };
    if (plot.fert) return { ok: false, msg: 'Already fertilized.' };
    if (state.fertilizer <= 0) return { ok: false, msg: 'Out of fertilizer — buy more in the Shop!' };
    state.fertilizer -= 1;
    plot.fert = true;
    const c = plotCentre(index);
    burst(c.x, c.y, 'spark', 10);
    return { ok: true, msg: 'Fertilized: +40% growth.', sfx: 'fertilize' };
  }

  /** Apply the currently selected tool to a plot. Returns {ok, msg, sfx, events}. */
  function applyTool(index) {
    switch (state.selectedTool) {
      case TOOLS.WATER: return waterAt(index);
      case TOOLS.PLANT: return plantAt(index);
      case TOOLS.HARVEST: return harvestAt(index);
      case TOOLS.HOE: return hoeAt(index);
      case TOOLS.SPRAY: return sprayAt(index);
      case TOOLS.FERTILIZE: return fertilizeAt(index);
      default: return { ok: false, msg: '' };
    }
  }

  function buySeed(id) {
    const crop = cropById(id);
    if (!crop) return false;
    if (state.coins < crop.cost) {
      say(`Not enough coins for ${crop.name} seeds (${crop.cost}).`);
      return false;
    }
    state.coins -= crop.cost;
    state.seeds[id] = (state.seeds[id] ?? 0) + 1;
    return true;
  }

  function buyFertilizer() {
    if (state.coins < FERTILIZER_COST) { say(`Not enough coins for fertilizer (${FERTILIZER_COST}).`); return false; }
    state.coins -= FERTILIZER_COST;
    state.fertilizer += 1;
    return true;
  }

  function buySpray() {
    if (state.coins < SPRAY_COST) { say(`Not enough coins for bug spray (${SPRAY_COST}).`); return false; }
    state.coins -= SPRAY_COST;
    state.spray += 1;
    return true;
  }

  function sellAll() {
    let total = 0;
    let count = 0;
    for (const crop of Object.values(state.harvest)) count += crop;
    for (const [id, n] of Object.entries(state.harvest)) {
      const crop = cropById(id);
      const golden = state.golden[id] ?? 0;
      total += (n - golden) * crop.sell + golden * crop.sell * GOLDEN_MULTIPLIER;
    }
    if (count === 0) {
      say('Nothing to sell — harvest something first!');
      return 0;
    }
    state.harvest = {};
    state.golden = {};
    state.coins += total;
    state.earned += total;
    say(`Sold ${count} crops for ${total} coins!`);
    const events = checkQuests();
    return total + events;
  }

  /** Roll tomorrow's weather from the seeded random. */
  function rollWeather() {
    state.weather = pickWeighted(random, WEATHER_TABLE);
  }

  /**
   * End the day: crops grow (or stall on dry soil), moisture dries or rain soaks
   * every plot, weeds and pests may appear, and the season turns when it must.
   */
  function endDay() {
    if (state.over) return EVENT_OVER;
    const season = seasonIndex();
    for (const plot of state.plots) {
      if (plot.crop) {
        const crop = cropById(plot.crop);
        const rate = (1 / crop.days)
          * seasonFactor(crop, season)
          * moistureFactor(plot.moisture)
          * (plot.weed ? 0.5 : 1)
          * (plot.pest ? 0.5 : 1)
          * (plot.fert ? 1.4 : 1);
        plot.growth = Math.min(1, plot.growth + rate);
        plot.daysGrown += 1;
        if (!plot.wateredToday) plot.perfect = false;
        if (plot.weed || plot.pest) plot.perfect = false;
      }
      // Weather dries or soaks the soil.
      if (state.weather === 'rainy') plot.moisture = 1;
      else plot.moisture = Math.max(0, plot.moisture - (state.weather === 'sunny' ? 0.5 : 0.35));
      plot.wateredToday = false;
      // Weeds and pests creep in overnight.
      if (random() < WEED_CHANCE) plot.weed = true;
      if (plot.crop && plot.growth < 1 && random() < PEST_CHANCE) plot.pest = true;
    }
    state.day += 1;
    state.dayBanner = 2.2;
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      recomputeScore();
      return EVENT_OVER;
    }
    rollWeather();
    return EVENT_DAY;
  }

  /** Advance particles, floating texts and timers by dt seconds. */
  function step(dt) {
    if (state.messageT > 0) state.messageT -= dt;
    if (state.dayBanner > 0) state.dayBanner -= dt;
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i -= 1) {
      const f = state.floats[i];
      f.life -= dt;
      f.y -= 28 * dt;
      if (f.life <= 0) state.floats.splice(i, 1);
    }
  }

  reset();
  return {
    state, reset, applyTool, buySeed, buyFertilizer, buySpray, sellAll,
    endDay, step, say, seasonIndex, dayInSeason, checkQuests, recomputeScore,
    addFloat, burst, plotCentre,
  };
}
