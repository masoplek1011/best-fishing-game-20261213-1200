// Logbook data: today's catches, the 18-species collection, day value.
import { SPECIES } from './species.js';
import { SPOTS } from './spots.js';
import { dayTotals } from './state.js';

export function logbookSummary(state) {
  const totals = dayTotals(state);
  const collected = Object.keys(state.collection).length;
  return {
    ...totals,
    collected,
    speciesTotal: SPECIES.length,
    quotaCoins: state.dayQuotaCoins,
    quotaMet: totals.valueCoins >= state.dayQuotaCoins,
  };
}

export function logbookRows(state) {
  return state.catchesToday.map((entry, index) => ({
    index: index + 1,
    name: entry.name,
    kg: entry.kg,
    coins: entry.coins,
    where: SPOTS[entry.spot].name + ' · ' + entry.phase,
    isRecord: entry.isRecord,
  }));
}

export function collectionRows(state) {
  return SPECIES.map((species) => ({
    species,
    bestKg: state.collection[species.id] || null,
    caught: Boolean(state.collection[species.id]),
  }));
}
