// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps for its particles and timers, and the renderer paints what is
// there. The game moves between four screens — title, play, paused and season
// summary — with shop and help overlays on top of play.
//
// ?seed=N fixes the weather and weed rolls. ?shot=cover|menu|action|summary
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, BUTTONS, FIELD, LAYOUT, STEP, TOOLS, plotRect, seedRowRect, shopRowRect, toolRect } from './config.js';
import { CROPS } from './crops.js';
import { createRandom } from './random.js';
import { createGarden, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_END_DAY, ACTION_HELP, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const garden = createGarden(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function plotAt(x, y) {
  for (let i = 0; i < 18; i += 1) {
    if (inRect(x, y, plotRect(i))) return i;
  }
  return -1;
}

function runShot(name) {
  const scene = stageShot(name, garden);
  let painted = 0;
  function paint() {
    renderer.draw(garden.state, scene.screen, scene.best, scene.ui, scene.t);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toLogical(x, y));
  let screen = SCREEN_TITLE;
  let best = readBest();
  let showShop = false;
  let showHelp = false;
  let muted = false;
  let last = performance.now();
  let elapsed = 0;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    garden.reset();
    showShop = false;
    showHelp = false;
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, harvest when ready.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (garden.state.score > best) {
      best = garden.state.score;
      saveBest(best);
    }
    announce(`The year is done. Score ${garden.state.score}. Best ${best}.`);
  }

  function endDay() {
    const events = garden.endDay();
    audio.play('day');
    if (events & EVENT_OVER) endGame();
    else announce(`Day ${garden.state.day}. ${garden.state.weather}.`);
  }

  function selectSeed(index) {
    const crop = CROPS[index];
    if (!crop) return;
    garden.state.selectedSeed = crop.id;
    garden.state.selectedTool = TOOLS.PLANT;
  }

  // Tool keys: 1-6 pick a seed, W/H/X/S/F pick a tool.
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (screen !== SCREEN_PLAY) return;
    if (showShop) {
      if (event.code === 'KeyF') garden.buyFertilizer();
      else if (event.code === 'KeyS') garden.buySpray();
      return;
    }
    if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5));
      if (n >= 1 && n <= 6) selectSeed(n - 1);
    } else if (event.code === 'KeyW') garden.state.selectedTool = TOOLS.WATER;
    else if (event.code === 'KeyH') garden.state.selectedTool = TOOLS.HARVEST;
    else if (event.code === 'KeyX') garden.state.selectedTool = TOOLS.HOE;
    else if (event.code === 'KeyS') garden.state.selectedTool = TOOLS.SPRAY;
    else if (event.code === 'KeyF') garden.state.selectedTool = TOOLS.FERTILIZE;
  });

  function handleClick(x, y) {
    audio.unlock();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    if (showHelp) {
      showHelp = false;
      return;
    }
    if (showShop) {
      // Buy a seed row, fertilizer or spray; clicking outside the panel closes it.
      for (let i = 0; i < CROPS.length; i += 1) {
        if (inRect(x, y, shopRowRect(i))) {
          if (garden.buySeed(CROPS[i].id)) audio.play('coin');
          else audio.play('error');
          return;
        }
      }
      if (x >= 400 && x <= 880 && y >= 566 && y < 596) {
        if (garden.buyFertilizer()) audio.play('coin');
        else audio.play('error');
        return;
      }
      if (x >= 400 && x <= 880 && y >= 594 && y < 624) {
        if (garden.buySpray()) audio.play('coin');
        else audio.play('error');
        return;
      }
      if (x < 360 || x > 920 || y < 80 || y > 640) showShop = false;
      return;
    }
    // Bottom bar buttons.
    if (inRect(x, y, BUTTONS.endDay)) { endDay(); return; }
    if (inRect(x, y, BUTTONS.help)) { showHelp = true; return; }
    if (inRect(x, y, BUTTONS.pause)) { screen = SCREEN_PAUSED; return; }
    if (inRect(x, y, BUTTONS.mute)) { muted = audio.toggleMute(); return; }
    // Left panel: tools and seed rows.
    for (let i = 0; i < 6; i += 1) {
      if (inRect(x, y, toolRect(i))) {
        garden.state.selectedTool = ['water', 'plant', 'harvest', 'hoe', 'spray', 'fertilize'][i];
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inRect(x, y, seedRowRect(i))) { selectSeed(i); return; }
    }
    // Right panel: sell and shop.
    if (inRect(x, y, BUTTONS.sellAll)) {
      if (garden.sellAll() > 0) audio.play('coin');
      return;
    }
    if (inRect(x, y, BUTTONS.shop)) { showShop = true; return; }
    // The garden itself.
    const plot = plotAt(x, y);
    if (plot >= 0) {
      const result = garden.applyTool(plot);
      if (result.ok) {
        if (result.sfx) audio.play(result.sfx);
        if (result.msg) garden.say(result.msg);
      } else {
        if (result.msg) garden.say(result.msg);
        audio.play('error');
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) muted = audio.toggleMute();
    if (actions & ACTION_HELP && screen === SCREEN_PLAY) showHelp = !showHelp;
    if (actions & ACTION_PAUSE) {
      if (showShop || showHelp) {
        showShop = false;
        showHelp = false;
      } else if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    if (actions & ACTION_END_DAY && screen === SCREEN_PLAY && !showShop && !showHelp) endDay();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    for (const click of input.takeClicks()) handleClick(click.x, click.y);
  }

  function hoverPlot() {
    const m = input.mouse;
    if (screen !== SCREEN_PLAY || showShop || showHelp) return -1;
    return plotAt(m.x, m.y);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    elapsed += dt;
    handleActions();
    if (screen === SCREEN_PLAY || screen === SCREEN_TITLE) garden.step(dt);
    const ui = {
      mouse: input.mouse,
      hoverPlot: hoverPlot(),
      showShop,
      showHelp,
      muted,
    };
    renderer.draw(garden.state, screen, best, ui, elapsed);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Verdant Acres. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
