import { G } from './core.js';
import { merchants } from './merchants.js';
import { discovered } from './commerce.js';
import { merchantSpot } from './storefronts.js';
import { FACTION } from './factions.js';
import { IDS as crew, read as readCrew } from './companions.js';
import { resolveNpcLocations, nearbyNpcs } from './npc-map.js';

const representatives = Object.fromEntries(Object.values(FACTION).map(f => [f.rep, f.short + ' representative']));

export function currentNpcLocations(identity) {
  const shopkeepers = [];
  for (const m of merchants()) {
    if (m.zone !== G.zone || !discovered(m.id)) continue;
    const person = G.npcs[m.who];
    if (person && (person.zone !== m.zone || person.hidden)) continue;
    const name = (person && (person.name !== person.id ? person.name : identity(person.id)?.name || person.name)) || m.keeper;
    if (!name) continue;
    const pos = person?.pos || merchantSpot(m, { exact: true });
    if (pos) shopkeepers.push({ id: person?.id || m.id, name, pos,
      role: m.services.length ? 'Merchant and service provider' : 'Merchant', location: m.name });
  }
  return resolveNpcLocations({ zone: G.zone, named: G.npcs, handles: G.handles, places: G.places,
    shopkeepers, identity, crew, representatives, activeCompanion: readCrew().who });
}

// Sample on the existing radar tick, with a short cache for discovery and
// handle enumeration. Position references are live between samples.
let cache;
export function localNpcRadar(player, range, identity) {
  if (!cache || cache.zone !== G.zone || cache.flags !== G.flags ||
      cache.handleCount !== G.handles.length || G.time >= cache.next || G.time < cache.next - .25) {
    cache = { zone: G.zone, flags: G.flags, handleCount: G.handles.length, next: G.time + .25,
      contacts: currentNpcLocations(identity) };
  }
  return nearbyNpcs(cache.contacts, player, range);
}
