// The fight: reel to gain line, give line to bleed tension.
// Tension in the red too long snaps the line; slack too long shakes the hook.
// Each species fights its own way: runner, jumper, diver or steady.
import { VIEW, say } from './state.js';
import { rollWeightKg, catchValueCoins } from './species.js';
import { gearStats } from './shop.js';
import { clamp } from './random.js';
import { sound } from './sound.js';

export function startFight(state, species) {
  const weightKg = rollWeightKg(species, state.random);
  state.fight = {
    species,
    weightKg,
    distanceM: clamp((state.bobber.x - VIEW.dockX) / 46, 6, 24),
    stamina: 1,
    tension: 0.45,
    fishX: state.bobber.x,
    fishDepth: species.depth,
    fishDir: -1,
    surgeTimer: state.random.range(0.6, 1.4),
    surging: 0,
    jumping: 0,
    jumpPhase: 0,
    redTimer: 0,
    slackTimer: 0,
    reeling: false,
    clickTimer: 0,
    splashTimer: 0,
  };
  state.mode = 'fight';
  sound.hook();
  say(state, 'Hooked! Something ' + species.fight + ' — hold to reel, release to give line.', 3.4);
}

// Returns 'landed' | 'snapped' | 'shook-free' | null.
export function updateFight(state, dt, holdingReel) {
  const fight = state.fight;
  if (!fight) return null;
  const stats = gearStats(state);
  const species = fight.species;
  const strength = clamp(fight.weightKg / 6, 0.25, 1.6);

  fight.surgeTimer -= dt;
  if (fight.surgeTimer <= 0) {
    fight.surging = species.fight === 'steady' ? 0.5 : 1;
    fight.surgeTimer = state.random.range(1.1, 2.4) / (0.6 + strength * 0.5);
    if (species.fight === 'jumper' && fight.stamina > 0.25) {
      fight.jumping = 1;
      fight.jumpPhase = 0;
      sound.splash(true);
    }
    if (species.fight === 'runner') fight.fishDir = state.random.chance(0.5) ? -1 : 1;
  }
  fight.surging = Math.max(0, fight.surging - dt * 0.9);
  if (fight.jumping > 0) {
    fight.jumpPhase += dt * 1.9;
    if (fight.jumpPhase >= 1) { fight.jumping = 0; sound.splash(true); }
  }

  const fishPull = (0.32 + strength * 0.34) * (0.55 + fight.surging * 0.95) * fight.stamina;
  fight.reeling = holdingReel;
  if (holdingReel) {
    fight.tension += (fishPull + 0.34) * dt * 1.35;
    const gain = (2.6 * stats.reel.reelSpeed) * (1.15 - fight.tension) * (1.25 - fight.stamina * 0.55);
    fight.distanceM -= Math.max(0.15, gain) * dt;
    fight.stamina -= dt * (0.045 + strength * 0.02) * (fight.tension > 0.45 ? 1.5 : 0.7);
    fight.clickTimer -= dt;
    if (fight.clickTimer <= 0) { fight.clickTimer = 0.14; sound.reelClick(); }
  } else {
    fight.tension -= dt * 0.85;
    fight.distanceM += fishPull * dt * 2.1; // it takes line back
    fight.stamina -= dt * 0.012;
  }
  if (species.fight === 'diver' && fight.surging > 0.4) {
    fight.tension += dt * 0.22;
    fight.fishDepth = clamp(fight.fishDepth + dt * 0.25, 0.1, 0.97);
  } else {
    fight.fishDepth += (species.depth - fight.fishDepth) * dt * 0.6;
  }
  fight.tension = clamp(fight.tension, 0, 1.15);
  fight.stamina = clamp(fight.stamina, 0.04, 1);
  fight.distanceM = clamp(fight.distanceM, 0, 30);
  fight.fishX = VIEW.dockX + 120 + fight.distanceM * 38 + (species.fight === 'runner' ? fight.fishDir * fight.surging * 46 : 0);

  fight.splashTimer -= dt;
  if (fight.splashTimer <= 0 && (fight.surging > 0.35 || fight.jumping > 0)) {
    fight.splashTimer = 0.22;
    spawnSplash(state, fight.fishX, fight.jumping > 0 ? 14 : 8);
  }

  if (fight.tension > stats.line.safeTension) {
    fight.redTimer += dt;
    if (fight.redTimer > 0.85) {
      state.fight = null;
      state.mode = 'idle';
      sound.snap();
      say(state, 'SNAP! The ' + stats.line.name + ' parted in the red. Give line sooner.', 3.6);
      return 'snapped';
    }
  } else {
    fight.redTimer = Math.max(0, fight.redTimer - dt * 2);
  }
  if (fight.tension < 0.08) {
    fight.slackTimer += dt;
    if (fight.slackTimer > 1.5) {
      state.fight = null;
      state.mode = 'idle';
      say(state, 'Slack line — it shook the hook free. Keep some tension on.', 3.6);
      return 'shook-free';
    }
  } else {
    fight.slackTimer = 0;
  }
  if (fight.distanceM <= 1.6) return landFish(state);
  return null;
}

export function spawnSplash(state, x, count) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + state.random.range(-16, 16),
      y: VIEW.waterY,
      vx: state.random.range(-70, 70),
      vy: state.random.range(-230, -70),
      life: state.random.range(0.35, 0.7),
      size: state.random.range(2, 5),
    });
  }
}

function landFish(state) {
  const fight = state.fight;
  const coins = catchValueCoins(fight.species, fight.weightKg);
  const isRecord = !state.collection[fight.species.id] || fight.weightKg > state.collection[fight.species.id];
  const entry = {
    speciesId: fight.species.id,
    name: fight.species.name,
    kg: fight.weightKg,
    coins,
    phase: state.phase,
    spot: state.spotIndex,
    isRecord,
  };
  state.catchesToday.push(entry);
  state.totalCatches += 1;
  state.coins += coins;
  if (isRecord) state.collection[fight.species.id] = fight.weightKg;
  state.landed = { ...entry, species: fight.species, timer: 0 };
  state.fight = null;
  state.mode = 'landed';
  spawnSplash(state, VIEW.dockX + 150, 22);
  sound.splash(true);
  sound.landed();
  sound.coin();
  say(state, 'Landed! ' + entry.name + ' — sold for ' + coins + ' coins.', 3.6);
  return 'landed';
}
