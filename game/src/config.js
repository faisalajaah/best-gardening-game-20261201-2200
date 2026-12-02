// Verdant Acres — every tuning number, colour and layout rect in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** A year is 4 seasons of 7 days; the game ends after day 28. */
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#a8d8ea', ground: '#8a6a4a' },
  { name: 'Summer', color: '#f2b705', sky: '#8ec9ee', ground: '#7d5f3d' },
  { name: 'Autumn', color: '#e8761e', sky: '#d9b48a', ground: '#6e4f33' },
  { name: 'Winter', color: '#7fb2e5', sky: '#c3d4e6', ground: '#5d4a38' },
];

export const WEATHERS = {
  sunny: { label: 'Sunny', icon: '☀', moistureLoss: 0.5, growth: 1 },
  cloudy: { label: 'Cloudy', icon: '☁', moistureLoss: 0.35, growth: 1 },
  rainy: { label: 'Rainy', icon: '☂', moistureLoss: -1, growth: 1.15 },
};

export const START_COINS = 45;
export const START_SEEDS = { radish: 3, carrot: 2, tomato: 0, sunmelon: 0, pumpkin: 0, moonberry: 0 };
export const START_SPRAY = 2;
export const START_FERTILIZER = 1;
export const FERTILIZER_COST = 8;
export const SPRAY_COST = 6;
export const GOLDEN_MULTIPLIER = 2;

export const TOOLS = {
  WATER: 'water',
  PLANT: 'plant',
  HARVEST: 'harvest',
  HOE: 'hoe',
  SPRAY: 'spray',
  FERTILIZE: 'fertilize',
};

export const TOOL_LIST = [
  { id: TOOLS.WATER, key: 'W', label: 'Watering Can', hint: 'Click a plot to water it. Wet soil grows crops.' },
  { id: TOOLS.PLANT, key: '1-6', label: 'Plant Seeds', hint: 'Pick a seed below, click an empty plot.' },
  { id: TOOLS.HARVEST, key: 'H', label: 'Harvest', hint: 'Click a ready crop to pick it.' },
  { id: TOOLS.HOE, key: 'X', label: 'Hoe', hint: 'Click a weedy plot to clear the weeds.' },
  { id: TOOLS.SPRAY, key: 'S', label: 'Bug Spray', hint: 'Click a pest-ridden plot to clear the bugs.' },
  { id: TOOLS.FERTILIZE, key: 'F', label: 'Fertilizer', hint: 'Click a planted plot: +40% growth until harvest.' },
];

export const QUESTS = [
  { id: 'q1', text: 'Harvest 6 Radishes', kind: 'crop', crop: 'radish', target: 6, reward: 30 },
  { id: 'q2', text: 'Harvest 4 Sunmelons', kind: 'crop', crop: 'sunmelon', target: 4, reward: 80 },
  { id: 'q3', text: 'Earn 400 coins in total', kind: 'earn', target: 400, reward: 100 },
  { id: 'q4', text: 'Grow 3 Golden crops', kind: 'golden', target: 3, reward: 60 },
];

/** Layout: top bar, left tool panel, garden grid, right panel, bottom bar. */
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  leftPanel: { x: 0, y: 56, w: 196, h: 664 },
  rightPanel: { x: 1084, y: 56, w: 196, h: 664 },
  garden: { x: 196, y: 56, w: 888, h: 592 },
  bottomBar: { x: 196, y: 648, w: 888, h: 72 },
  plot: { w: 134, h: 180, gapX: 10, gapY: 12, originX: 213, originY: 70 },
  cols: 6,
  rows: 3,
};

export function plotRect(index) {
  const col = index % LAYOUT.cols;
  const row = Math.floor(index / LAYOUT.cols);
  const p = LAYOUT.plot;
  return {
    x: p.originX + col * (p.w + p.gapX),
    y: p.originY + row * (p.h + p.gapY),
    w: p.w,
    h: p.h,
  };
}

export function toolRect(index) {
  return { x: 10, y: 96 + index * 54, w: 176, h: 48 };
}

export function seedRowRect(index) {
  return { x: 10, y: 452 + index * 40, w: 176, h: 36 };
}

export const BUTTONS = {
  endDay: { x: 884, y: 660, w: 180, h: 48 },
  shop: { x: 1094, y: 340, w: 176, h: 40 },
  sellAll: { x: 1094, y: 290, w: 176, h: 40 },
  help: { x: 210, y: 660, w: 90, h: 48 },
  pause: { x: 310, y: 660, w: 90, h: 48 },
  mute: { x: 410, y: 660, w: 90, h: 48 },
  closeOverlay: { x: 1010, y: 96, w: 60, h: 36 },
};

export function shopRowRect(index) {
  return { x: 400, y: 190 + index * 62, w: 480, h: 54 };
}

export const PALETTE = {
  backdrop: '#20291f',
  panel: '#2c3a2b',
  panelDark: '#243020',
  panelLine: '#4a5d47',
  text: '#f2f0e4',
  muted: '#b9c4a8',
  coin: '#f2c531',
  soil: '#6b4a2f',
  soilDry: '#8a6a48',
  soilWet: '#4e3319',
  bed: '#7d5a38',
  grass: '#5d8a3c',
  water: '#4fa8e0',
  danger: '#e5534b',
  good: '#7ec850',
  overlay: 'rgba(12, 18, 12, 0.72)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'verdant-acres.best';
