// Lantern Tide — main loop and scene assembly.
// Cast, read the bite, fight the tension, land it, log it, upgrade, repeat
// across 4 spots, 4 day phases, 4 weathers and 18 species.
import { createState, VIEW, say, advanceClockAfterCast, startNextDay, spawnAmbientFish, currentSpot } from './state.js';
import { SPOTS } from './spots.js';
import { BAITS, shopRows, buyShopRow } from './shop.js';
import { beginCharge, releaseCast, updateCasting, updateWaiting, attemptHook, rodTipPosition } from './cast.js';
import { startFight, updateFight } from './fight.js';
import { drawSkyAndWater, drawSpotScenery } from './render-water.js';
import { drawAmbientFish, updateAmbientFish, drawFish } from './render-fish.js';
import { drawHud, drawTensionBar, drawLandedCard, drawPanel, drawDayEnd, UI, SHOP_LAYOUT } from './render-ui.js';
import { createInput, pointInRect } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';
import { sound, setMuted } from './sound.js';
import { clamp } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
applyShot(state, shotFromUrl());
let castInFlight = false;
let chargeDirection = 1;

function resolveCast() {
  if (!castInFlight) return;
  castInFlight = false;
  advanceClockAfterCast(state);
}

function changeSpot(index) {
  if (state.mode !== 'idle' && state.mode !== 'landed') {
    say(state, 'Finish this cast before moving spots.', 2.2);
    return;
  }
  state.spotIndex = index;
  state.mode = 'idle';
  state.landed = null;
  state.ambientFish = spawnAmbientFish(state.random, index);
  say(state, SPOTS[index].name + ' — ' + SPOTS[index].blurb, 3.4);
}

function cycleBait(direction) {
  const owned = BAITS.filter((bait) => state.ownedBaits.includes(bait.id));
  const index = owned.findIndex((bait) => bait.id === state.baitId);
  const next = owned[(index + direction + owned.length) % owned.length];
  state.baitId = next.id;
  say(state, 'Bait: ' + next.name + '. ' + next.note, 2.6);
}

const input = createInput(canvas, {
  onActionDown() {
    if (state.panel) { state.panel = null; return; }
    if (state.mode === 'dayEnd') { startNextDay(state); return; }
    if (state.mode === 'landed') {
      state.mode = 'idle';
      state.landed = null;
      resolveCast();
      return;
    }
    if (state.mode === 'waiting' || state.mode === 'bite') {
      const result = attemptHook(state);
      if (result === 'hooked') startFight(state, state.wait.hookedSpecies);
      if (result === 'too-early') resolveCast();
      return;
    }
    beginCharge(state);
    chargeDirection = 1;
  },
  onActionUp() {
    if (state.mode === 'charging') {
      releaseCast(state);
      castInFlight = true;
    }
  },
  onKey(key) {
    if (key >= '1' && key <= '4') changeSpot(Number(key) - 1);
    else if (key === 'q') cycleBait(-1);
    else if (key === 'e') cycleBait(1);
    else if (key === 'w') { state.lureDepth = clamp(state.lureDepth - 0.08, 0.05, 0.98); }
    else if (key === 's') { state.lureDepth = clamp(state.lureDepth + 0.08, 0.05, 0.98); }
    else if (key === 'a') state.castAngle = clamp(state.castAngle - 0.06, -1.15, -0.35);
    else if (key === 'd') state.castAngle = clamp(state.castAngle + 0.06, -1.15, -0.35);
    else if (key === 'l') state.panel = state.panel === 'log' ? null : 'log';
    else if (key === 'b') state.panel = state.panel === 'shop' ? null : 'shop';
    else if (key === 'h') state.panel = state.panel === 'help' ? null : 'help';
    else if (key === 'p') state.paused = !state.paused;
    else if (key === 'm') { state.muted = !state.muted; setMuted(state.muted); say(state, state.muted ? 'Sound off.' : 'Sound on.', 1.6); }
    else if (key === 'escape') state.panel = null;
  },
  onAim(x, y) {
    if (state.mode === 'idle' || state.mode === 'charging') {
      const angle = Math.atan2(y - (VIEW.waterY - 118), x - (VIEW.dockX + 58));
      state.castAngle = clamp(angle, -1.15, -0.35);
    }
  },
  onClick(x, y) {
    if (state.panel) {
      if (pointInRect(x, y, UI.panelClose)) { state.panel = null; return true; }
      if (state.panel === 'shop') {
        const rows = shopRows(state);
        for (let i = 0; i < rows.length; i++) {
          const col = i < 7 ? 0 : 1;
          const line = i < 7 ? i : i - 7;
          const rect = {
            x: 118 + col * SHOP_LAYOUT.colW,
            y: SHOP_LAYOUT.rowY + line * (SHOP_LAYOUT.rowH + 8),
            w: SHOP_LAYOUT.colW - 24,
            h: SHOP_LAYOUT.rowH,
          };
          if (pointInRect(x, y, rect)) {
            const result = buyShopRow(state, rows[i]);
            if (result === 'cannot-afford') { sound.denied(); say(state, 'Not enough coins for ' + rows[i].name + '.', 2.2); }
            else sound.coin();
            return true;
          }
        }
      }
      return true; // clicks never cast through a panel
    }
    for (const tab of UI.spotTabs) {
      if (pointInRect(x, y, tab)) { changeSpot(tab.spotIndex); return true; }
    }
    if (pointInRect(x, y, UI.baitButton)) { cycleBait(1); return true; }
    if (pointInRect(x, y, UI.depthButton)) {
      state.lureDepth = state.lureDepth >= 0.95 ? 0.1 : clamp(state.lureDepth + 0.15, 0.05, 0.98);
      return true;
    }
    if (pointInRect(x, y, UI.shopButton)) { state.panel = 'shop'; return true; }
    return false;
  },
});

function update(dt) {
  if (state.paused || state.shotFrozen) return;
  state.time += dt;
  state.messageTimer = Math.max(0, state.messageTimer - dt);
  updateAmbientFish(state, dt);
  for (const ripple of state.ripples) { ripple.r += dt * 46; ripple.alpha -= dt * 0.7; }
  state.ripples = state.ripples.filter((r) => r.alpha > 0);
  for (const particle of state.particles) {
    particle.vy += 620 * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0 && p.y < VIEW.waterY + 26);

  if (state.mode === 'charging') {
    state.castPower += chargeDirection * dt * 1.15;
    if (state.castPower >= 1) { state.castPower = 1; chargeDirection = -1; }
    if (state.castPower <= 0) { state.castPower = 0; chargeDirection = 1; }
  } else if (state.mode === 'casting') {
    updateCasting(state, dt);
    if (state.mode === 'idle') resolveCast(); // snagged
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    const result = updateWaiting(state, dt);
    if (result === 'escaped') resolveCast();
  } else if (state.mode === 'fight') {
    const result = updateFight(state, dt, input.held.action);
    if (result === 'snapped' || result === 'shook-free') resolveCast();
  } else if (state.mode === 'landed' && state.landed) {
    state.landed.timer += dt;
    if (state.landed.timer > 4.2) {
      state.mode = 'idle';
      state.landed = null;
      resolveCast();
    }
  }
}

// --- Scene drawing -------------------------------------------------------

function drawAnglerAndRod(bend) {
  const deckY = VIEW.waterY + 34;
  const x = VIEW.dockX;
  const bob = Math.sin(state.time * 1.8) * 1.6;
  ctx.save();
  ctx.translate(x, deckY + bob);
  // legs, coat, head, lantern hat
  ctx.strokeStyle = '#26303c';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-14, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -52); ctx.lineTo(20, 0); ctx.stroke();
  ctx.fillStyle = '#31566b';
  ctx.beginPath();
  ctx.moveTo(-17, -52); ctx.lineTo(-12, -112); ctx.quadraticCurveTo(8, -124, 22, -110);
  ctx.lineTo(26, -50); ctx.quadraticCurveTo(4, -42, -17, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(8, -128, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e07a35';
  ctx.beginPath(); ctx.ellipse(8, -140, 24, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-6, -158, 28, 18);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-6, -146, 28, 5);
  // scarf
  ctx.fillStyle = '#c65d4e';
  ctx.fillRect(-4, -116, 26, 9);
  ctx.fillRect(-8, -108, 9, 30);
  ctx.restore();

  // Rod: a bent quadratic from hands to tip; bend grows with tension.
  const tip = rodTipPosition(state, bend);
  const handX = x + 34, handY = deckY - 84 + bob;
  const midX = (handX + tip.x) / 2 + bend * 26;
  const midY = (handY + tip.y) / 2 - 14 + bend * 44;
  ctx.strokeStyle = '#4c3018';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 20);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 20);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  // arms to the grip
  ctx.strokeStyle = '#31566b';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 14, deckY - 104 + bob); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, deckY - 96 + bob); ctx.lineTo(handX - 18, handY + 14); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handX, handY, 7, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function drawLineTo(tip, targetX, targetY, tension) {
  const sag = (1 - clamp(tension, 0, 1)) * 52;
  ctx.strokeStyle = tension > 0.75 ? 'rgba(255, 240, 210, 0.98)' : 'rgba(240, 248, 252, 0.85)';
  ctx.lineWidth = tension > 0.75 ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + targetX) / 2, Math.max(tip.y, targetY) + sag, targetX, targetY);
  ctx.stroke();
}

function drawBobberAndLure(tip) {
  const bobber = state.bobber;
  const dipY = bobber.dip * 20;
  const bobY = VIEW.waterY - 4 + dipY + Math.sin(state.time * 2.4) * 2;
  drawLineTo(tip, bobber.x, bobY - 12, state.mode === 'bite' ? 0.8 : 0.25);
  // dashed depth line to the lure below
  const spot = currentSpot(state);
  const lureY = VIEW.waterY + 22 + state.lureDepth * (VIEW.height - VIEW.waterY - 90);
  ctx.save();
  ctx.setLineDash([5, 7]);
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(bobber.x, bobY); ctx.lineTo(bobber.x, lureY); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = state.baitId === 'glow' ? '#ffe98a' : '#f2c53d';
  ctx.shadowColor = '#ffcf5e';
  ctx.shadowBlur = state.baitId === 'glow' ? 18 : 4;
  ctx.beginPath(); ctx.arc(bobber.x, lureY, 6, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#5f7484';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText((state.lureDepth * spot.depthM).toFixed(1) + ' m', bobber.x + 12, lureY + 5);
  // bobber body
  ctx.fillStyle = '#e8eef2';
  ctx.beginPath(); ctx.arc(bobber.x, bobY, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e05a35';
  ctx.beginPath(); ctx.arc(bobber.x, bobY, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(bobber.x - 1.5, bobY - 30, 3, 20);
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath(); ctx.arc(bobber.x, bobY - 32, 5, 0, Math.PI * 2); ctx.fill();
}

function drawFightScene(tip) {
  const fight = state.fight;
  const jumping = fight.jumping > 0;
  const jumpHeight = jumping ? Math.sin(fight.jumpPhase * Math.PI) * 138 : 0;
  const fishY = jumping
    ? VIEW.waterY - 26 - jumpHeight
    : VIEW.waterY + 30 + fight.fishDepth * 120 + Math.sin(state.time * 9) * 5;
  const tilt = jumping ? Math.cos(fight.jumpPhase * Math.PI) * -0.85 : Math.sin(state.time * 7) * 0.14;
  const size = clamp(74 + fight.weightKg * 17, 80, 196);
  drawLineTo(tip, fight.fishX - size * 0.42, fishY - 6, fight.tension);
  drawFish(ctx, fight.species, fight.fishX, fishY, size, -1, {
    tilt, wiggle: state.time * 13,
  });
  if (!jumping) {
    ctx.fillStyle = 'rgba(20, 70, 105, 0.34)';
    ctx.fillRect(fight.fishX - size, VIEW.waterY, size * 2, 190);
  }
}

function drawRipplesAndParticles() {
  for (const ripple of state.ripples) {
    ctx.strokeStyle = 'rgba(230, 248, 255, ' + clamp(ripple.alpha, 0, 1).toFixed(2) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, ripple.r, ripple.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(238, 250, 255, 0.92)';
  for (const particle of state.particles) {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render() {
  drawSkyAndWater(ctx, state);
  drawAmbientFish(ctx, state);
  drawSpotScenery(ctx, state);
  const bend = state.mode === 'fight' && state.fight ? clamp(state.fight.tension, 0, 1) : state.mode === 'charging' ? state.castPower * 0.5 : 0.12;
  const tip = drawAnglerAndRod(bend);

  if (state.mode === 'idle' || state.mode === 'charging') {
    const lureX = tip.x + Math.sin(state.time * 2.2) * 6;
    const lureY = tip.y + 64;
    drawLineTo(tip, lureX, lureY, 0.05);
    ctx.fillStyle = '#f2c53d';
    ctx.beginPath(); ctx.arc(lureX, lureY, 6, 0, Math.PI * 2); ctx.fill();
    // cast arc preview while charging
    if (state.mode === 'charging') {
      ctx.save();
      ctx.setLineDash([4, 9]);
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.75)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let px = tip.x, py = tip.y;
      let vx = Math.cos(state.castAngle) * (620 * (0.25 + state.castPower * 0.75));
      let vy = Math.sin(state.castAngle) * (620 * (0.25 + state.castPower * 0.75));
      ctx.moveTo(px, py);
      for (let i = 0; i < 42; i++) {
        vy += 900 * 0.045;
        px += vx * 0.045;
        py += vy * 0.045;
        if (py > VIEW.waterY) break;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
  } else if (state.mode === 'casting') {
    drawLineTo(tip, state.lure.x, state.lure.y, 0.3);
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y, 6.5, 0, Math.PI * 2); ctx.fill();
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    drawBobberAndLure(tip);
  } else if (state.mode === 'fight') {
    drawFightScene(tip);
  } else if (state.mode === 'landed' && state.landed) {
    const flop = Math.abs(Math.sin(state.time * 7)) * 16;
    drawFish(ctx, state.landed.species, 430, VIEW.waterY + 6 - flop, 104, 1, {
      tilt: Math.sin(state.time * 7) * 0.3, wiggle: state.time * 10,
    });
    drawLineTo(tip, 392, VIEW.waterY - flop, 0.2);
  }

  drawRipplesAndParticles();
  drawHud(ctx, state);
  drawTensionBar(ctx, state);
  drawLandedCard(ctx, state);
  drawPanel(ctx, state);
  drawDayEnd(ctx, state);
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
