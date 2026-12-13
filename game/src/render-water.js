// Sky, water and scenery per spot / phase / weather. The same water must
// look like dawn glass, noon sparkle, dusk fire and lantern-lit night.
import { VIEW, currentSpot } from './state.js';
import { phaseById } from './spots.js';

function verticalGradient(ctx, stops, y0, y1) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
  return gradient;
}

export function drawSkyAndWater(ctx, state) {
  const phase = phaseById(state.phase);
  const spot = currentSpot(state);
  const { width, height, waterY } = VIEW;

  ctx.fillStyle = verticalGradient(ctx, phase.sky, 0, waterY);
  ctx.fillRect(0, 0, width, waterY);

  if (state.phase === 'night') drawStarsAndMoon(ctx, state);
  else drawSun(ctx, state, phase);
  drawClouds(ctx, state);
  drawFarShore(ctx, state);

  // Water body with a light falloff toward the bottom.
  ctx.fillStyle = verticalGradient(ctx, [spot.water[0], spot.water[1], '#071c2e'], waterY, height);
  ctx.fillRect(0, waterY, width, height - waterY);

  // Sun/moon glitter path on the surface.
  ctx.save();
  ctx.globalAlpha = state.phase === 'night' ? 0.35 : 0.5;
  ctx.fillStyle = state.phase === 'dusk' || state.phase === 'dawn' ? '#ffb36b' : '#dff4ff';
  for (let i = 0; i < 46; i++) {
    const gx = 700 + Math.sin(i * 12.9898) * 260 + Math.sin(state.time * 1.4 + i) * 14;
    const gy = waterY + 6 + (i % 9) * 7;
    ctx.fillRect(gx, gy, 26 + (i % 5) * 9, 2.4);
  }
  ctx.restore();

  // Moving surface wavelets.
  ctx.strokeStyle = 'rgba(230, 248, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const y = waterY + 3 + row * 16 + Math.sin(x * 0.02 + state.time * (1.6 + row * 0.4) + row * 2) * 2.6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.5 - row * 0.1;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // God-ray shafts under the surface in bright phases.
  if (state.phase === 'day' || state.phase === 'dawn') {
    ctx.save();
    ctx.globalAlpha = state.phase === 'day' ? 0.1 : 0.07;
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < 6; i++) {
      const x = 420 + i * 150 + Math.sin(state.time * 0.3 + i) * 20;
      ctx.beginPath();
      ctx.moveTo(x, waterY); ctx.lineTo(x + 46, waterY); ctx.lineTo(x + 130, height); ctx.lineTo(x + 30, height);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  drawUnderwaterPlants(ctx, state);
  if (state.weather === 'rain') drawRain(ctx, state);
  if (state.weather === 'fog') drawFog(ctx, state);
  if (state.weather === 'overcast') {
    ctx.fillStyle = 'rgba(70, 84, 96, 0.22)';
    ctx.fillRect(0, 0, width, height);
  }
}

function drawSun(ctx, state, phase) {
  const x = state.phase === 'dawn' ? 980 : state.phase === 'dusk' ? 920 : 1020;
  const y = VIEW.waterY - phase.sun * 300;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 190);
  glow.addColorStop(0, 'rgba(255, 236, 180, 0.95)');
  glow.addColorStop(0.25, 'rgba(255, 190, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 200, y - 200, 400, 400);
  ctx.fillStyle = state.phase === 'day' ? '#fff7d6' : '#ffd9a0';
  ctx.beginPath(); ctx.arc(x, y, state.phase === 'day' ? 34 : 44, 0, Math.PI * 2); ctx.fill();
}

function drawStarsAndMoon(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 127.1) * 0.5 + 0.5) * VIEW.width;
    const y = (Math.sin(i * 311.7) * 0.5 + 0.5) * (VIEW.waterY - 120);
    const twinkle = 0.5 + 0.5 * Math.sin(state.time * 2 + i * 1.7);
    ctx.globalAlpha = 0.25 + twinkle * 0.6;
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4ecd2';
  ctx.beginPath(); ctx.arc(1050, 96, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12283f';
  ctx.beginPath(); ctx.arc(1032, 84, 30, 0, Math.PI * 2); ctx.fill();
}

function drawClouds(ctx, state) {
  const dark = state.weather === 'rain' || state.weather === 'overcast';
  ctx.fillStyle = state.phase === 'night' ? 'rgba(30,48,70,0.8)' : dark ? 'rgba(96,110,124,0.75)' : 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const x = ((i * 260 + state.time * (6 + i * 2)) % 1500) - 120;
    const y = 52 + (i % 3) * 44;
    const s = 0.8 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(x, y, 74 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 44 * s, y + 6, 54 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 48 * s, y + 8, 48 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarShore(ctx, state) {
  const y = VIEW.waterY;
  ctx.fillStyle = state.phase === 'night' ? '#10263a' : state.phase === 'day' ? '#5d8a72' : '#4a3f5e';
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(0, y - 46);
  ctx.quadraticCurveTo(240, y - 96, 480, y - 58);
  ctx.quadraticCurveTo(760, y - 110, 1010, y - 64);
  ctx.quadraticCurveTo(1170, y - 88, 1280, y - 52);
  ctx.lineTo(1280, y);
  ctx.closePath();
  ctx.fill();
  // Pine silhouettes on the far shore.
  ctx.fillStyle = state.phase === 'night' ? '#0a1c2c' : '#2e4a3a';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7.3) * 12;
    const h = 34 + (Math.sin(i * 3.1) * 0.5 + 0.5) * 30;
    const base = y - 44 - Math.sin(i * 1.3) * 14;
    ctx.beginPath();
    ctx.moveTo(x, base - h); ctx.lineTo(x - 11, base); ctx.lineTo(x + 11, base);
    ctx.closePath(); ctx.fill();
  }
}

function drawUnderwaterPlants(ctx, state) {
  ctx.strokeStyle = 'rgba(46, 120, 84, 0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = 330 + i * 54 + Math.sin(i * 5.7) * 16;
    const h = 46 + (Math.sin(i * 2.9) * 0.5 + 0.5) * 66;
    const sway = Math.sin(state.time * 1.2 + i) * 9;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height - 8);
    ctx.quadraticCurveTo(x + sway, VIEW.height - h * 0.6, x + sway * 1.6, VIEW.height - h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(10, 30, 44, 0.8)';
  ctx.fillRect(0, VIEW.height - 16, VIEW.width, 16);
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(200, 226, 244, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const x = ((i * 97 + state.time * 520) % 1400) - 60;
    const y = (i * 61 + state.time * 760) % VIEW.height;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 20);
  }
  ctx.stroke();
  // Rain rings on the surface.
  ctx.strokeStyle = 'rgba(220, 240, 252, 0.5)';
  for (let i = 0; i < 22; i++) {
    const x = 300 + ((i * 173 + Math.floor(state.time * 2) * 89) % 940);
    const r = 4 + ((state.time * 26 + i * 7) % 14);
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterY + 8 + (i % 5) * 9, r, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFog(ctx, state) {
  for (let band = 0; band < 5; band++) {
    const y = 250 + band * 62;
    const drift = Math.sin(state.time * 0.22 + band * 1.8) * 70;
    const gradient = ctx.createLinearGradient(0, y - 34, 0, y + 34);
    gradient.addColorStop(0, 'rgba(226, 236, 240, 0)');
    gradient.addColorStop(0.5, 'rgba(226, 236, 240, ' + (0.34 - band * 0.035) + ')');
    gradient.addColorStop(1, 'rgba(226, 236, 240, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(drift - 80, y - 34, VIEW.width + 160, 68);
  }
}

// Dock, reeds, cliff or lantern pier — where the angler stands.
export function drawSpotScenery(ctx, state) {
  const spot = currentSpot(state);
  const y = VIEW.waterY;
  // Wooden deck the angler stands on.
  ctx.fillStyle = '#6e4a2c';
  ctx.fillRect(0, y + 34, 330, 18);
  ctx.fillStyle = '#86603a';
  for (let x = 6; x < 330; x += 42) ctx.fillRect(x, y + 34, 36, 7);
  ctx.fillStyle = '#4c3018';
  ctx.fillRect(36, y + 52, 16, 120);
  ctx.fillRect(268, y + 52, 16, 140);
  // Bucket + tackle box props.
  ctx.fillStyle = '#b0483a';
  ctx.beginPath();
  ctx.moveTo(96, y + 34); ctx.lineTo(104, y + 2); ctx.lineTo(140, y + 2); ctx.lineTo(146, y + 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#31566b';
  ctx.fillRect(150, y + 12, 54, 22);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(150, y + 12, 54, 5);

  if (spot.scenery === 'reeds') {
    ctx.strokeStyle = '#3f7a4a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const x = 300 + i * 15 + Math.sin(i * 4.3) * 8;
      const h = 90 + (Math.sin(i * 2.2) * 0.5 + 0.5) * 80;
      const sway = Math.sin(state.time * 1.1 + i * 0.7) * 7;
      ctx.beginPath();
      ctx.moveTo(x, y + 46);
      ctx.quadraticCurveTo(x + sway, y + 46 - h * 0.6, x + sway * 1.7, y + 46 - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#6e4a2c';
        ctx.beginPath();
        ctx.ellipse(x + sway * 1.7, y + 40 - h, 5, 15, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (spot.scenery === 'cliff') {
    ctx.fillStyle = '#3d4a56';
    ctx.beginPath();
    ctx.moveTo(0, y + 34); ctx.lineTo(0, 150); ctx.lineTo(90, 118); ctx.lineTo(180, 190);
    ctx.lineTo(250, 300); ctx.lineTo(330, y + 34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#55636f';
    ctx.beginPath();
    ctx.moveTo(0, 150); ctx.lineTo(90, 118); ctx.lineTo(150, 210); ctx.lineTo(60, 260); ctx.lineTo(0, 300);
    ctx.closePath(); ctx.fill();
  }
  if (spot.scenery === 'lanterns' || state.phase === 'night' || state.phase === 'dusk') {
    drawLanternString(ctx, state);
  }
}

function drawLanternString(ctx, state) {
  const posts = [60, 330, 620, 920, 1210];
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.85)';
  ctx.lineWidth = 3;
  for (let p = 0; p < posts.length - 1; p++) {
    ctx.beginPath();
    ctx.moveTo(posts[p], 150);
    ctx.quadraticCurveTo((posts[p] + posts[p + 1]) / 2, 205, posts[p + 1], 150);
    ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const x = posts[p] + (posts[p + 1] - posts[p]) * t;
      const y = 150 + Math.sin(t * Math.PI) * 34;
      const flicker = 0.85 + Math.sin(state.time * 7 + p * 5 + i * 2.3) * 0.15;
      const glow = ctx.createRadialGradient(x, y + 16, 2, x, y + 16, 54);
      glow.addColorStop(0, 'rgba(255, 196, 96, ' + (0.75 * flicker) + ')');
      glow.addColorStop(1, 'rgba(255, 170, 70, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 56, y - 40, 112, 112);
      ctx.fillStyle = i % 2 ? '#f2a65a' : '#e05a35';
      ctx.beginPath();
      ctx.ellipse(x, y + 16, 13, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe3ae';
      ctx.beginPath();
      ctx.ellipse(x, y + 16, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#2c1e12';
  for (const x of posts) ctx.fillRect(x - 4, 146, 8, VIEW.waterY - 110);
}
