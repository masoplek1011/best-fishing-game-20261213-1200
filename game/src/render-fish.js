// Drawing fish: every species gets its own body, tail, fin and pattern, so a
// pike never looks like a bream — in colour on the line, as a silhouette below.
import { SPECIES } from './species.js';
import { VIEW } from './state.js';

function bodyPath(ctx, len, tall) {
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.28, -tall * 0.62, -len * 0.18, -tall * 0.58, -len * 0.42, -tall * 0.16);
  ctx.lineTo(-len * 0.42, tall * 0.16);
  ctx.bezierCurveTo(-len * 0.18, tall * 0.58, len * 0.28, tall * 0.62, len * 0.5, 0);
  ctx.closePath();
}

function tailPath(ctx, len, tall, tail) {
  const x = -len * 0.4;
  ctx.beginPath();
  if (tail === 'fork') {
    ctx.moveTo(x, 0); ctx.lineTo(x - len * 0.3, -tall * 0.72); ctx.lineTo(x - len * 0.16, 0);
    ctx.lineTo(x - len * 0.3, tall * 0.72); ctx.closePath();
  } else if (tail === 'veil') {
    ctx.moveTo(x, -tall * 0.12);
    ctx.bezierCurveTo(x - len * 0.42, -tall * 0.9, x - len * 0.5, tall * 0.4, x - len * 0.34, tall * 0.95);
    ctx.bezierCurveTo(x - len * 0.18, tall * 0.3, x - len * 0.1, tall * 0.1, x, tall * 0.12);
    ctx.closePath();
  } else if (tail === 'point' || tail === 'whip') {
    ctx.moveTo(x, 0); ctx.lineTo(x - len * (tail === 'whip' ? 0.62 : 0.34), tall * 0.1);
    ctx.lineTo(x, tall * 0.14); ctx.closePath();
  } else if (tail === 'shark') {
    ctx.moveTo(x, 0); ctx.lineTo(x - len * 0.28, -tall * 0.85); ctx.lineTo(x - len * 0.2, tall * 0.1);
    ctx.lineTo(x - len * 0.26, tall * 0.55); ctx.closePath();
  } else { // round
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x - len * 0.3, -tall * 0.7, x - len * 0.3, tall * 0.7, x, 0);
    ctx.closePath();
  }
}

function finPath(ctx, len, tall, fin) {
  ctx.beginPath();
  if (fin === 'spiny') {
    ctx.moveTo(len * 0.12, -tall * 0.42);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(len * (0.05 - i * 0.09), -tall * (0.78 - i * 0.07));
      ctx.lineTo(len * (0.0 - i * 0.09), -tall * 0.44);
    }
    ctx.closePath();
  } else if (fin === 'wing') {
    ctx.moveTo(len * 0.1, tall * 0.1);
    ctx.bezierCurveTo(-len * 0.05, tall * 1.05, -len * 0.42, tall * 0.9, -len * 0.4, tall * 0.2);
    ctx.closePath();
  } else if (fin === 'ribbon') {
    ctx.moveTo(len * 0.25, -tall * 0.4);
    ctx.bezierCurveTo(0, -tall * 0.85, -len * 0.3, -tall * 0.7, -len * 0.42, -tall * 0.15);
    ctx.lineTo(-len * 0.3, -tall * 0.28);
    ctx.bezierCurveTo(0, -tall * 0.45, len * 0.15, -tall * 0.35, len * 0.25, -tall * 0.4);
    ctx.closePath();
  } else if (fin === 'sickle') {
    ctx.moveTo(len * 0.05, -tall * 0.45);
    ctx.quadraticCurveTo(-len * 0.12, -tall * 1.0, -len * 0.34, -tall * 0.82);
    ctx.quadraticCurveTo(-len * 0.12, -tall * 0.5, -len * 0.16, -tall * 0.4);
    ctx.closePath();
  } else {
    ctx.moveTo(len * 0.08, -tall * 0.45);
    ctx.quadraticCurveTo(-len * 0.08, -tall * 0.85, -len * 0.24, -tall * 0.42);
    ctx.closePath();
  }
}

function paintPattern(ctx, species, len, tall) {
  const [light, mid, dark] = species.colors;
  const gradient = ctx.createLinearGradient(0, -tall * 0.6, 0, tall * 0.6);
  gradient.addColorStop(0, dark);
  gradient.addColorStop(0.45, mid);
  gradient.addColorStop(1, light);
  ctx.fillStyle = gradient;
  ctx.fillRect(-len * 0.55, -tall * 0.7, len * 1.1, tall * 1.4);
  ctx.fillStyle = dark;
  if (species.pattern === 'stripes') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) ctx.fillRect(len * (0.22 - i * 0.16), -tall * 0.65, len * 0.05, tall * 1.3);
  } else if (species.pattern === 'bands') {
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 3; i++) ctx.fillRect(len * (0.14 - i * 0.2), -tall * 0.65, len * 0.11, tall * 1.3);
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha = 0.65;
    const spots = [[0.28, -0.2], [0.1, 0.12], [-0.05, -0.28], [-0.18, 0.05], [0.32, 0.22], [-0.3, -0.12], [0.0, 0.32]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(len * sx, tall * sy, tall * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// size = body length in px. silhouette renders a dark shape for underwater.
export function drawFish(ctx, species, x, y, size, dir = 1, options = {}) {
  const len = size * species.body.len;
  const tall = size * species.body.tall;
  const wiggle = options.wiggle || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate((options.tilt || 0) * dir);
  ctx.transform(1, 0, Math.sin(wiggle) * 0.08, 1, 0, 0);

  if (options.silhouette) {
    ctx.fillStyle = options.silhouette;
    tailPath(ctx, len, tall, species.body.tail); ctx.fill();
    finPath(ctx, len, tall, species.body.fin); ctx.fill();
    bodyPath(ctx, len, tall); ctx.fill();
    if (species.snout) { ctx.beginPath(); ctx.moveTo(len * 0.42, -tall * 0.1); ctx.lineTo(len * 0.72, tall * 0.05); ctx.lineTo(len * 0.42, tall * 0.16); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    return;
  }

  ctx.fillStyle = species.colors[1];
  ctx.globalAlpha = 0.85;
  tailPath(ctx, len, tall, species.body.tail); ctx.fill();
  finPath(ctx, len, tall, species.body.fin); ctx.fill();
  ctx.globalAlpha = 1;

  ctx.save();
  bodyPath(ctx, len, tall);
  ctx.clip();
  paintPattern(ctx, species, len, tall);
  ctx.restore();
  bodyPath(ctx, len, tall);
  ctx.strokeStyle = species.colors[2];
  ctx.lineWidth = Math.max(1.5, size * 0.03);
  ctx.stroke();

  if (species.snout) {
    ctx.fillStyle = species.colors[1];
    ctx.beginPath();
    ctx.moveTo(len * 0.42, -tall * 0.12); ctx.lineTo(len * 0.74, tall * 0.04); ctx.lineTo(len * 0.42, tall * 0.18);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // gill + eye + mouth
  ctx.strokeStyle = species.colors[2];
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, tall * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#10151c';
  ctx.beginPath(); ctx.arc(len * 0.36, -tall * 0.14, Math.max(2, size * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.38, -tall * 0.18, Math.max(1, size * 0.02), 0, Math.PI * 2); ctx.fill();
  if (species.whiskers) {
    ctx.strokeStyle = species.colors[2];
    ctx.lineWidth = Math.max(1.2, size * 0.025);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, tall * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.72, tall * 0.3 * s, len * 0.86, tall * 0.16 * s);
      ctx.stroke();
    }
  }
  if (species.glowDots) {
    ctx.fillStyle = '#ffe9a3';
    ctx.shadowColor = '#ffcf5e';
    ctx.shadowBlur = 12;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.3 - i * 0.16), tall * 0.28, Math.max(2, size * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// Cruising silhouettes: read their depth, then set your lure depth to match.
export function drawAmbientFish(ctx, state) {
  const bottom = VIEW.height - 26;
  for (const fish of state.ambientFish) {
    const species = SPECIES[fish.speciesSeed % SPECIES.length];
    const y = VIEW.waterY + 26 + fish.depth * (bottom - VIEW.waterY - 60);
    const alpha = 0.34 + (1 - fish.depth) * 0.3;
    drawFish(ctx, species, fish.x, y, fish.size, fish.dir, {
      silhouette: 'rgba(6, 26, 40, ' + alpha.toFixed(2) + ')',
      wiggle: state.time * 3 + fish.wobble,
    });
  }
}

export function updateAmbientFish(state, dt) {
  for (const fish of state.ambientFish) {
    fish.x += fish.dir * fish.speed * dt;
    if (fish.x > 1260) { fish.x = 1260; fish.dir = -1; }
    if (fish.x < 320) { fish.x = 320; fish.dir = 1; }
  }
}
