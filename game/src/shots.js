// The screenshot scenes behind ?shot=cover|menu|action|summary. Each one sets the
// real game state directly — a mid-year garden with crops at every stage, a title
// backdrop, a watering action, a finished year — so the frame is what the game
// really looks like, and the same seed always gives the same frame.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function setPlot(garden, index, crop, growth, moisture, extra) {
  const plot = garden.state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.perfect = true;
  Object.assign(plot, extra || {});
}

/**
 * Set `garden` to the named scene and return the screen to draw over it, the best
 * score to show, the UI (including a staged mouse position so the watering can
 * shows in hand) and the animation time.
 */
export function stageShot(name, garden) {
  const state = garden.state;
  garden.reset();
  const ui = { mouse: { x: -100, y: -100, down: false }, hoverPlot: -1, showShop: false, showHelp: false, muted: false };

  if (name === 'menu') {
    state.day = 1;
    state.weather = 'sunny';
    setPlot(garden, 1, 'radish', 0.45, 0.8);
    setPlot(garden, 2, 'carrot', 0.7, 0.9);
    setPlot(garden, 4, 'tomato', 1, 0.85);
    setPlot(garden, 7, 'sunmelon', 0.35, 0.7);
    setPlot(garden, 9, 'pumpkin', 0.6, 0.8);
    setPlot(garden, 13, 'moonberry', 0.85, 0.75);
    return { screen: SCREEN_TITLE, best: 486, ui, t: 1.2 };
  }

  if (name === 'action') {
    state.day = 8;
    state.weather = 'sunny';
    state.coins = 132;
    state.earned = 210;
    state.seeds = { radish: 2, carrot: 3, tomato: 2, sunmelon: 1, pumpkin: 1, moonberry: 0 };
    state.harvest = { radish: 4, carrot: 2 };
    state.golden = { radish: 1 };
    state.quests[0].progress = 4;
    state.quests[2].progress = 210;
    setPlot(garden, 0, 'tomato', 1, 0.9);
    setPlot(garden, 1, 'sunmelon', 0.8, 0.85);
    setPlot(garden, 2, 'carrot', 1, 0.7);
    setPlot(garden, 3, 'radish', 0.5, 0.3);
    setPlot(garden, 4, 'pumpkin', 0.4, 0.9);
    setPlot(garden, 5, 'tomato', 0.65, 0.8);
    setPlot(garden, 6, 'carrot', 0.15, 0.6);
    setPlot(garden, 7, 'sunmelon', 1, 0.95);
    setPlot(garden, 8, 'radish', 1, 0.75);
    setPlot(garden, 9, 'moonberry', 0.7, 0.7);
    setPlot(garden, 10, 'pumpkin', 0.9, 0.85);
    setPlot(garden, 11, 'tomato', 0.3, 0.25);
    setPlot(garden, 13, 'carrot', 0.55, 0.8);
    setPlot(garden, 14, 'sunmelon', 0.45, 0.9);
    setPlot(garden, 16, 'pumpkin', 1, 0.9);
    state.plots[3].weed = true;
    state.plots[11].pest = true;
    state.selectedTool = 'water';
    // The can in hand, mid-pour over a thirsty tomato bed.
    ui.mouse = { x: 700, y: 250, down: true };
    ui.hoverPlot = 5;
    garden.burst(700, 260, 'drop', 12);
    garden.recomputeScore();
    return { screen: SCREEN_PLAY, best: 486, ui, t: 1.2 };
  }

  if (name === 'summary') {
    state.day = 29;
    state.over = true;
    state.weather = 'cloudy';
    state.coins = 342;
    state.earned = 512;
    state.harvested = 34;
    state.goldenCount = 5;
    state.seeds = { radish: 1, carrot: 0, tomato: 2, sunmelon: 0, pumpkin: 1, moonberry: 1 };
    state.harvest = { pumpkin: 2, moonberry: 1 };
    state.golden = { moonberry: 1 };
    state.quests[0].done = true;
    state.quests[0].progress = 6;
    state.quests[1].done = true;
    state.quests[1].progress = 4;
    state.quests[2].done = true;
    state.quests[2].progress = 400;
    state.quests[3].progress = 5;
    state.quests[3].done = true;
    setPlot(garden, 1, 'pumpkin', 1, 0.7);
    setPlot(garden, 4, 'moonberry', 1, 0.8);
    setPlot(garden, 9, 'tomato', 0.6, 0.6);
    setPlot(garden, 13, 'pumpkin', 0.8, 0.75);
    garden.recomputeScore();
    return { screen: SCREEN_OVER, best: 486, ui, t: 0 };
  }

  // cover: a mid-summer garden, crops at every stage, the can in hand.
  state.day = 12;
  state.weather = 'sunny';
  state.coins = 186;
  state.earned = 240;
  state.seeds = { radish: 4, carrot: 3, tomato: 2, sunmelon: 2, pumpkin: 1, moonberry: 1 };
  state.harvest = { radish: 3, tomato: 2, sunmelon: 1 };
  state.golden = { sunmelon: 1 };
  state.quests[0].done = true;
  state.quests[0].progress = 6;
  state.quests[1].progress = 2;
  state.quests[2].progress = 240;
  setPlot(garden, 0, 'radish', 1, 0.85);
  setPlot(garden, 1, 'carrot', 0.8, 0.9);
  setPlot(garden, 2, 'tomato', 0.45, 0.75);
  setPlot(garden, 3, 'sunmelon', 0.1, 0.6);
  setPlot(garden, 4, 'pumpkin', 0.5, 0.8);
  setPlot(garden, 5, 'moonberry', 0.75, 0.7);
  setPlot(garden, 6, 'tomato', 1, 0.9);
  setPlot(garden, 7, 'sunmelon', 0.9, 0.95);
  setPlot(garden, 8, 'radish', 0.5, 0.4);
  setPlot(garden, 9, 'carrot', 1, 0.85);
  setPlot(garden, 10, 'pumpkin', 0.15, 0.55);
  setPlot(garden, 11, 'tomato', 0.7, 0.8);
  setPlot(garden, 13, 'carrot', 0.35, 0.3);
  setPlot(garden, 14, 'sunmelon', 0.4, 0.85);
  setPlot(garden, 16, 'pumpkin', 1, 0.9);
  state.plots[13].weed = true;
  state.plots[8].pest = true;
  state.plots[7].fert = true;
  state.selectedTool = 'water';
  ui.mouse = { x: 640, y: 300, down: true };
  ui.hoverPlot = 7;
  garden.burst(640, 310, 'drop', 12);
  garden.recomputeScore();
  return { screen: SCREEN_PLAY, best: 486, ui, t: 1.2 };
}
