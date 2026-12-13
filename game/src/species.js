// The 18 original species of Lantern Tide.
// body: length/height ratio + tail/fin shapes drawn by render-fish.js.
// pattern: stripes | spots | gradient | bands | plain.
// depth: favourite lure depth 0 (surface) .. 1 (bottom).
// hours: active phases among dawn/day/dusk/night. bait: favourite bait id.
// fight: runner | jumper | diver | steady — how it behaves on the line.
// spots: which of the four spots it haunts.
export const SPECIES = [
  { id: 'dawn-minnow', name: 'Dawn Minnow', kg: [0.05, 0.3], coins: 3, depth: 0.15, hours: ['dawn', 'day'], bait: 'worm', fight: 'steady', spots: [0, 1], body: { len: 0.9, tall: 0.32, tail: 'fork', fin: 'small' }, colors: ['#cfe8d8', '#5f9e7a', '#2e5d46'], pattern: 'gradient' },
  { id: 'reed-perch', name: 'Reed Perch', kg: [0.2, 0.9], coins: 7, depth: 0.35, hours: ['day', 'dusk'], bait: 'worm', fight: 'steady', spots: [1, 0], body: { len: 1.0, tall: 0.55, tail: 'round', fin: 'spiny' }, colors: ['#f2d492', '#c98f3d', '#7a4d1c'], pattern: 'bands' },
  { id: 'glass-eel', name: 'Glass Eel', kg: [0.15, 0.7], coins: 11, depth: 0.8, hours: ['night', 'dusk'], bait: 'glow', fight: 'diver', spots: [2, 3], body: { len: 1.9, tall: 0.16, tail: 'point', fin: 'ribbon' }, colors: ['#d9f4ff', '#7fc4de', '#2b6d8c'], pattern: 'gradient' },
  { id: 'copper-bream', name: 'Copper Bream', kg: [0.4, 1.6], coins: 13, depth: 0.5, hours: ['day', 'dawn'], bait: 'worm', fight: 'steady', spots: [0, 1, 2], body: { len: 0.95, tall: 0.72, tail: 'fork', fin: 'round' }, colors: ['#f6c79b', '#c46a35', '#6e3418'], pattern: 'spots' },
  { id: 'spinner-jack', name: 'Spinner Jack', kg: [0.5, 2.2], coins: 18, depth: 0.3, hours: ['day'], bait: 'spinner', fight: 'runner', spots: [0, 2], body: { len: 1.35, tall: 0.42, tail: 'fork', fin: 'sickle' }, colors: ['#e8f2f7', '#8fb6c9', '#31566b'], pattern: 'stripes' },
  { id: 'moss-catfish', name: 'Moss Catfish', kg: [0.8, 3.4], coins: 22, depth: 0.95, hours: ['night', 'dusk'], bait: 'worm', fight: 'diver', spots: [1, 2], body: { len: 1.5, tall: 0.38, tail: 'round', fin: 'small' }, colors: ['#b9c49a', '#5d7042', '#2c3a20'], pattern: 'spots', whiskers: true },
  { id: 'lantern-koi', name: 'Lantern Koi', kg: [0.6, 2.6], coins: 34, depth: 0.4, hours: ['dusk', 'night'], bait: 'fly', fight: 'jumper', spots: [3, 1], body: { len: 1.25, tall: 0.5, tail: 'veil', fin: 'round' }, colors: ['#fff3d6', '#f08a3c', '#a63d1e'], pattern: 'spots' },
  { id: 'fog-pike', name: 'Fog Pike', kg: [1.0, 4.5], coins: 38, depth: 0.45, hours: ['dawn', 'dusk'], bait: 'spinner', fight: 'runner', spots: [1, 2], body: { len: 1.9, tall: 0.3, tail: 'fork', fin: 'sickle' }, colors: ['#dfe8dd', '#7d9b84', '#33513c'], pattern: 'spots', snout: true },
  { id: 'deep-lanternfish', name: 'Deep Lanternfish', kg: [0.3, 1.2], coins: 30, depth: 0.9, hours: ['night'], bait: 'glow', fight: 'diver', spots: [2, 3], body: { len: 0.95, tall: 0.6, tail: 'round', fin: 'small' }, colors: ['#a8c8ff', '#3d5a99', '#16264d'], pattern: 'spots', glowDots: true },
  { id: 'sunscale-trout', name: 'Sunscale Trout', kg: [0.4, 1.8], coins: 26, depth: 0.25, hours: ['dawn', 'day'], bait: 'fly', fight: 'jumper', spots: [0, 1], body: { len: 1.4, tall: 0.4, tail: 'fork', fin: 'small' }, colors: ['#ffe9b8', '#e0a458', '#8c5a24'], pattern: 'spots' },
  { id: 'channel-sturgeon', name: 'Channel Sturgeon', kg: [2.5, 9.0], coins: 72, depth: 0.92, hours: ['day', 'night'], bait: 'worm', fight: 'diver', spots: [2], body: { len: 1.8, tall: 0.34, tail: 'shark', fin: 'small' }, colors: ['#cfd6cf', '#77827a', '#39423c'], pattern: 'bands', snout: true },
  { id: 'velvet-ray', name: 'Velvet Ray', kg: [1.5, 6.0], coins: 58, depth: 0.85, hours: ['dusk', 'night'], bait: 'glow', fight: 'steady', spots: [2, 3], body: { len: 1.15, tall: 0.95, tail: 'whip', fin: 'wing' }, colors: ['#cbb7e8', '#6d539e', '#33204f'], pattern: 'spots' },
  { id: 'ember-snapper', name: 'Ember Snapper', kg: [0.7, 3.0], coins: 40, depth: 0.55, hours: ['day', 'dusk'], bait: 'spinner', fight: 'runner', spots: [0, 2, 3], body: { len: 1.2, tall: 0.58, tail: 'fork', fin: 'spiny' }, colors: ['#ffd2b0', '#e05a35', '#7c2413'], pattern: 'stripes' },
  { id: 'moon-mullet', name: 'Moon Mullet', kg: [0.5, 2.0], coins: 24, depth: 0.2, hours: ['night', 'dawn'], bait: 'fly', fight: 'jumper', spots: [3, 0], body: { len: 1.3, tall: 0.44, tail: 'fork', fin: 'small' }, colors: ['#f4f6ff', '#a9b6d9', '#4a5a86'], pattern: 'stripes' },
  { id: 'bramble-bass', name: 'Bramble Bass', kg: [0.9, 3.8], coins: 46, depth: 0.6, hours: ['dawn', 'dusk'], bait: 'spinner', fight: 'jumper', spots: [1, 0], body: { len: 1.3, tall: 0.52, tail: 'round', fin: 'spiny' }, colors: ['#d8e6b8', '#6f8f3f', '#33491c'], pattern: 'bands' },
  { id: 'tide-serpent', name: 'Tide Serpent', kg: [3.0, 11.0], coins: 110, depth: 0.7, hours: ['night', 'dusk'], bait: 'glow', fight: 'runner', spots: [2, 3], body: { len: 2.3, tall: 0.22, tail: 'point', fin: 'ribbon' }, colors: ['#b8f0e2', '#2e8f7a', '#0f463c'], pattern: 'bands' },
  { id: 'golden-ayumori', name: 'Golden Ayumori', kg: [0.25, 1.0], coins: 85, depth: 0.3, hours: ['dawn'], bait: 'fly', fight: 'jumper', spots: [0, 3], body: { len: 1.15, tall: 0.46, tail: 'veil', fin: 'round' }, colors: ['#fff6c9', '#f2c53d', '#9a7414'], pattern: 'gradient' },
  { id: 'old-lantern-leviathan', name: 'Old Lantern Leviathan', kg: [6.0, 18.0], coins: 240, depth: 0.65, hours: ['night'], bait: 'glow', fight: 'diver', spots: [3, 2], body: { len: 1.7, tall: 0.55, tail: 'veil', fin: 'wing' }, colors: ['#ffe3ae', '#b06a2e', '#4d2a10'], pattern: 'spots', glowDots: true, whiskers: true },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// How much a species wants this cast: spot, phase, weather, depth, bait.
export function speciesAppetite(species, spotIndex, phase, weather, lureDepth, baitId) {
  let score = 0.12;
  if (species.spots.includes(spotIndex)) score += 0.55;
  if (species.hours.includes(phase)) score += 0.5;
  if (species.bait === baitId) score += 0.45;
  score += Math.max(0, 0.45 - Math.abs(species.depth - lureDepth));
  if (weather === 'rain' && species.depth < 0.4) score += 0.18; // surface feeders rise in rain
  if (weather === 'fog' && species.hours.includes('dawn')) score += 0.15;
  if (weather === 'overcast' && species.depth > 0.6) score += 0.12;
  if (weather === 'clear' && phase === 'day' && species.depth < 0.35) score += 0.1;
  return score;
}

export function rollWeightKg(species, random) {
  const t = Math.pow(random.next(), 1.6); // big ones are rare
  return species.kg[0] + t * (species.kg[1] - species.kg[0]);
}

export function catchValueCoins(species, weightKg) {
  const sizeRatio = weightKg / species.kg[1];
  return Math.max(1, Math.round(species.coins * (0.45 + sizeRatio)));
}
