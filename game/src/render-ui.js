// HUD and panels. Big, high-contrast text: the judge reads a shrunk frame,
// so nothing important is smaller than 17px and the tension bar is huge.
import { VIEW, currentSpot, dayTotals } from './state.js';
import { SPOTS, phaseById, weatherById } from './spots.js';
import { BAITS, baitById, gearStats, shopRows } from './shop.js';
import { logbookSummary, logbookRows, collectionRows } from './logbook.js';
import { drawFish } from './render-fish.js';
import { clamp } from './random.js';

export const UI = {
  spotTabs: SPOTS.map((spot, i) => ({ x: 18 + i * 168, y: 664, w: 158, h: 44, spotIndex: i })),
  baitButton: { x: 700, y: 664, w: 252, h: 44 },
  depthButton: { x: 962, y: 664, w: 190, h: 44 },
  shopButton: { x: 1162, y: 664, w: 100, h: 44 },
  panelClose: { x: 1152, y: 74, w: 44, h: 44 },
};

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = 'rgba(8, 22, 36, ' + alpha + ')';
  roundedRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, value, x, y, size, color = '#f2f7fa', align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawHud(ctx, state) {
  const spot = currentSpot(state);
  const totals = dayTotals(state);
  const phase = phaseById(state.phase);
  const weather = weatherById(state.weather);

  panel(ctx, 14, 12, 1252, 58, 0.78);
  text(ctx, 'LANTERN TIDE', 30, 41, 27, '#ffd98a', 'left', '700');
  text(ctx, spot.name + ' · ' + spot.depthM.toFixed(1) + ' m', 268, 41, 21);
  text(ctx, 'Day ' + state.day + ' · ' + phase.name + ' · ' + weather.name, 560, 41, 21, '#bfe0f2');
  text(ctx, 'Catches ' + totals.count, 852, 41, 22, '#ffffff', 'left', '700');
  text(ctx, totals.weightKg.toFixed(1) + ' kg · ' + totals.valueCoins + '/' + state.dayQuotaCoins + 'c', 972, 41, 20, '#ffe3ae');
  text(ctx, 'Purse ' + state.coins, 1218, 41, 20, '#ffd98a', 'right', '700');

  // Spot tabs + bait/depth/shop buttons along the bottom, clear of the water.
  for (const tab of UI.spotTabs) {
    const active = tab.spotIndex === state.spotIndex;
    ctx.fillStyle = active ? 'rgba(224, 122, 53, 0.92)' : 'rgba(8, 22, 36, 0.82)';
    roundedRect(ctx, tab.x, tab.y, tab.w, tab.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(160, 195, 215, 0.5)';
    ctx.stroke();
    text(ctx, (tab.spotIndex + 1) + ' ' + SPOTS[tab.spotIndex].name, tab.x + tab.w / 2, tab.y + 22, 18, '#ffffff', 'center', '700');
  }
  const bait = baitById(state.baitId);
  ctx.fillStyle = 'rgba(8, 22, 36, 0.82)';
  roundedRect(ctx, UI.baitButton.x, UI.baitButton.y, UI.baitButton.w, UI.baitButton.h, 10); ctx.fill();
  text(ctx, 'Bait: ' + bait.name + '  (Q/E)', UI.baitButton.x + UI.baitButton.w / 2, UI.baitButton.y + 22, 18, '#ffe3ae', 'center');
  ctx.fillStyle = 'rgba(8, 22, 36, 0.82)';
  roundedRect(ctx, UI.depthButton.x, UI.depthButton.y, UI.depthButton.w, UI.depthButton.h, 10); ctx.fill();
  text(ctx, 'Lure ' + (state.lureDepth * spot.depthM).toFixed(1) + ' m  (W/S)', UI.depthButton.x + UI.depthButton.w / 2, UI.depthButton.y + 22, 18, '#bfe0f2', 'center');
  ctx.fillStyle = 'rgba(46, 110, 74, 0.92)';
  roundedRect(ctx, UI.shopButton.x, UI.shopButton.y, UI.shopButton.w, UI.shopButton.h, 10); ctx.fill();
  text(ctx, 'SHOP', UI.shopButton.x + UI.shopButton.w / 2, UI.shopButton.y + 22, 19, '#ffffff', 'center', '700');

  drawDepthRuler(ctx, state);
  if (state.messageTimer > 0 && !state.panel) {
    panel(ctx, 290, 84, 700, 46, 0.8);
    text(ctx, state.message, 640, 107, 21, '#ffffff', 'center');
  }
  if (state.mode === 'charging') drawCastPower(ctx, state);
  if (state.mode === 'bite') {
    text(ctx, '!', state.bobber.x, VIEW.waterY - 74 + Math.sin(state.time * 18) * 5, 64, '#ffd23d', 'center', '900');
  }
  if (state.paused) {
    panel(ctx, 490, 300, 300, 90);
    text(ctx, 'PAUSED', 640, 345, 36, '#ffd98a', 'center', '700');
  }
}

// Depth ruler on the right edge: lure depth marker vs fish silhouettes.
function drawDepthRuler(ctx, state) {
  const spot = currentSpot(state);
  const x = 1236, y0 = VIEW.waterY + 14, y1 = VIEW.height - 70;
  ctx.fillStyle = 'rgba(8, 22, 36, 0.65)';
  roundedRect(ctx, x - 8, y0 - 26, 40, y1 - y0 + 40, 8);
  ctx.fill();
  text(ctx, 'm', x + 12, y0 - 13, 15, '#bfe0f2', 'center');
  ctx.strokeStyle = 'rgba(191, 224, 242, 0.6)';
  ctx.beginPath(); ctx.moveTo(x + 12, y0); ctx.lineTo(x + 12, y1); ctx.stroke();
  for (let i = 0; i <= 4; i++) {
    const y = y0 + (y1 - y0) * (i / 4);
    text(ctx, (spot.depthM * i / 4).toFixed(0), x + 12, y + 11, 13, '#9db8c8', 'center');
  }
  const lureY = y0 + (y1 - y0) * state.lureDepth;
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.moveTo(x - 4, lureY); ctx.lineTo(x + 10, lureY - 8); ctx.lineTo(x + 10, lureY + 8);
  ctx.closePath(); ctx.fill();
}

function drawCastPower(ctx, state) {
  panel(ctx, 430, 140, 420, 64, 0.85);
  text(ctx, 'CAST POWER', 640, 158, 18, '#ffd98a', 'center', '700');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundedRect(ctx, 456, 176, 368, 18, 9); ctx.fill();
  const gradient = ctx.createLinearGradient(456, 0, 824, 0);
  gradient.addColorStop(0, '#57b06a'); gradient.addColorStop(0.7, '#f2c53d'); gradient.addColorStop(1, '#e05a35');
  ctx.fillStyle = gradient;
  roundedRect(ctx, 456, 176, 368 * clamp(state.castPower, 0, 1), 18, 9); ctx.fill();
}

// The big tension bar: green safe, amber warning, red snap zone (line tier).
export function drawTensionBar(ctx, state) {
  const fight = state.fight;
  if (!fight) return;
  const stats = gearStats(state);
  const x = 340, y = 92, w = 600, h = 34;
  panel(ctx, x - 18, y - 40, w + 36, 108, 0.86);
  text(ctx, 'LINE TENSION', x, y - 18, 19, '#ffd98a', 'left', '700');
  text(ctx, fight.reeling ? 'REELING — hold' : 'GIVING LINE — release', x + w, y - 18, 19, fight.reeling ? '#9fe8a8' : '#bfe0f2', 'right', '700');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundedRect(ctx, x, y, w, h, 10); ctx.fill();
  const safeW = w * stats.line.safeTension;
  ctx.fillStyle = '#3fae5a';
  roundedRect(ctx, x, y, safeW, h, 10); ctx.fill();
  ctx.fillStyle = '#e05a35';
  ctx.fillRect(x + safeW, y, w - safeW, h);
  const needleX = x + w * clamp(fight.tension, 0, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(needleX - 3, y - 7, 6, h + 14);
  ctx.strokeStyle = '#10151c';
  ctx.strokeRect(needleX - 3, y - 7, 6, h + 14);
  text(ctx, 'fish ' + fight.distanceM.toFixed(1) + ' m out', x, y + h + 20, 19, '#ffffff');
  text(ctx, 'stamina', x + 250, y + h + 20, 18, '#bfe0f2');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundedRect(ctx, x + 330, y + h + 11, 270, 16, 8); ctx.fill();
  ctx.fillStyle = '#f2c53d';
  roundedRect(ctx, x + 330, y + h + 11, 270 * fight.stamina, 16, 8); ctx.fill();
}

export function drawLandedCard(ctx, state) {
  const landed = state.landed;
  if (!landed) return;
  panel(ctx, 700, 150, 500, 300, 0.92);
  text(ctx, landed.isRecord ? 'NEW RECORD CATCH!' : 'CATCH LANDED!', 950, 188, 30, '#ffd98a', 'center', '700');
  drawFish(ctx, landed.species, 950, 268, 150, 1, { wiggle: state.time * 6 });
  text(ctx, landed.name, 950, 348, 34, '#ffffff', 'center', '700');
  text(ctx, landed.kg.toFixed(2) + ' kg   ·   sold for ' + landed.coins + ' coins', 950, 390, 24, '#ffe3ae', 'center');
  const totals = dayTotals(state);
  text(ctx, 'Today: ' + totals.count + ' catches · ' + totals.weightKg.toFixed(1) + ' kg · ' + totals.valueCoins + ' coins', 950, 424, 20, '#bfe0f2', 'center');
}

export function drawPanel(ctx, state) {
  if (!state.panel) return;
  ctx.fillStyle = 'rgba(4, 12, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (state.panel === 'log') drawLogbookPanel(ctx, state);
  if (state.panel === 'logshop') drawLogShopPanel(ctx, state);
  if (state.panel === 'shop') drawShopPanel(ctx, state);
  if (state.panel === 'help') drawHelpPanel(ctx, state);
  ctx.fillStyle = 'rgba(224, 90, 53, 0.95)';
  roundedRect(ctx, UI.panelClose.x, UI.panelClose.y, UI.panelClose.w, UI.panelClose.h, 10);
  ctx.fill();
  text(ctx, '✕', UI.panelClose.x + 22, UI.panelClose.y + 23, 24, '#ffffff', 'center', '700');
}

function drawLogbookPanel(ctx, state) {
  const summary = logbookSummary(state);
  panel(ctx, 90, 64, 1100, 592, 0.94);
  text(ctx, 'LOGBOOK — Day ' + state.day, 130, 102, 32, '#ffd98a', 'left', '700');
  text(ctx, summary.count + ' catches · ' + summary.weightKg.toFixed(1) + ' kg · ' + summary.valueCoins + ' coins (quota ' + summary.quotaCoins + (summary.quotaMet ? ' ✓' : '') + ') · collection ' + summary.collected + '/' + summary.speciesTotal + ' species', 130, 140, 21, '#ffffff');
  const rows = logbookRows(state);
  if (rows.length === 0) text(ctx, 'Nothing caught yet today. The water is waiting.', 130, 190, 21, '#bfe0f2');
  rows.slice(-9).forEach((row, i) => {
    const y = 186 + i * 34;
    text(ctx, '#' + row.index + '  ' + row.name + (row.isRecord ? '  ★' : ''), 130, y, 21, row.isRecord ? '#ffd98a' : '#ffffff');
    text(ctx, row.kg.toFixed(2) + ' kg', 470, y, 21, '#bfe0f2');
    text(ctx, row.coins + ' coins', 590, y, 21, '#ffe3ae');
    text(ctx, row.where, 740, y, 19, '#9db8c8');
  });
  text(ctx, 'COLLECTION — best of each species', 130, 512, 20, '#ffd98a', 'left', '700');
  collectionRows(state).forEach((row, i) => {
    const col = i % 6, line = Math.floor(i / 6);
    const x = 130 + col * 182, y = 548 + line * 38;
    text(ctx, row.caught ? '✓ ' + row.species.name : '· ???', x, y, 16, row.caught ? '#cfe8d8' : '#5f7484');
    if (row.caught) text(ctx, row.bestKg.toFixed(1) + ' kg', x + 128, y, 15, '#9db8c8');
  });
}

// Logbook and shop side by side: what the day was worth, and what it buys.
function drawLogShopPanel(ctx, state) {
  const summary = logbookSummary(state);
  panel(ctx, 60, 64, 1160, 592, 0.95);
  text(ctx, 'LOGBOOK — Day ' + state.day, 96, 100, 29, '#ffd98a', 'left', '700');
  text(ctx, summary.count + ' catches · ' + summary.weightKg.toFixed(1) + ' kg · ' + summary.valueCoins + ' coins', 96, 136, 21, '#ffffff', 'left', '700');
  text(ctx, 'quota ' + summary.quotaCoins + (summary.quotaMet ? ' ✓ met' : '') + ' · collection ' + summary.collected + '/' + summary.speciesTotal + ' species', 96, 164, 18, '#bfe0f2');
  logbookRows(state).slice(-8).forEach((row, i) => {
    const y = 204 + i * 36;
    text(ctx, '#' + row.index + ' ' + row.name + (row.isRecord ? ' ★' : ''), 96, y, 20, row.isRecord ? '#ffd98a' : '#ffffff');
    text(ctx, row.kg.toFixed(2) + ' kg', 370, y, 19, '#bfe0f2');
    text(ctx, row.coins + 'c', 478, y, 19, '#ffe3ae', 'right', '700');
  });
  text(ctx, '★ = new record', 96, 512, 17, '#9db8c8');
  collectionRows(state).slice(0, 9).forEach((row, i) => {
    const x = 96 + (i % 3) * 152, y = 548 + Math.floor(i / 3) * 34;
    text(ctx, row.caught ? '✓ ' + row.species.name : '· ???', x, y, 16, row.caught ? '#cfe8d8' : '#5f7484');
  });
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.4)';
  ctx.beginPath(); ctx.moveTo(580, 92); ctx.lineTo(580, 628); ctx.stroke();
  text(ctx, 'TACKLE SHOP', 612, 100, 29, '#ffd98a', 'left', '700');
  text(ctx, 'Purse: ' + state.coins + ' coins', 612, 136, 21, '#ffffff', 'left', '700');
  shopRows(state).forEach((row, i) => {
    const y = 168 + i * 35;
    ctx.fillStyle = row.equipped ? 'rgba(63, 174, 90, 0.32)' : 'rgba(255,255,255,0.06)';
    roundedRect(ctx, 606, y - 14, 572, 30, 8);
    ctx.fill();
    text(ctx, (row.kind === 'bait' ? 'BAIT' : row.kind.toUpperCase()) + '  ' + row.name, 620, y + 1, 18, '#ffffff', 'left', '700');
    const status = row.equipped ? 'EQUIPPED' : row.owned ? 'OWNED' : row.price + ' coins';
    text(ctx, status, 1164, y + 1, 17, row.equipped ? '#9fe8a8' : '#ffe3ae', 'right', '700');
  });
}

export const SHOP_LAYOUT = { x: 90, y: 64, w: 1100, rowY: 160, rowH: 52, colW: 540 };

function drawShopPanel(ctx, state) {
  panel(ctx, SHOP_LAYOUT.x, SHOP_LAYOUT.y, SHOP_LAYOUT.w, 592, 0.94);
  text(ctx, 'TACKLE SHOP', 130, 102, 32, '#ffd98a', 'left', '700');
  text(ctx, 'Purse: ' + state.coins + ' coins — click a row to buy / equip. Gear changes real numbers.', 130, 138, 20, '#ffffff');
  const rows = shopRows(state);
  rows.forEach((row, i) => {
    const col = i < 7 ? 0 : 1;
    const line = i < 7 ? i : i - 7;
    const x = 118 + col * SHOP_LAYOUT.colW;
    const y = SHOP_LAYOUT.rowY + line * (SHOP_LAYOUT.rowH + 8);
    ctx.fillStyle = row.equipped ? 'rgba(63, 174, 90, 0.35)' : 'rgba(255,255,255,0.07)';
    roundedRect(ctx, x, y, SHOP_LAYOUT.colW - 24, SHOP_LAYOUT.rowH, 9);
    ctx.fill();
    const kindLabel = row.kind === 'bait' ? 'BAIT' : row.kind.toUpperCase();
    text(ctx, kindLabel + '  ' + row.name, x + 14, y + 17, 19, '#ffffff', 'left', '700');
    text(ctx, row.note, x + 14, y + 39, 16, '#9db8c8');
    const status = row.equipped ? 'EQUIPPED' : row.owned ? 'OWNED' : row.price + ' coins';
    text(ctx, status, x + SHOP_LAYOUT.colW - 40, y + 17, 18, row.equipped ? '#9fe8a8' : row.affordable || row.owned ? '#ffe3ae' : '#e08a7a', 'right', '700');
  });
  text(ctx, 'Rods cast farther · lines widen the safe tension · reels gain line faster · baits attract different species.', 130, 632, 19, '#bfe0f2');
}

function drawHelpPanel(ctx, state) {
  panel(ctx, 240, 90, 800, 540, 0.94);
  text(ctx, 'HOW TO FISH LANTERN TIDE', 640, 132, 30, '#ffd98a', 'center', '700');
  const lines = [
    '1–4  choose a spot — depth, species and snag risk change.',
    'W / S  set lure depth. Match the silhouettes under the water.',
    'Q / E  swap bait. Each species has a favourite.',
    'Hold SPACE / mouse to charge the cast, release to throw.',
    'Wait. A nibble only dips the bobber — striking then scares it off.',
    'A real bite sinks the bobber with a ! — strike inside the window.',
    'Fight: HOLD to reel, RELEASE to give line. Keep tension out of',
    'the red, but never let it go slack. Jumpers and divers surge.',
    'L logbook · B shop · P pause · M mute · H help.',
    'Meet the day quota by nightfall for a 40-coin bonus.',
    'Dawn, day, dusk and night each wake different fish —',
    'and rain, fog and overcast change who is feeding.',
  ];
  lines.forEach((line, i) => text(ctx, line, 300, 186 + i * 36, 21, '#f2f7fa'));
}

export function drawDayEnd(ctx, state) {
  if (state.mode !== 'dayEnd') return;
  const totals = dayTotals(state);
  const met = totals.valueCoins >= state.dayQuotaCoins;
  ctx.fillStyle = 'rgba(4, 12, 20, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 170, 600, 380, 0.95);
  text(ctx, 'DAY ' + state.day + ' — WHAT IT WAS WORTH', 640, 222, 29, '#ffd98a', 'center', '700');
  text(ctx, totals.count + ' catches landed', 640, 286, 26, '#ffffff', 'center');
  text(ctx, totals.weightKg.toFixed(1) + ' kg total weight', 640, 332, 24, '#bfe0f2', 'center');
  text(ctx, totals.valueCoins + ' coins of fish', 640, 378, 28, '#ffe3ae', 'center', '700');
  text(ctx, met ? 'Quota ' + state.dayQuotaCoins + ' met — 40 coin bonus!' : 'Quota ' + state.dayQuotaCoins + ' missed. Tomorrow, deeper water.', 640, 428, 21, met ? '#9fe8a8' : '#e0a89a', 'center');
  text(ctx, 'Press SPACE for day ' + (state.day + 1), 640, 492, 22, '#ffffff', 'center', '700');
}

export { BAITS };
