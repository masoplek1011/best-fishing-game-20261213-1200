// The tackle shop: 3 rods, 3 lines, 3 reels, 4 baits. Every upgrade changes
// a real number in cast.js / fight.js — nothing here is cosmetic.
export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, note: 'Honest bait. Perch, bream, catfish.' },
  { id: 'spinner', name: 'Brass Spinner', price: 45, note: 'Flash for pike, jack and snapper.' },
  { id: 'glow', name: 'Glow Lure', price: 80, note: 'Shines for deep and night hunters.' },
  { id: 'fly', name: 'Dusk Fly', price: 60, note: 'Feather-light. Trout, koi, mullet.' },
];

export const GEAR = {
  rod: [
    { name: 'Bamboo Rod', price: 0, castPower: 1.0, accuracy: 0.72, note: 'Cast 1.0x, wobbly aim' },
    { name: 'Willow Rod', price: 90, castPower: 1.18, accuracy: 0.86, note: 'Cast 1.18x, steadier aim' },
    { name: 'Carbon Lantern Rod', price: 240, castPower: 1.38, accuracy: 0.96, note: 'Cast 1.38x, pinpoint aim' },
  ],
  line: [
    { name: 'Hemp Line', price: 0, safeTension: 0.62, note: 'Safe tension to 62%' },
    { name: 'Braided Line', price: 70, safeTension: 0.76, note: 'Safe tension to 76%' },
    { name: 'Silksteel Line', price: 190, safeTension: 0.88, note: 'Safe tension to 88%' },
  ],
  reel: [
    { name: 'Wooden Reel', price: 0, reelSpeed: 1.0, note: 'Reel speed 1.0x' },
    { name: 'Brass Reel', price: 85, reelSpeed: 1.35, note: 'Reel speed 1.35x' },
    { name: 'Tide Reel', price: 220, reelSpeed: 1.75, note: 'Reel speed 1.75x' },
  ],
};

export function baitById(id) { return BAITS.find((b) => b.id === id) || BAITS[0]; }

export function gearStats(state) {
  return {
    rod: GEAR.rod[state.gear.rod],
    line: GEAR.line[state.gear.line],
    reel: GEAR.reel[state.gear.reel],
  };
}

// Rows the shop panel renders and clicks: one per purchasable tier.
export function shopRows(state) {
  const rows = [];
  for (const kind of ['rod', 'line', 'reel']) {
    GEAR[kind].forEach((item, tier) => {
      rows.push({
        kind, tier, name: item.name, price: item.price, note: item.note,
        owned: state.gear[kind] >= tier,
        equipped: state.gear[kind] === tier,
        affordable: state.coins >= item.price,
      });
    });
  }
  for (const bait of BAITS) {
    rows.push({
      kind: 'bait', baitId: bait.id, name: bait.name, price: bait.price, note: bait.note,
      owned: state.ownedBaits.includes(bait.id),
      equipped: state.baitId === bait.id,
      affordable: state.coins >= bait.price,
    });
  }
  return rows;
}

export function buyShopRow(state, row) {
  if (row.owned) {
    if (row.kind === 'bait') state.baitId = row.baitId;
    else state.gear[row.kind] = row.tier;
    return 'equipped';
  }
  if (state.coins < row.price) return 'cannot-afford';
  state.coins -= row.price;
  if (row.kind === 'bait') {
    state.ownedBaits.push(row.baitId);
    state.baitId = row.baitId;
  } else {
    state.gear[row.kind] = row.tier;
  }
  return 'bought';
}
