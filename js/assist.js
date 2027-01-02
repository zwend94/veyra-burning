// Who turns up when you are in a fight (docs/design/gameplay-depth). Rules and words only (tests/assist.mjs).
// A friend who knows the place gives one small edge; with no friends every fight plays as it did before.
// Worlds add their own helpers with registerHelper. Nothing is saved.
import * as Rel from './relations.js';

const helpers = [];
// kind: 'defence' (a district fight) | 'sky' (a battle in orbit). places: null for anywhere on that world
export function registerHelper(h) {
  if (h && h.person && h.kind && h.effect && h.line && !helpers.some(q => q.person === h.person && q.kind === h.kind)) helpers.push(h);
}

// at most one helper: the closest friend who qualifies
export function helperFor(kind, { world = 'veyra', place = null } = {}, flags) {
  const found = helpers.filter(h => h.kind === kind && h.world === world && (!h.places || h.places.includes(place)))
    .map(h => [h, Rel.value(h.person, flags)]).filter(([, v]) => v >= 30).sort((a, b) => b[1] - a[1]);
  return found[0]?.[0] || null;
}

// one ordinary trooper fewer; officers and specialists always stay, and a wave never goes below two
export function thin(looks) {
  const i = looks.findLastIndex(l => l === 'trooper' || l === 'baton');
  return i < 0 || looks.length <= 2 ? looks : looks.filter((_, j) => j !== i);
}

const H = (person, kind, effect, name, line, places = null) => ({ person, kind, effect, name, line, places, world: 'veyra' });
registerHelper(H('sprat', 'defence', 'thin', 'Sprat', 'Told one of them the fight was two streets over. He believed me. You are welcome.', ['halden', 'keelside', 'sump', 'glass', 'canopy']));
registerHelper(H('tamsin', 'defence', 'thin', 'Tamsin', 'I had a pair watching that road. They have stopped one of them for you.'));
registerHelper(H('moth', 'defence', 'thin', 'Moth', 'One of their number owed me a favour. He has been taken suddenly ill.', ['sump', 'glass', 'anchorage', 'foundry', 'pier']));
registerHelper(H('deke', 'sky', 'repair', 'Deke', 'Hold still. No, keep flying, hold still while flying. Patched you from here. Go.'));
