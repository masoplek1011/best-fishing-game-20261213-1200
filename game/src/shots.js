// Deterministic screenshot staging via ?shot=cover|cast|log|night&seed=N.
// Each shot arranges real game state (spot, phase, weather, catches, a live
// fight) and freezes the clock — the render is the game's own, unedited.
import { VIEW, spawnAmbientFish } from './state.js';
import { speciesById } from './species.js';

function seedCatches(state, entries) {
  state.catchesToday = entries.map((entry) => ({ ...entry }));
  for (const entry of entries) {
    if (!state.collection[entry.speciesId] || entry.kg > state.collection[entry.speciesId]) {
      state.collection[entry.speciesId] = entry.kg;
    }
  }
  state.totalCatches = entries.length;
}

export function applyShot(state, shotName) {
  if (!shotName) return false;
  state.shotFrozen = true;
  state.time = 14.25;
  state.messageTimer = 0;

  if (shotName === 'cover') {
    // Dusk fight: a Lantern Koi mid-leap on a bent rod, tension near the red.
    state.spotIndex = 3;
    state.phase = 'dusk';
    state.weather = 'clear';
    state.day = 2;
    state.coins = 186;
    state.baitId = 'fly';
    state.ownedBaits = ['worm', 'spinner', 'fly'];
    state.gear = { rod: 1, line: 1, reel: 1 };
    state.lureDepth = 0.4;
    seedCatches(state, [
      { speciesId: 'sunscale-trout', name: 'Sunscale Trout', kg: 1.24, coins: 29, phase: 'dawn', spot: 0, isRecord: true },
      { speciesId: 'reed-perch', name: 'Reed Perch', kg: 0.71, coins: 8, phase: 'day', spot: 1, isRecord: false },
      { speciesId: 'ember-snapper', name: 'Ember Snapper', kg: 2.31, coins: 51, phase: 'dusk', spot: 3, isRecord: true },
      { speciesId: 'moon-mullet', name: 'Moon Mullet', kg: 1.58, coins: 30, phase: 'dusk', spot: 3, isRecord: false },
    ]);
    const koi = speciesById('lantern-koi');
    state.mode = 'fight';
    state.fight = {
      species: koi, weightKg: 2.42, distanceM: 9.4, stamina: 0.46,
      tension: 0.72, fishX: 856, fishDepth: 0.4, fishDir: -1,
      surgeTimer: 9, surging: 0.85, jumping: 1, jumpPhase: 0.46,
      redTimer: 0, slackTimer: 0, reeling: true, clickTimer: 9, splashTimer: 9,
    };
    state.ambientFish = spawnAmbientFish(state.random, 3);
    for (let i = 0; i < 26; i++) {
      state.particles.push({
        x: 856 + state.random.range(-80, 80), y: VIEW.waterY - state.random.range(0, 90),
        vx: 0, vy: 0, life: 9, size: state.random.range(2.5, 5.5),
      });
    }
    state.ripples.push({ x: 856, y: VIEW.waterY + 6, r: 48, alpha: 0.9 });
    state.ripples.push({ x: 856, y: VIEW.waterY + 10, r: 84, alpha: 0.55 });
    return true;
  }

  if (shotName === 'cast') {
    // Dawn at Reed Bend, rain rings, silhouettes at three depths, bobber down.
    state.spotIndex = 1;
    state.phase = 'dawn';
    state.weather = 'rain';
    state.coins = 74;
    state.baitId = 'spinner';
    state.ownedBaits = ['worm', 'spinner'];
    state.lureDepth = 0.55;
    seedCatches(state, [
      { speciesId: 'dawn-minnow', name: 'Dawn Minnow', kg: 0.22, coins: 4, phase: 'dawn', spot: 1, isRecord: false },
      { speciesId: 'copper-bream', name: 'Copper Bream', kg: 1.31, coins: 16, phase: 'dawn', spot: 1, isRecord: true },
    ]);
    state.mode = 'waiting';
    state.bobber = { x: 860, y: VIEW.waterY, dip: 0.45 };
    state.wait = { timer: 1.4, nibbleAt: 99, biteAt: 99, nibbles: 1, hookedSpecies: speciesById('bramble-bass'), biteWindow: 0.85 };
    state.message = '…a nibble. Not yet. A real bite sinks the bobber.';
    state.messageTimer = 99;
    state.ambientFish = [
      { x: 560, depth: 0.16, size: 44, dir: 1, speed: 0, speciesSeed: 9, wobble: 1 },
      { x: 820, depth: 0.42, size: 66, dir: -1, speed: 0, speciesSeed: 14, wobble: 2 },
      { x: 1040, depth: 0.68, size: 58, dir: 1, speed: 0, speciesSeed: 5, wobble: 3 },
      { x: 660, depth: 0.88, size: 80, dir: -1, speed: 0, speciesSeed: 10, wobble: 4 },
      { x: 1140, depth: 0.3, size: 38, dir: -1, speed: 0, speciesSeed: 4, wobble: 5 },
    ];
    state.ripples.push({ x: 860, y: VIEW.waterY + 4, r: 20, alpha: 0.8 });
    return true;
  }

  if (shotName === 'log') {
    // Day at Dawn Dock with the logbook open over living water.
    state.spotIndex = 0;
    state.phase = 'day';
    state.weather = 'clear';
    state.day = 3;
    state.coins = 312;
    state.baitId = 'glow';
    state.ownedBaits = ['worm', 'spinner', 'glow', 'fly'];
    state.gear = { rod: 1, line: 2, reel: 1 };
    state.dayQuotaCoins = 218;
    seedCatches(state, [
      { speciesId: 'golden-ayumori', name: 'Golden Ayumori', kg: 0.84, coins: 112, phase: 'dawn', spot: 0, isRecord: true },
      { speciesId: 'sunscale-trout', name: 'Sunscale Trout', kg: 1.52, coins: 34, phase: 'dawn', spot: 0, isRecord: true },
      { speciesId: 'spinner-jack', name: 'Spinner Jack', kg: 1.87, coins: 24, phase: 'day', spot: 0, isRecord: false },
      { speciesId: 'copper-bream', name: 'Copper Bream', kg: 1.44, coins: 17, phase: 'day', spot: 0, isRecord: false },
      { speciesId: 'ember-snapper', name: 'Ember Snapper', kg: 2.05, coins: 46, phase: 'day', spot: 2, isRecord: false },
      { speciesId: 'reed-perch', name: 'Reed Perch', kg: 0.83, coins: 9, phase: 'day', spot: 1, isRecord: false },
    ]);
    state.collection['lantern-koi'] = 2.42;
    state.collection['fog-pike'] = 3.61;
    state.collection['moon-mullet'] = 1.58;
    state.collection['dawn-minnow'] = 0.22;
    state.mode = 'idle';
    state.panel = 'logshop';
    state.ambientFish = spawnAmbientFish(state.random, 0);
    return true;
  }

  if (shotName === 'night') {
    // Foggy night at Lantern Pier: a Deep Lanternfish just landed on deck.
    state.spotIndex = 3;
    state.phase = 'night';
    state.weather = 'fog';
    state.day = 2;
    state.coins = 264;
    state.baitId = 'glow';
    state.ownedBaits = ['worm', 'glow'];
    state.gear = { rod: 1, line: 1, reel: 0 };
    state.lureDepth = 0.85;
    seedCatches(state, [
      { speciesId: 'lantern-koi', name: 'Lantern Koi', kg: 2.42, coins: 62, phase: 'dusk', spot: 3, isRecord: true },
      { speciesId: 'glass-eel', name: 'Glass Eel', kg: 0.61, coins: 15, phase: 'night', spot: 3, isRecord: false },
      { speciesId: 'deep-lanternfish', name: 'Deep Lanternfish', kg: 1.08, coins: 40, phase: 'night', spot: 3, isRecord: true },
    ]);
    const lanternfish = speciesById('deep-lanternfish');
    state.mode = 'landed';
    state.landed = {
      speciesId: lanternfish.id, name: lanternfish.name, kg: 1.08, coins: 40,
      phase: 'night', spot: 3, isRecord: true, species: lanternfish, timer: 0.4,
    };
    state.ambientFish = spawnAmbientFish(state.random, 3);
    return true;
  }

  return false;
}

export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot');
}
