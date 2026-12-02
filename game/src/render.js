// Drawing only: the garden's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred. Everything is drawn
// shapes and canvas text — no images, no fonts fetched, nothing from the network.

import {
  BUTTONS, FIELD, FONT, LAYOUT, PALETTE, SEASONS, TOOL_LIST, TOTAL_DAYS,
  WEATHERS, plotRect, seedRowRect, shopRowRect, toolRect,
} from './config.js';
import { CROPS, STAGE_NAMES, cropById, stageOf } from './crops.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function text(ctx, value, x, y, size, color, align, weight) {
  ctx.font = `${weight ? '700 ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, crop, stage, cx, baseY, t) {
  const s = stage;
  const bob = s === 3 ? Math.sin(t * 3 + cx) * 2 : 0;
  const y = baseY + bob;
  // Sprout: two small leaves poking out of the soil.
  if (s === 0) {
    leaf(ctx, cx - 4, y - 6, 14, -0.5, crop.leaf);
    leaf(ctx, cx + 4, y - 6, 14, 0.5, crop.leaf);
    return;
  }
  // Growing: a young plant, leaves but no fruit yet.
  if (s === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(cx, y - 26);
    ctx.stroke();
    leaf(ctx, cx - 6, y - 18, 20, -0.7, crop.leaf);
    leaf(ctx, cx + 6, y - 18, 20, 0.7, crop.leaf);
    leaf(ctx, cx, y - 28, 18, 0, crop.leaf);
    return;
  }
  // Mature and ready share the full plant; ready adds big fruit and a glow.
  const fruitR = s === 3 ? 1 : 0.6;
  if (crop.shape === 'bulb') {
    leaf(ctx, cx - 10, y - 26, 30, -0.6, crop.leaf);
    leaf(ctx, cx + 10, y - 26, 30, 0.6, crop.leaf);
    leaf(ctx, cx, y - 34, 28, 0, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, y - 6, 20 * fruitR + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(cx - 6, y - 12, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.shape === 'root') {
    leaf(ctx, cx - 12, y - 30, 34, -0.5, crop.leaf);
    leaf(ctx, cx + 12, y - 30, 34, 0.5, crop.leaf);
    leaf(ctx, cx, y - 38, 32, 0, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(cx - 12, y - 8);
    ctx.lineTo(cx + 12, y - 8);
    ctx.lineTo(cx, y + 22 * fruitR + 6);
    ctx.closePath();
    ctx.fill();
  } else if (crop.shape === 'vine') {
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-14, -18, 16], [12, -22, 17], [0, -34, 18], [-4, -8, 14], [14, -6, 13]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    const dots = s === 3 ? [[-12, -16], [10, -26], [2, -10], [-2, -34]] : [[-12, -16], [10, -26]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, 7 * fruitR + 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.shape === 'melon') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 26, y - 4);
    ctx.quadraticCurveTo(cx, y - 26, cx + 26, y - 4);
    ctx.stroke();
    leaf(ctx, cx - 18, y - 16, 20, -0.6, crop.leaf);
    leaf(ctx, cx + 18, y - 16, 20, 0.6, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx, y - 6, 24 * fruitR + 6, 17 * fruitR + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c89b1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, y - 6, 14 * fruitR + 3, 10 * fruitR + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (crop.shape === 'pumpkin') {
    leaf(ctx, cx - 16, y - 34, 26, -0.6, crop.leaf);
    leaf(ctx, cx + 16, y - 34, 26, 0.6, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx, y - 8, 30 * fruitR + 6, 24 * fruitR + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c10';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, y - 8, 6, 22 * fruitR + 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (crop.shape === 'berry') {
    ctx.fillStyle = '#3d4a7a';
    for (const [dx, dy, r] of [[-14, -14, 15], [12, -18, 16], [0, -30, 17], [-2, -6, 14]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    const glow = s === 3 ? 0.9 : 0.4;
    ctx.save();
    ctx.shadowColor = crop.color;
    ctx.shadowBlur = s === 3 ? 14 : 4;
    const dots = s === 3 ? [[-12, -14], [10, -20], [0, -32], [-4, -6], [14, -8]] : [[-12, -14], [10, -20]];
    for (const [dx, dy] of dots) {
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, 6 * fruitR + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * FIELD.width,
      y: ((clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function drawSky(state, t) {
    const season = SEASONS[Math.min(3, Math.floor((state.day - 1) / 7))];
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, season.sky);
    grad.addColorStop(0.55, '#cfe8c0');
    grad.addColorStop(1, '#8a9a6a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun and drifting clouds.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1180, 90, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((t * 6 + i * 420) % 1400) - 60;
      const cy = 70 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (state.weather === 'rainy') {
      ctx.strokeStyle = 'rgba(120,160,220,0.7)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 40; i += 1) {
        const rx = (i * 97 + t * 120) % 1280;
        const ry = (i * 53 + t * 320) % 720;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 18);
        ctx.stroke();
      }
    }
  }

  function drawPlots(state, hoverPlot, t) {
    // Grass bed behind the plots.
    ctx.fillStyle = PALETTE.grass;
    roundRect(ctx, LAYOUT.garden.x + 4, LAYOUT.garden.y + 4, LAYOUT.garden.w - 8, LAYOUT.garden.h - 8, 16);
    ctx.fill();
    for (let index = 0; index < state.plots.length; index += 1) {
      const plot = state.plots[index];
      const r = plotRect(index);
      const wet = plot.moisture;
      ctx.fillStyle = wet > 0.6 ? PALETTE.soilWet : wet > 0.3 ? PALETTE.soil : PALETTE.soilDry;
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = '#3d2716';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let fy = r.y + 34; fy < r.y + r.h - 20; fy += 26) {
        ctx.beginPath();
        ctx.moveTo(r.x + 10, fy);
        ctx.lineTo(r.x + r.w - 10, fy);
        ctx.stroke();
      }
      // Dry soil cracks.
      if (wet < 0.25) {
        ctx.strokeStyle = 'rgba(60,40,20,0.5)';
        ctx.beginPath();
        ctx.moveTo(r.x + 30, r.y + 130);
        ctx.lineTo(r.x + 44, r.y + 146);
        ctx.lineTo(r.x + 40, r.y + 162);
        ctx.moveTo(r.x + 90, r.y + 140);
        ctx.lineTo(r.x + 78, r.y + 156);
        ctx.stroke();
      }
      if (plot.crop) {
        const crop = cropById(plot.crop);
        const cx = r.x + r.w / 2;
        const stage = stageOf(plot.growth);
        if (stage === 3) {
          ctx.save();
          ctx.strokeStyle = '#ffd94d';
          ctx.globalAlpha = 0.7 + Math.sin(t * 4) * 0.3;
          ctx.lineWidth = 3;
          roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
          ctx.stroke();
          ctx.restore();
        }
        drawCrop(ctx, crop, stage, cx, r.y + r.h - 62, t);
        text(ctx, STAGE_NAMES[stage], cx, r.y + r.h - 14, 15, stage === 3 ? '#ffd94d' : '#e8dcc0', 'center', stage === 3);
        if (plot.fert) text(ctx, '✦ fertilized', cx, r.y + 20, 13, '#c9e39a', 'center');
      } else {
        text(ctx, 'empty', r.x + r.w / 2, r.y + r.h / 2, 16, 'rgba(240,230,200,0.5)', 'center');
      }
      // Weeds.
      if (plot.weed) {
        ctx.strokeStyle = '#2f6b1e';
        ctx.lineWidth = 3;
        for (const [wx, wy] of [[r.x + 18, r.y + 26], [r.x + r.w - 20, r.y + 30], [r.x + 24, r.y + r.h - 30]]) {
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx - 5, wy - 14);
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx, wy - 16);
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 5, wy - 13);
          ctx.stroke();
        }
        text(ctx, 'WEEDS!', r.x + r.w / 2, r.y + 20, 13, '#a8e063', 'center', true);
      }
      // Pests.
      if (plot.pest) {
        ctx.fillStyle = '#1d1d1d';
        for (const [px, py] of [[r.x + 26, r.y + 60], [r.x + r.w - 30, r.y + 70], [r.x + r.w / 2, r.y + 50]]) {
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        text(ctx, 'PESTS!', r.x + r.w / 2, r.y + 20, 13, '#ff9a8a', 'center', true);
      }
      // Moisture bar.
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(r.x + 10, r.y + r.h - 10, r.w - 20, 5);
      ctx.fillStyle = wet > 0.5 ? PALETTE.water : wet > 0.25 ? '#7fb2e5' : '#c98f4e';
      ctx.fillRect(r.x + 10, r.y + r.h - 10, (r.w - 20) * wet, 5);
      if (index === hoverPlot) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
        ctx.stroke();
      }
    }
  }

  function drawTopBar(state) {
    ctx.fillStyle = PALETTE.panelDark;
    ctx.fillRect(0, 0, FIELD.width, LAYOUT.topBar.h);
    ctx.fillStyle = PALETTE.panelLine;
    ctx.fillRect(0, LAYOUT.topBar.h - 2, FIELD.width, 2);
    text(ctx, 'VERDANT ACRES', 16, 36, 24, PALETTE.text, 'left', true);
    text(ctx, `◉ ${state.coins}`, 250, 36, 22, PALETTE.coin, 'left', true);
    const season = SEASONS[Math.min(3, Math.floor((state.day - 1) / 7))];
    text(ctx, `Day ${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 370, 36, 20, PALETTE.text, 'left', true);
    text(ctx, season.name, 500, 36, 20, season.color, 'left', true);
    // Season calendar: 28 day cells, one per day of the year.
    for (let d = 0; d < 28; d += 1) {
      const x = 580 + d * 13;
      const s = SEASONS[Math.floor(d / 7)];
      ctx.fillStyle = d < state.day - 1 ? '#3a4a38' : s.color;
      ctx.fillRect(x, 18, 11, 20);
      if (d === state.day - 1) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 1, 17, 13, 22);
      }
    }
    const weather = WEATHERS[state.weather];
    text(ctx, `${weather.icon} ${weather.label}`, 960, 36, 20, PALETTE.text, 'left');
    text(ctx, `Score ${state.score}`, 1100, 36, 20, PALETTE.text, 'left', true);
  }

  function drawLeftPanel(state) {
    const p = LAYOUT.leftPanel;
    ctx.fillStyle = PALETTE.panelDark;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    text(ctx, 'TOOLS', 14, 82, 16, PALETTE.muted, 'left', true);
    for (let i = 0; i < TOOL_LIST.length; i += 1) {
      const tool = TOOL_LIST[i];
      const r = toolRect(i);
      const selected = state.selectedTool === tool.id;
      ctx.fillStyle = selected ? '#4a6b3a' : PALETTE.panel;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(ctx, `${tool.key}  ${tool.label}`, r.x + 10, r.y + 30, 15, selected ? '#ffffff' : PALETTE.text, 'left', selected);
      if (tool.id === 'spray') text(ctx, `×${state.spray}`, r.x + r.w - 12, r.y + 30, 14, PALETTE.muted, 'right');
      if (tool.id === 'fertilize') text(ctx, `×${state.fertilizer}`, r.x + r.w - 12, r.y + 30, 14, PALETTE.muted, 'right');
    }
    text(ctx, 'SEEDS  (click to plant)', 14, 442, 15, PALETTE.muted, 'left', true);
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const r = seedRowRect(i);
      const selected = state.selectedTool === 'plant' && state.selectedSeed === crop.id;
      ctx.fillStyle = selected ? '#4a6b3a' : 'rgba(255,255,255,0.06)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + 16, r.y + 18, 8, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${i + 1} ${crop.name}`, r.x + 30, r.y + 23, 14, PALETTE.text, 'left', selected);
      text(ctx, `×${state.seeds[crop.id] ?? 0}`, r.x + r.w - 10, r.y + 23, 14, (state.seeds[crop.id] ?? 0) > 0 ? PALETTE.text : PALETTE.danger, 'right');
    }
    text(ctx, 'Shop: seeds, spray,', 14, 700, 13, PALETTE.muted, 'left');
    text(ctx, 'fertilizer — right panel.', 14, 716, 13, PALETTE.muted, 'left');
  }

  function drawRightPanel(state) {
    const p = LAYOUT.rightPanel;
    ctx.fillStyle = PALETTE.panelDark;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    text(ctx, 'HARVEST', 1098, 82, 16, PALETTE.muted, 'left', true);
    let total = 0;
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const n = state.harvest[crop.id] ?? 0;
      const g = state.golden[crop.id] ?? 0;
      total += n;
      const y = 104 + i * 34;
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(1112, y, 8, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, crop.name, 1128, y + 5, 14, PALETTE.text, 'left');
      text(ctx, g > 0 ? `×${n} (${g}★)` : `×${n}`, 1266, y + 5, 14, n > 0 ? PALETTE.text : PALETTE.muted, 'right');
    }
    const sell = BUTTONS.sellAll;
    ctx.fillStyle = total > 0 ? '#8a6d1e' : '#3a3f35';
    roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 8);
    ctx.fill();
    text(ctx, 'Sell All Harvest', sell.x + sell.w / 2, sell.y + 26, 15, '#ffffff', 'center', true);
    const shop = BUTTONS.shop;
    ctx.fillStyle = '#4a6b3a';
    roundRect(ctx, shop.x, shop.y, shop.w, shop.h, 8);
    ctx.fill();
    text(ctx, '🛒  Open Shop', shop.x + shop.w / 2, shop.y + 26, 15, '#ffffff', 'center', true);
    text(ctx, 'QUESTS', 1098, 400, 16, PALETTE.muted, 'left', true);
    let qy = 424;
    for (const quest of state.quests) {
      ctx.fillStyle = quest.done ? '#3a5a34' : 'rgba(255,255,255,0.06)';
      roundRect(ctx, 1094, qy, 176, 48, 6);
      ctx.fill();
      text(ctx, quest.done ? '✓' : '○', 1106, qy + 22, 15, quest.done ? PALETTE.good : PALETTE.muted, 'left');
      const label = quest.text.length > 22 ? quest.text.slice(0, 22) + '…' : quest.text;
      text(ctx, label, 1126, qy + 20, 13, quest.done ? PALETTE.muted : PALETTE.text, 'left');
      text(ctx, `${Math.min(quest.progress, quest.target)}/${quest.target}  +${quest.reward}◉`, 1126, qy + 38, 12, PALETTE.coin, 'left');
      qy += 54;
    }
  }

  function drawBottomBar(state) {
    const b = LAYOUT.bottomBar;
    ctx.fillStyle = PALETTE.panelDark;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = PALETTE.panelLine;
    ctx.fillRect(b.x, b.y, b.w, 2);
    const tool = TOOL_LIST.find((t) => t.id === state.selectedTool);
    if (state.messageT > 0) {
      // A message replaces the hint while it shows, so the two never overlap.
      text(ctx, state.message, 640, 676, 15, '#ffd94d', 'center', true);
    } else {
      text(ctx, tool ? tool.hint : '', 520, 676, 15, PALETTE.muted, 'left');
      if (state.selectedTool === 'plant') {
        const crop = cropById(state.selectedSeed);
        if (crop) text(ctx, `${crop.name}: ${crop.days} days · ${crop.sell}◉ · ${crop.blurb}`, 520, 698, 14, PALETTE.coin, 'left');
      }
    }
    for (const [key, label] of [['help', '? Help'], ['pause', '❚❚ Pause'], ['mute', '♪ Mute']]) {
      const r = BUTTONS[key];
      ctx.fillStyle = PALETTE.panel;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      text(ctx, label, r.x + r.w / 2, r.y + 31, 15, PALETTE.text, 'center');
    }
    const end = BUTTONS.endDay;
    ctx.fillStyle = '#2f6b3a';
    roundRect(ctx, end.x, end.y, end.w, end.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'End Day  (E)', end.x + end.w / 2, end.y + 31, 17, '#ffffff', 'center', true);
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      const a = Math.max(0, p.life / p.max);
      if (p.kind === 'drop') ctx.fillStyle = `rgba(79,168,224,${a})`;
      else if (p.kind === 'spark') ctx.fillStyle = `rgba(255,217,77,${a})`;
      else ctx.fillStyle = `rgba(126,200,80,${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.kind === 'spark' ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const f of state.floats) {
      text(ctx, f.text, f.x, f.y, 18, f.color, 'center', true);
    }
  }

  function drawDayBanner(state) {
    if (state.dayBanner <= 0 || state.over) return;
    const a = Math.min(1, state.dayBanner);
    ctx.save();
    ctx.globalAlpha = a;
    const season = SEASONS[Math.min(3, Math.floor((state.day - 1) / 7))];
    text(ctx, `Day ${state.day} — ${season.name}`, 640, 340, 52, '#ffffff', 'center', true);
    text(ctx, `${WEATHERS[state.weather].icon} ${WEATHERS[state.weather].label}`, 640, 382, 24, '#ffe9a8', 'center');
    ctx.restore();
  }

  function drawCursor(state, ui) {
    if (!ui || !ui.mouse) return;
    const m = ui.mouse;
    if (m.x < LAYOUT.garden.x || m.x > LAYOUT.garden.x + LAYOUT.garden.w) return;
    if (m.y < LAYOUT.garden.y || m.y > LAYOUT.garden.y + LAYOUT.garden.h) return;
    if (state.selectedTool === 'water') {
      // The watering can in hand.
      ctx.fillStyle = '#5b8bc4';
      roundRect(ctx, m.x - 4, m.y - 34, 26, 20, 5);
      ctx.fill();
      ctx.strokeStyle = '#5b8bc4';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(m.x + 22, m.y - 28);
      ctx.lineTo(m.x + 38, m.y - 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(m.x - 4, m.y - 28);
      ctx.arc(m.x - 10, m.y - 24, 7, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
      if (m.down) {
        ctx.fillStyle = 'rgba(79,168,224,0.9)';
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(m.x + 36 + i * 3, m.y - 4 + i * 9, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawPanelBox(title, lines, prompt) {
    const w = 640;
    const h = 150 + lines.length * 34;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    ctx.fillStyle = PALETTE.overlay;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(ctx, x, y, w, h);
    text(ctx, title, FIELD.width / 2, y + 64, 40, PALETTE.text, 'center', true);
    for (let i = 0; i < lines.length; i += 1) {
      text(ctx, lines[i], FIELD.width / 2, y + 118 + i * 34, 20, PALETTE.muted, 'center');
    }
    if (prompt) text(ctx, prompt, FIELD.width / 2, y + h - 30, 22, PALETTE.coin, 'center', true);
  }

  function drawShop(state) {
    ctx.fillStyle = PALETTE.overlay;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(ctx, 360, 80, 560, 560);
    text(ctx, 'Seed Shop', 640, 130, 36, PALETTE.text, 'center', true);
    text(ctx, `Your coins: ◉ ${state.coins}`, 640, 162, 20, PALETTE.coin, 'center', true);
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const r = shopRowRect(i);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + 26, r.y + 27, 12, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${crop.name} — ${crop.days} days, sells ${crop.sell}◉`, r.x + 48, r.y + 24, 17, PALETTE.text, 'left', true);
      text(ctx, crop.blurb, r.x + 48, r.y + 44, 14, PALETTE.muted, 'left');
      ctx.fillStyle = state.coins >= crop.cost ? '#8a6d1e' : '#3a3f35';
      roundRect(ctx, r.x + r.w - 110, r.y + 10, 96, 34, 8);
      ctx.fill();
      text(ctx, `Buy ${crop.cost}◉`, r.x + r.w - 62, r.y + 32, 15, '#ffffff', 'center', true);
      text(ctx, `have ×${state.seeds[crop.id] ?? 0}`, r.x + r.w - 118, r.y + 32, 13, PALETTE.muted, 'right');
    }
    const fy = 190 + 6 * 62;
    text(ctx, `Fertilizer ×${state.fertilizer}  —  Buy 8◉   (click: F)`, 400, fy + 24, 17, PALETTE.text, 'left');
    text(ctx, `Bug Spray ×${state.spray}  —  Buy 6◉   (click: S)`, 400, fy + 52, 17, PALETTE.text, 'left');
    text(ctx, 'Click a row to buy.  Click outside the shop or press Esc to close.', 640, 612, 16, PALETTE.muted, 'center');
  }

  function drawHelp() {
    drawPanelBox('How to Play', [
      'Plant seeds in empty plots, water them every day,',
      'and harvest when they are Ready. Dry soil stalls growth.',
      'Sell your harvest in the Shop. Golden crops (perfect care)',
      'sell for double. Weeds slow crops — hoe them. Pests eat',
      'them — spray them. Each season favours different crops.',
      'Keys: 1-6 seeds · W water · H harvest · X hoe · S spray',
      'F fertilizer · E end day · P pause · M mute · ? help',
    ], 'Click or press ? to close');
  }

  function drawTitle(state, best, t) {
    // A living garden behind the title.
    drawSky(state, t);
    drawPlots(state, -1, t);
    ctx.fillStyle = 'rgba(10,16,10,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'VERDANT ACRES', 640, 220, 72, '#ffffff', 'center', true);
    text(ctx, 'A year in your own little garden', 640, 268, 26, '#ffe9a8', 'center');
    text(ctx, 'Plant · Water · Harvest · Sell — through four seasons', 640, 308, 20, PALETTE.muted, 'center');
    text(ctx, 'Press Space or click to start', 640, 380, 26, PALETTE.coin, 'center', true);
    text(ctx, 'Mouse + keys 1-6, W, H, X, S, F, E · ? for help', 640, 420, 17, PALETTE.muted, 'center');
    if (best > 0) text(ctx, `Best score: ${best}`, 640, 462, 20, PALETTE.text, 'center');
  }

  function drawSummary(state, best) {
    drawSky(state, 0);
    drawPlots(state, -1, 0);
    ctx.fillStyle = PALETTE.overlay;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const questsDone = state.quests.filter((q) => q.done).length;
    drawPanelBox('The Year Is Done!', [
      `Final score: ${state.score}   (best ${Math.max(best, state.score)})`,
      `Coins earned: ${state.earned}  ·  Crops harvested: ${state.harvested}`,
      `Golden crops: ${state.goldenCount}  ·  Quests finished: ${questsDone} / ${state.quests.length}`,
      'Your garden fed the whole valley. Well grown!',
    ], 'Press Space or click to play again');
  }

  /** Paint one frame. `ui` carries the mouse, the open overlay and the mute flag. */
  function draw(state, screen, best, ui, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const hoverPlot = ui && ui.hoverPlot != null ? ui.hoverPlot : -1;

    if (screen === SCREEN_TITLE) {
      drawTitle(state, best, t);
      return;
    }
    drawSky(state, t);
    drawPlots(state, hoverPlot, t);
    drawTopBar(state);
    drawLeftPanel(state);
    drawRightPanel(state);
    drawBottomBar(state);
    drawParticles(state);
    drawDayBanner(state);
    if (screen === SCREEN_PLAY) drawCursor(state, ui);
    if (ui && ui.showShop) drawShop(state);
    else if (ui && ui.showHelp) drawHelp();
    else if (screen === SCREEN_PAUSED) {
      drawPanelBox('Paused', ['The garden waits for you.'], 'Press P or click to continue');
    } else if (screen === SCREEN_OVER) {
      drawSummary(state, best);
    }
  }

  return { draw, resize, toLogical };
}
