// Whole-game state and the day loop: dawn -> day -> dusk -> night -> scored.
import { createRandom, seedFromUrl } from './random.js';
import { SPOTS, nextPhaseId, WEATHERS } from './spots.js';

export const VIEW = { width: 1280, height: 720, waterY: 392, dockX: 210 };

export function createState() {
  const seed = seedFromUrl();
  const random = createRandom(seed);
  return {
    seed,
    random,
    time: 0,
    mode: 'idle', // idle | charging | casting | waiting | bite | fight | landed | dayEnd
    panel: null, // null | 'log' | 'shop' | 'help'
    paused: false,
    muted: false,
    spotIndex: 0,
    phase: 'dawn',
    weather: 'clear',
    day: 1,
    dayQuotaCoins: 120,
    castsLeftInPhase: 6,
    coins: 25,
    baitId: 'worm',
    ownedBaits: ['worm'],
    gear: { rod: 0, line: 0, reel: 0 },
    lureDepth: 0.35,
    castPower: 0,
    castAngle: -0.72,
    lure: { x: 0, y: 0, vx: 0, vy: 0, splash: 0 },
    bobber: { x: 620, y: VIEW.waterY, dip: 0 },
    wait: { timer: 0, nibbleAt: 0, biteAt: 0, nibbles: 0, hookedSpecies: null },
    fight: null,
    landed: null,
    message: 'Hold SPACE to charge your cast.',
    messageTimer: 0,
    catchesToday: [],
    collection: {}, // speciesId -> best kg ever
    totalCatches: 0,
    ambientFish: spawnAmbientFish(random, 0),
    ripples: [],
    particles: [],
    shotFrozen: false,
  };
}

// Silhouettes cruising under the surface: the depth chart you cast against.
export function spawnAmbientFish(random, spotIndex) {
  const fish = [];
  for (let i = 0; i < 9; i++) {
    fish.push({
      x: random.range(330, 1220),
      depth: random.range(0.12, 0.95),
      size: random.range(22, 50),
      dir: random.chance(0.5) ? 1 : -1,
      speed: random.range(9, 30),
      speciesSeed: random.int(0, 17),
      wobble: random.range(0, Math.PI * 2),
      spotIndex,
    });
  }
  return fish;
}

export function dayTotals(state) {
  const weight = state.catchesToday.reduce((sum, c) => sum + c.kg, 0);
  const value = state.catchesToday.reduce((sum, c) => sum + c.coins, 0);
  return { count: state.catchesToday.length, weightKg: weight, valueCoins: value };
}

export function say(state, text, seconds = 3.2) {
  state.message = text;
  state.messageTimer = seconds;
}

// One cast spends one slice of the phase; night ending scores the day.
export function advanceClockAfterCast(state) {
  state.castsLeftInPhase -= 1;
  if (state.castsLeftInPhase > 0) return;
  if (state.phase === 'night') {
    state.mode = 'dayEnd';
    return;
  }
  state.phase = nextPhaseId(state.phase);
  state.castsLeftInPhase = 6;
  say(state, 'The light changes — now ' + state.phase + '. Fish move with it.', 3.6);
}

export function startNextDay(state) {
  const totals = dayTotals(state);
  if (totals.valueCoins >= state.dayQuotaCoins) {
    state.coins += 40;
  }
  state.day += 1;
  state.dayQuotaCoins = Math.round(state.dayQuotaCoins * 1.35);
  state.catchesToday = [];
  state.phase = 'dawn';
  state.castsLeftInPhase = 6;
  state.weather = state.random.pick(WEATHERS).id;
  state.mode = 'idle';
  state.ambientFish = spawnAmbientFish(state.random, state.spotIndex);
  say(state, 'Day ' + state.day + ' — ' + state.weather + ' skies. Quota ' + state.dayQuotaCoins + ' coins.', 4);
}

export function currentSpot(state) {
  return SPOTS[state.spotIndex];
}
