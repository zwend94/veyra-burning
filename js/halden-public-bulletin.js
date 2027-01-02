// Halden's public civic bulletin is a pure projection of the existing local
// liberation and territory ledgers. Never initialize or write save fields.
// Local post count is not a claim that the whole planet is free.
const POST_NAMES = ['Checkpoint', 'Comms relay', 'Barracks'];
const ARRANGEMENTS = { watch: 'Neighbourhood watch', market: 'Free market', cell: 'Kindling cell' };
const validCount = v => Number.isSafeInteger(v) && v >= 0;
const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
const page = (sub, tint, rows, foot) => ({ kind: 'halden-bulletin', title: 'Halden civic bulletin', sub, tint, rows, foot });

export function haldenBulletin(flags, joined = false) {
  const f = record(flags) ? flags : {};
  // This is the same three-bit interpretation used by liberation.js and commerce.js.
  const mask = (f.posts?.halden | 0) & 7;
  const cleared = POST_NAMES.filter((_, i) => mask & (1 << i)).length;
  // Prior to joining, the ordinary public notice gives no operational leads.
  if (!joined && !cleared) return page('Local notice', '#c9b6ff', [
    ['Administration', 'Dominion', ''],
    ['Trading and travel', 'See board notices', 'dim']
  ], 'Halden Terrace · public information');
  const turf = record(f.turf) ? f.turf : {};
  const lost = turf.lost?.halden;
  const retaken = validCount(lost) && lost < POST_NAMES.length && !(mask & (1 << lost)) && cleared > 0;
  if (!cleared) return page('Under occupation', '#c9b6ff', [
    ['Local authority', 'Dominion', 'bad'],
    ['Posts cleared', '0 of 3', 'dim', 0]
  ], 'Halden Terrace only');
  if (cleared < 3) return page(retaken ? 'District contested' : 'Resistance progress', '#ffd27a', [
    ['Posts cleared', `${cleared} of 3`, 'accent', cleared / 3],
    ...POST_NAMES.map((name, i) => [name, mask & (1 << i) ? 'Cleared' : retaken && i === lost ? 'Retaken' : 'Dominion held', mask & (1 << i) ? 'good' : 'bad'])
  ], 'Halden Terrace only');
  const arr = turf.arr?.halden;
  const arranged = typeof arr === 'string' && Object.hasOwn(ARRANGEMENTS, arr);
  const warning = !f.won && turf.threat?.town === 'halden' && validCount(turf.threat?.at);
  const held = turf.held?.halden;
  return page(warning ? 'Defence warning' : arranged ? 'Local rebuilding' : 'District liberated', '#ffd27a', [
    ['Posts cleared', '3 of 3', 'good', 1],
    ['Local arrangement', arranged ? ARRANGEMENTS[arr] : 'Not yet chosen', arranged ? 'good' : 'dim'],
    ...(warning ? [['Dominion advance', 'Reported', 'bad']] : []),
    ...(validCount(held) && held > 0 ? [['Defences held', String(held), 'good']] : [])
  ], 'Halden Terrace only');
}
