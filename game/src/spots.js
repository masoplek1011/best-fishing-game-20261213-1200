// Four spots, four day phases, four weathers. Each spot changes the water
// depth, the snag risk, the scenery and which species haunt it.
export const SPOTS = [
  {
    id: 'dawn-dock', name: 'Dawn Dock', depthM: 3.2, snagRisk: 0.04,
    blurb: 'Shallow planks, first light, easy casts.',
    scenery: 'dock', water: ['#2e7d9b', '#14425e'],
  },
  {
    id: 'reed-bend', name: 'Reed Bend', depthM: 4.6, snagRisk: 0.12,
    blurb: 'Reeds hide bass — and snag careless lines.',
    scenery: 'reeds', water: ['#2f8a7d', '#123f3d'],
  },
  {
    id: 'deep-channel', name: 'Deep Channel', depthM: 11.5, snagRisk: 0.08,
    blurb: 'Cold deep water. Sturgeon and worse below.',
    scenery: 'cliff', water: ['#1d5f8a', '#0a2c4a'],
  },
  {
    id: 'lantern-pier', name: 'Lantern Pier', depthM: 6.8, snagRisk: 0.06,
    blurb: 'Paper lanterns draw night fish to the glow.',
    scenery: 'lanterns', water: ['#27567e', '#0d2b47'],
  },
];

export const PHASES = [
  { id: 'dawn', name: 'Dawn', sky: ['#f7b267', '#f4845f', '#7a4a6e'], sun: 0.16, light: 0.75 },
  { id: 'day', name: 'Day', sky: ['#8fd0f2', '#cdeffb', '#eafaf2'], sun: 0.78, light: 1.0 },
  { id: 'dusk', name: 'Dusk', sky: ['#5b3a6e', '#c65d4e', '#f2a65a'], sun: 0.12, light: 0.62 },
  { id: 'night', name: 'Night', sky: ['#0a1428', '#12283f', '#1d3a52'], sun: -0.2, light: 0.34 },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear', note: 'Surface fish feed boldly.', biteRate: 1.0 },
  { id: 'overcast', name: 'Overcast', note: 'Deep fish rise a little.', biteRate: 1.12 },
  { id: 'rain', name: 'Rain', note: 'Rain rings wake the surface.', biteRate: 1.28 },
  { id: 'fog', name: 'Fog', note: 'Dawn hunters prowl unseen.', biteRate: 0.92 },
];

export function phaseById(id) { return PHASES.find((p) => p.id === id) || PHASES[1]; }
export function weatherById(id) { return WEATHERS.find((w) => w.id === id) || WEATHERS[0]; }

// A fishing day runs dawn -> day -> dusk -> night, then the day is scored.
export function nextPhaseId(id) {
  const order = ['dawn', 'day', 'dusk', 'night'];
  return order[(order.indexOf(id) + 1) % order.length];
}
