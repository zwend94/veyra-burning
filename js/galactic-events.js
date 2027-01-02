import { indexManifests, isGalacticId, isRecord } from './galactic-expansions.js';

export const GALACTIC_EVENT_KEY = 'galacticEvents';
const kinds = new Set(['commerce', 'passage', 'institution', 'culture', 'science', 'supply', 'activity', 'appearance', 'quest']);
const safeTime = n => Number.isSafeInteger(n) && n >= 0;

// Advances from explicit simulated time. The caller applies returned events to
// shared systems and commits the new flags in one transaction.
export function createGalacticEvents(records, expansions, geography, totalBudget) {
  if (!safeTime(totalBudget) || totalBudget === 0) throw new Error('Invalid galactic event budget');
  const index = indexManifests(records, 'galactic event');
  const byRegion = new Map();
  for (const event of index.values()) {
    if (!expansions.registered(event.pack) || !isGalacticId(event.region) ||
        !safeTime(event.at) || !kinds.has(event.kind)) throw new Error(`Invalid galactic event: ${event.id}`);
    if (!byRegion.has(event.region)) byRegion.set(event.region, []);
    byRegion.get(event.region).push(event);
  }
  const order = (a, b) => a.at - b.at || (a.id < b.id ? -1 : Number(a.id > b.id));
  for (const entries of byRegion.values()) entries.sort(order);

  return function advance(flags, regionIds, minute) {
    if (!safeTime(minute)) throw new Error('Invalid galactic event clock');
    const state = flags?.[GALACTIC_EVENT_KEY];
    if (state != null && (state.version !== 1 || !isRecord(state.applied))) return null;
    const applied = state?.applied ?? {};
    const active = [...new Set(regionIds)].filter(id => geography.get(id)?.kind === 'region');
    const due = [];
    for (const id of active) {
      for (const event of byRegion.get(id) ?? []) {
        if (event.at > minute) break;
        if (applied[event.id] !== true && expansions.accessible(event.pack)) due.push(event);
      }
    }
    const selected = [];
    const used = new Map();
    for (const event of due.sort(order)) {
      if (selected.length >= totalBudget) break;
      const count = used.get(event.pack) ?? 0;
      if (count >= expansions.registered(event.pack).budgets.eventsPerTick) continue;
      used.set(event.pack, count + 1);
      selected.push(event);
    }
    if (!selected.length) return { flags, events: selected };
    return {
      flags: { ...flags, [GALACTIC_EVENT_KEY]: {
        version: 1, applied: { ...applied, ...Object.fromEntries(selected.map(event => [event.id, true])) },
      } },
      events: selected,
    };
  };
}
