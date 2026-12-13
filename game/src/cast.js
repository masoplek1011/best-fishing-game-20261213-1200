// Casting and the bite: charge power, throw, wait, read nibble vs real bite.
// Hooking on a nibble scares the fish; hooking inside the bite window hooks it.
import { VIEW, currentSpot, say } from './state.js';
import { SPECIES, speciesAppetite } from './species.js';
import { weatherById } from './spots.js';
import { gearStats } from './shop.js';
import { clamp } from './random.js';
import { sound } from './sound.js';

export function rodTipPosition(state, bend = 0) {
  const baseX = VIEW.dockX + 58;
  const baseY = VIEW.waterY - 118;
  const length = 178;
  const angle = state.mode === 'charging' ? -0.95 - state.castPower * 0.35 : -0.62 + bend * 0.5;
  return { x: baseX + Math.cos(angle) * length, y: baseY + Math.sin(angle) * length, baseX, baseY, angle };
}

export function beginCharge(state) {
  if (state.mode !== 'idle' || state.panel) return;
  state.mode = 'charging';
  state.castPower = 0;
}

export function releaseCast(state) {
  if (state.mode !== 'charging') return;
  const stats = gearStats(state);
  const tip = rodTipPosition(state);
  const power = 0.25 + state.castPower * 0.75;
  const wobble = (1 - stats.rod.accuracy) * state.random.range(-0.14, 0.14);
  const angle = state.castAngle + wobble;
  const speed = 620 * power * stats.rod.castPower;
  state.lure = {
    x: tip.x, y: tip.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    splash: 0,
  };
  state.mode = 'casting';
  sound.cast();
}

export function updateCasting(state, dt) {
  const lure = state.lure;
  lure.vy += 900 * dt;
  lure.x += lure.vx * dt;
  lure.y += lure.vy * dt;
  if (lure.y >= VIEW.waterY) {
    lure.y = VIEW.waterY;
    landLureInWater(state);
  }
}

function landLureInWater(state) {
  const spot = currentSpot(state);
  state.bobber.x = clamp(state.lure.x, 360, 1240);
  state.bobber.y = VIEW.waterY;
  state.bobber.dip = 0;
  state.ripples.push({ x: state.bobber.x, y: VIEW.waterY + 4, r: 6, alpha: 0.8 });
  sound.plip();

  // Snag check: reeds and structure punish casts that land too close in.
  const nearStructure = state.bobber.x < 520;
  if (nearStructure && state.random.chance(spot.snagRisk * 2.2)) {
    state.mode = 'idle';
    say(state, 'Snagged on structure at ' + spot.name + '! Cast farther out.', 3.4);
    sound.snap();
    return;
  }
  scheduleBite(state);
}

export function scheduleBite(state) {
  const weather = weatherById(state.weather);
  const candidates = SPECIES.map((species) => ({
    species,
    appetite: speciesAppetite(species, state.spotIndex, state.phase, state.weather, state.lureDepth, state.baitId),
  })).sort((a, b) => b.appetite - a.appetite);
  const top = candidates.slice(0, 6);
  const total = top.reduce((sum, c) => sum + c.appetite, 0);
  let roll = state.random.next() * total;
  let chosen = top[0].species;
  for (const entry of top) {
    roll -= entry.appetite;
    if (roll <= 0) { chosen = entry.species; break; }
  }
  const eagerness = clamp(candidates[0].appetite, 0.25, 1.9);
  const biteIn = state.random.range(2.2, 6.5) / (eagerness * weather.biteRate);
  state.wait = {
    timer: 0,
    nibbleAt: Math.max(0.7, biteIn * state.random.range(0.35, 0.7)),
    biteAt: biteIn,
    nibbles: 0,
    hookedSpecies: chosen,
    biteWindow: 0.85,
  };
  state.mode = 'waiting';
  say(state, 'Bobber down at ' + (state.lureDepth * currentSpot(state).depthM).toFixed(1) + ' m. Watch it — nibbles lie.', 3);
}

// Returns 'nibble' | 'bite' | 'escaped' | null for the frame.
export function updateWaiting(state, dt) {
  const wait = state.wait;
  wait.timer += dt;
  state.bobber.dip = Math.max(0, state.bobber.dip - dt * 3);
  if (state.mode === 'waiting' && wait.timer >= wait.nibbleAt && wait.nibbles < 2) {
    wait.nibbles += 1;
    wait.nibbleAt = wait.timer + state.random.range(0.8, 1.6);
    if (wait.nibbleAt > wait.biteAt - 0.4) wait.nibbleAt = wait.biteAt + 99;
    state.bobber.dip = 0.45;
    state.ripples.push({ x: state.bobber.x, y: VIEW.waterY + 3, r: 4, alpha: 0.55 });
    sound.nibble();
    say(state, '…a nibble. Not yet. A real bite sinks the bobber.', 1.8);
    return 'nibble';
  }
  if (state.mode === 'waiting' && wait.timer >= wait.biteAt) {
    state.mode = 'bite';
    wait.timer = 0;
    state.bobber.dip = 1;
    state.ripples.push({ x: state.bobber.x, y: VIEW.waterY + 4, r: 10, alpha: 0.95 });
    sound.bite();
    sound.splash(false);
    say(state, 'BITE! Press SPACE / click NOW to set the hook!', 1.2);
    return 'bite';
  }
  if (state.mode === 'bite') {
    state.bobber.dip = 1;
    if (wait.timer > wait.biteWindow) {
      state.mode = 'idle';
      say(state, 'Too slow — it spat the ' + state.baitId + ' and vanished.', 3);
      return 'escaped';
    }
  }
  return null;
}

// Player pressed the action button while waiting/biting.
export function attemptHook(state) {
  if (state.mode === 'waiting') {
    state.mode = 'idle';
    state.bobber.dip = 0;
    say(state, 'You struck at a nibble — the fish bolted. Wait for the sink.', 3.2);
    sound.splash(false);
    return 'too-early';
  }
  if (state.mode === 'bite') return 'hooked';
  return null;
}
