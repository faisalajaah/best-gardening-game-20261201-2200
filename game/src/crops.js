// The six crops of Verdant Acres. Each has its own grow time, price and payoff, a
// season that favours it, and a shape the renderer draws at every growth stage:
// sprout, growing, mature and ready are visibly different for every crop.

export const CROPS = [
  {
    id: 'radish', name: 'Radish', days: 2, cost: 3, sell: 9, season: 0,
    color: '#e2543e', leaf: '#3f9e4d', shape: 'bulb',
    blurb: 'Fast and cheap. Loves spring.',
  },
  {
    id: 'carrot', name: 'Carrot', days: 3, cost: 5, sell: 15, season: 0,
    color: '#ef8f2e', leaf: '#4da34d', shape: 'root',
    blurb: 'Steady spring earner.',
  },
  {
    id: 'tomato', name: 'Tomato', days: 4, cost: 8, sell: 26, season: 1,
    color: '#d9382b', leaf: '#2f7d32', shape: 'vine',
    blurb: 'Summer vines, fat red fruit.',
  },
  {
    id: 'sunmelon', name: 'Sunmelon', days: 5, cost: 12, sell: 42, season: 1,
    color: '#f2c531', leaf: '#3e8e41', shape: 'melon',
    blurb: 'The summer prize crop.',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', days: 6, cost: 15, sell: 58, season: 2,
    color: '#e8761e', leaf: '#2e7d32', shape: 'pumpkin',
    blurb: 'Slow, huge, autumn gold.',
  },
  {
    id: 'moonberry', name: 'Moonberry', days: 4, cost: 20, sell: 72, season: 3,
    color: '#8a5fd6', leaf: '#5b7fb8', shape: 'berry',
    blurb: 'Rare winter berries, worth a fortune.',
  },
];

export function cropById(id) {
  for (const crop of CROPS) if (crop.id === id) return crop;
  return null;
}

/** Growth stage from 0..1 progress: 0 sprout, 1 growing, 2 mature, 3 ready. */
export function stageOf(growth) {
  if (growth >= 1) return 3;
  if (growth >= 0.62) return 2;
  if (growth >= 0.28) return 1;
  return 0;
}

export const STAGE_NAMES = ['Sprout', 'Growing', 'Mature', 'Ready!'];

/**
 * Season growth factor: a crop in its favoured season grows 1.5x; in winter every
 * crop but Moonberry crawls at 0.45x; anything else grows at the normal rate.
 */
export function seasonFactor(crop, seasonIndex) {
  if (crop.season === seasonIndex) return 1.5;
  if (seasonIndex === 3 && crop.id !== 'moonberry') return 0.45;
  return 1;
}

/** Moisture growth factor: dry soil stalls growth, damp soil halves it. */
export function moistureFactor(moisture) {
  if (moisture < 0.25) return 0;
  if (moisture < 0.5) return 0.5;
  return 1;
}
