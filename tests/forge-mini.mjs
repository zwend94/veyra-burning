// Node check for Forge Mini (no browser, no model): commands, schema, the
// game's builder, scoped tools, the skill loop and export.
// The "model" here is a scripted test double so the loop can be checked offline.
// It is never a stand-in for the real local-model demonstration.
// node tests/forge-mini.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { openForge } from '../forge-mini/node-host.mjs';
const { createModelAdapter } = await import('../forge-mini/js/adapter.js');
const { validateDefinition, toLook, fromLook } = await import('../forge-mini/js/schema.js');
const { LOOKS } = await import('../js/people.js');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };

const f = await openForge();
const help = (await f.run('/help')).text;
for (const c of ['help', 'asset search', 'character create', 'character wardrobe', 'validate', 'preview', 'export']) ok(help.includes('/' + c), `/help lists /${c}`);
ok(f.registry.complete('/ch').length === 2, 'typing /ch suggests the two character commands');
let threw = ''; try { f.registry.parse('/character create x --count two'); } catch (e) { threw = e.message; } ok(/whole number/.test(threw), 'typed flags reject a count that is not a number');

const core = await openForge({ skill: false });
ok(!(await core.run('/help')).text.includes('/character create'), 'without the skill, character commands are absent');
ok(core.toolsFor(['core']).every(t => !['character_create', 'character_wardrobe', 'character_from_look', 'character_generate'].includes(t.name)), 'core scope lists no tools that make or change characters');
threw = ''; try { await core.callTool('character_create', { definition: {} }, ['core']); } catch (e) { threw = e.message; } ok(/outside this scope/.test(threw), 'a tool outside the scope is refused');

ok((await f.run('/asset search goggles')).hits.length > 0, '/asset search finds existing goggles');
const items = f.catalog.itemMap, head = f.catalog.bySlot.head[0], coat = f.catalog.bySlot.coat[0];
// Every cast look in the game round-trips through the definition and still builds.
let built = 0; for (const [id, l] of Object.entries(LOOKS)) if (!l.hero) { const d = fromLook('cast-' + id.replace(/[^a-z0-9]+/g, '-'), l, { name: 'Test ' + id }); if (validateDefinition(d, { items }).ok) built++; }
ok(built === Object.values(LOOKS).filter(l => !l.hero).length, `all ${built} cast looks convert to valid definitions`);
ok(f.limit > 2000, `triangle ceiling comes from the cast (${f.limit})`);

const def = { id: 'test-vell-aramo', name: 'Vell Aramo', role: 'cargo weigher', faction: 'none', look: { species: 'finned', skin: '#6f98a0', hair: '#222222', hairStyle: 2, coat: '#3a5a7a', coat2: '#d9a441', trousers: '#333340', hat: 'cap', hatColor: '#8a4a32', accent: 'scarf', accentColor: '#c4562a', height: 1.7, build: 0.95, pouches: true },
  wardrobe: { head, visor: 'none', neck: 'none', coat, hands: 'none', legs: 'none', boots: 'none', back: 'none' }, lines: ['Weight first, questions after.'] };
let r = await f.callTool('character_create', { definition: def });
ok(r.ok && r.metrics.equipment === 2, 'a valid definition builds with the game code and fits two items');
ok(toLook(def).fin === undefined && toLook(def).scarf === 0xc4562a, 'accent colour becomes the game garment field');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-two', name: 'Corran Vell' } });
ok(!r.ok && r.errors.some(e => e.path === 'name'), 'franchise names are refused');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-three', name: 'Other Name' } });
ok(!r.ok && r.stage === 'set', 'a second person who reads as the same figure is refused');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-four', name: 'Fourth', wardrobe: { ...def.wardrobe, head: coat } } });
ok(!r.ok && /worn on coat/.test(r.errors[0].msg), 'an item in the wrong slot is refused');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-named', name: 'Test Named', look: { ...def.look, species: 'horned', skin: 'deep', hair: 'silver', coat: 'oxblood', coat2: 'bone', trousers: 'charcoal', hatColor: 'rust', accentColor: 'teal' } } });
ok(r.ok && toLook(f.characters.get('test-named').def).skin === 0x7d5648 && toLook(f.characters.get('test-named').def).coat === 0x6b1f24, 'named colours resolve to the cast palette');
r = await f.run('/character wardrobe test-vell-aramo head=none'); ok(f.characters.get('test-vell-aramo').def.wardrobe.head === 'none', '/character wardrobe clears a slot');

// Skill loop with a scripted test double speaking Ollama's /api/chat.
const people = [0, 1, 2].map(i => ({ name: 'Test Person ' + 'ABC'[i], role: 'porter', concept: 'a porter', species: ['human', 'horned', 'crested'][i], hat: 'cap', accent: 'scarf', coat: 'teal' }));
let n = 0; const replies = [{ people }, ...people.map((p, i) => ({ ...def, id: 'test-person-' + 'abc'[i], name: p.name, look: { ...def.look, species: ['human', 'horned', 'crested'][i], coat: ['#aa2222', '#22aa22', '#2222aa'][i] } }))];
replies.splice(2, 0, { ...replies[2], lines: [] }); // person B first fails validation, then is repaired
const fakeFetch = async (url, o) => { const body = JSON.parse(o.body); ok(url.endsWith('/api/chat') && body.format && body.options.num_ctx === 4096, 'adapter sends a schema and context size to /api/chat') || 0; return { ok: true, json: async () => ({ message: { content: JSON.stringify(replies[n++]) }, prompt_eval_count: 900, eval_count: 200 }) }; };
const model = createModelAdapter({ fetchImpl: fakeFetch });
r = await f.run('/character create three porters --count 3', { model });
const m = r.report.metrics;
ok(m.valid === 3 && m.repairs === 1 && m.validationFailures === 1 && m.calls === 5, 'skill loop makes 3, repairs one failure, counts every call');
ok(m.promptTokens === 4500 && m.contextShare === +(1100 / 4096).toFixed(3), 'token use and context share are measured');
const e = await f.run('/export test');
ok(e.result.ok && e.result.package.module.records.filter(r => r.kind === 'npc').length === f.characters.size && Object.values(e.result.package.engine).every(c => c.metrics.triangles > 0), 'export writes a shared content module with every valid character');
const { validateContent } = await import('../js/content-contracts.js');
ok(validateContent([...f.catalog.content, e.result.package.module]).ok, 'the exported module validates with the shared base content');
r = await f.callTool('character_create', { definition: { ...def, id: 'test-five', name: 'Test Five', faction: 'nobody', look: { ...def.look, species: 'automaton' } } });
ok(!r.ok && r.errors.some(x => x.path === 'faction'), 'a faction the shared content lacks is refused');
// Tools for other agents: discovery, a skill's own tools, and a package round trip.
ok(['list_skills', 'list_commands', 'character_list', 'character_get', 'import_package'].every(n => f.toolsFor(['core']).some(t => t.name === n)), 'core scope lists the discovery and session tools');
ok(f.toolsFor(['core', 'character-designer']).some(t => t.name === 'character_generate') && !f.toolsFor(['core']).some(t => t.name === 'character_generate'), 'skill tools appear only in the skill scope');
r = await f.callTool('character_from_look', { look: 'mara', name: 'Dessa Korm' }, ['core', 'character-designer']); ok(r.ok, 'character_from_look copies a cast look');
const again = await openForge(), imp = await again.callTool('import_package', { package: e.result.package });
ok(imp.ok && imp.results.length === Object.keys(e.result.package.worn).length, 'an exported package imports back and passes');
const ex = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../forge-mini/examples/squadron-ten.package.json', import.meta.url), 'utf8'));
ok((await again.callTool('import_package', { package: ex })).results.filter(x => x.ok).length === 10, 'the ten generated squadron characters still pass');
process.exit(bad ? 1 : 0);
