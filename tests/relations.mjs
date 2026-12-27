// Relationship values, one-time events, stages, estrangement and repair, without a browser:
// node tests/relations.mjs (prints ok or FAIL lines, exits 1 on failure)
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const Rel = await import('../js/relations.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const reset = () => { G.flags = {}; };

reset();
check('everyone starts as an acquaintance', Rel.PEOPLE.every(p => Rel.value(p) === 0 && Rel.stage(p) === 'stranger'));
check('reading writes nothing to the save', !('rel' in G.flags));
check('the stages begin where the design says', [[9, 'stranger'], [10, 'ally'], [30, 'friend'], [55, 'confidant'], [-19, 'stranger'], [-20, 'estranged']].every(([v, s]) => Rel.stageOf(v) === s));

check('a change that crosses a stage names it', Rel.nudge('tamsin', 10, 'a') === 'ally' && Rel.value('tamsin') === 10);
check('the same event counts once', Rel.nudge('tamsin', 10, 'a') === null && Rel.value('tamsin') === 10 && Rel.seen('tamsin', 'a'));
check('a change within a stage says nothing', Rel.nudge('tamsin', 5, 'b') === null && Rel.value('tamsin') === 15);
Rel.nudge('tamsin', 20, 'c');
check('friendship is asked for by name', Rel.atLeast('tamsin', 'friend') && !Rel.atLeast('tamsin', 'confidant'));

reset(); Rel.nudge('tamsin', -25, 'a');
check('falling out is estrangement', Rel.stage('tamsin') === 'estranged');
check('it can be repaired', Rel.nudge('tamsin', 30, 'sorry') === 'stranger' && Rel.value('tamsin') === 5);

reset();
check('values stay within bounds', (Rel.nudge('moth', 500, 'a'), Rel.value('moth') === 100) && (Rel.nudge('moth', -500, 'b'), Rel.value('moth') === -100));
check('a stranger to the system is ignored', Rel.nudge('nobody', 10, 'a') === null && !G.flags.rel?.nobody);
check('a change with no event, or no number, is ignored', Rel.nudge('deke', 10) === null && Rel.nudge('deke', NaN, 'x') === null && Rel.value('deke') === 0);
G.flags = { rel: { tamsin: { v: 'lots' }, deke: null } };
check('a damaged record reads as nothing', Rel.value('tamsin') === 0 && Rel.value('deke') === 0 && Rel.stage('tamsin') === 'stranger');

reset();
check('unknown contacts and unearned known contacts are hidden', Rel.knownContacts().length === 0 && !('rel' in G.flags));
check('planet registration is additive and idempotent', Rel.registerContact('test-contact', 'Test Contact', 'Test World') && !Rel.registerContact('test-contact', 'Wrong', 'Wrong'));
Rel.nudge('test-contact', 15, 'first'); Rel.nudge('sprat', -5, 'first'); Rel.nudge('sprat', 5, 'repair');
const roster = Rel.knownContacts();
check('earned cross-world contact and repaired zero relationship retain their names and stages', roster.length === 2 && roster.some(c => c.id === 'test-contact' && c.world === 'Test World' && c.stage === 'ally' && c.value === 15) && roster.some(c => c.id === 'sprat' && c.value === 0 && c.stage === 'stranger'));
check('roster reads a supplied save without changing it', JSON.stringify(Rel.knownContacts(JSON.parse(JSON.stringify(G.flags)))) === JSON.stringify(roster));
G.flags.rel.unknown = {v:99,seen:{x:1}}; G.flags.rel.vane = {v:'bad',seen:[]};
check('unregistered or malformed history does not reveal names', Rel.knownContacts().length === 2);
console.log(bad ? `${bad} FAILED` : 'all ok');
if (bad) process.exitCode = 1;
