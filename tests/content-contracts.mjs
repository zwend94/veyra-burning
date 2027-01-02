// Content modules, owner configuration and character definitions (js/content-contracts.js, js/content-character.js).
// Also checks that content/base matches the live source and that every binding still points at something real.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { CONTENT_KINDS, DEFAULT_OWNER_CONFIG, PROGRESSION_MODE, isSourcePath, createContentRegistry, parseRef, validateContent, validateOwnerConfig } from '../js/content-contracts.js';
import { characterToLook, validateCharacter, LOOK_DEFAULTS } from '../js/content-character.js';
import { GEAR } from '../js/catalog.js';
import { gearInventoryAdditions } from '../tools/content/gear-inventory.mjs';

const root = new URL('..', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const base = readdirSync(new URL('content/base/', root)).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(read(`content/base/${f}`)));
// content/index.json lists every module file under content/, and every listed module validates with the others
{
  const index = JSON.parse(read('content/index.json'));
  const files = readdirSync(new URL('content/', root), { recursive: true }).filter(f => f.endsWith('.json') && f !== 'index.json').map(f => f.split('\\').join('/')).sort();
  assert.deepEqual([...index.modules].sort(), files, 'content/index.json lists exactly the module files');
  const all = index.modules.map(f => JSON.parse(read(`content/${f}`)));
  assert.deepEqual(validateContent(all).errors, [], 'all listed modules validate together');
}

// ---------------------------------------------------------------- the base game as modules
{
  const result = validateContent(base);
  assert.deepEqual(result.errors, [], 'base modules validate');
  const reg = createContentRegistry(base);
  for (const w of ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes']) assert.ok(reg.has(`planet:${w}`), `planet ${w}`);
  assert.equal(reg.children('campaign:act-one').length, 8, 'Act I has its eight chapters');
  assert.ok(reg.children('campaign:the-hush').length >= 2, 'the Hush calling has its chapters');
  for (const w of ['kharuun', 'chandra', 'habes']) assert.ok(reg.children(`planet:${w}`).some(r => reg.get(r).kind === 'district'), `${w} has named places`);
  assert.ok(reg.list('item').length > 50 && reg.list('weapon').length > 5, 'items and weapons listed');
  for (const m of reg.list('mission').filter(r => r.tags?.includes('side-quest'))) assert.ok(m.requires?.every(r => reg.has(r)), `${m.ref} giver`);
  assert.deepEqual(reg.children('campaign:act-one').map(r => reg.get(r).binding.key), [0, 1, 2, 3, 4, 5, 6, 7].map(i => `STORY[${i}]`));
  assert.equal(reg.list('faction').length, 4);
  assert.ok(reg.list('npc').length >= 30, 'named NPCs listed');
  for (const npc of reg.list('npc')) assert.deepEqual(validateCharacter(npc.data), [], `${npc.ref} is a valid character`);
  // open world by default: everything enabled and reachable with no progress at all
  for (const rec of [...reg.list('campaign'), ...reg.list('chapter')]) assert.deepEqual(reg.access(rec.ref), { ok: true, why: '' }, rec.ref);
}

// every binding names a real file and its key appears there; content/base is what the generator writes now
{
  const reg = createContentRegistry(base);
  for (const rec of reg.bindings()) {
    const text = read(rec.binding.source);
    if (rec.binding.key == null) continue;
    const token = rec.binding.key.match(/[\w-]+/g).at(-1).replace(/^\d+$/, '');
    if (token) assert.ok(text.includes(token), `${rec.ref}: ${rec.binding.key} not found in ${rec.binding.source}`);
  }
  execFileSync(process.execPath, [new URL('tools/content/inventory.mjs', root).pathname, '--check'], { stdio: 'pipe' });
}

// ---------------------------------------------------------------- module validation reports every problem
const mod = (records, patch = {}) => ({ format: 1, id: 'test-pack', version: '1.0.0', title: 'Test', records, ...patch });
const era = { kind: 'era', id: 'old-days', name: 'Old days', data: { start: 0, end: 100 } };
const camp = (id, extra = {}) => ({ kind: 'campaign', id, name: id, parent: 'era:old-days', data: { start: 10, end: 20 }, ...extra });
{
  const bad = validateContent([mod([
    era,
    { kind: 'chapter', id: 'orphan', name: 'Orphan' },                                  // needs a parent
    { kind: 'act', id: 'wrong-parent', name: 'Wrong', parent: 'era:old-days' },           // acts sit under campaigns
    camp('late', { data: { start: 90, end: 140 } }),                                        // outside its era
    camp('needs', { requires: ['campaign:nowhere'] }),                                      // missing dependency
    { kind: 'npc', id: 'nobody', name: 'Nobody', data: { identity: {}, body: { species: 'dragon' } } },
    { kind: 'npc', id: 'nobody', name: 'Twice', data: { identity: { name: 'Twice' } } },  // duplicate
    { kind: 'planet', id: 'Bad Id', name: 'Bad' },
    { kind: 'campaign', id: 'gated', name: 'Gated', parent: 'era:old-days', gate: { story: -1 } },
  ])]);
  assert.equal(bad.ok, false);
  const want = ['chapter:orphan: needs a parent', 'a act cannot sit under a era', 'years fall outside era:old-days', 'missing reference campaign:nowhere',
    'identity.name is required', 'body.species must be one of', 'duplicate ref', 'lower-case words', 'story needs a whole number'];
  for (const w of want) assert.ok(bad.errors.some(e => e.includes(w)), `reports: ${w}\n${bad.errors.join('\n')}`);
  // dependency cycles
  const loop = validateContent([mod([era, camp('a', { requires: ['campaign:b'] }), camp('b', { requires: ['campaign:a'] })])]);
  assert.ok(loop.errors.some(e => /Cyclic content dependency/.test(e)), loop.errors.join('\n'));
  // two modules may not both claim one ref
  const twice = validateContent([mod([era]), mod([era], { id: 'other-pack' })]);
  assert.ok(twice.errors.some(e => /duplicate ref/.test(e)));
  assert.throws(() => createContentRegistry([mod([{ kind: 'act', id: 'x', name: 'x' }])]), /Invalid content/);
}

// ---------------------------------------------------------------- records imported from the distributed recovery inventory
{
  const index = JSON.parse(read('content/index.json'));
  const all = validateContent(index.modules.map(f => JSON.parse(read(`content/${f}`)))).records;
  const recovered = [...all.values()].filter(r => r.module.startsWith('recovered-'));
  const inventoryPath = 'docs/data/liberation-recovery-distributed-2027-01-01.json';
  const inventory = JSON.parse(read(inventoryPath)), recoveredPaths = index.modules.filter(m => m.startsWith('recovered/'));
  const members = {
    npc: new Set([...inventory.missionNPCs, ...inventory.relationContacts].map(r => r.id)),
    mission: new Set(inventory.jobKinds.map(r => r.id)),
    merchant: new Set(inventory.nativeMerchants.map(r => r.id)),
  };
  assert.equal(recovered.length, 347, 'all prior recovery records remain represented');
  const isExportGear=r=>r.binding?.source==='js/catalog.js'&&r.binding.key==='GEAR'&&r.binding.evidence==='exported-member';
  const exportGear=[...all.values()].filter(isExportGear);
  const legacyGear=[...all.values()].filter(r=>r.binding?.source==='js/catalog.js'&&r.binding?.key?.startsWith('GEAR.'));
  assert.equal(legacyGear.length,41,'all original literal GEAR bindings retained');
  assert.equal(exportGear.length,GEAR.length-legacyGear.length,'exact current newly declared export membership (not a minimum)');
  const legacyIds=new Set(legacyGear.map(r=>r.binding.key.slice(5)));
  assert.deepEqual(exportGear.map(r=>r.sourceId).sort(),GEAR.filter(g=>!legacyIds.has(g.id)).map(g=>g.id).sort(),'new source IDs exactly cover real missing members');
  const raw=index.modules.flatMap(f=>JSON.parse(read('content/'+f)).records);
  const oldRows=raw.filter(r=>!isExportGear(r));
  assert.deepEqual(raw.filter(isExportGear),gearInventoryAdditions(oldRows),'actual pure generator exactly reproduces new records');
  assert.deepEqual(gearInventoryAdditions(raw),[],'no remaining exported GEAR metadata gaps');
  assert.equal(all.size,624+exportGear.length,'624 prior + exact source-export member count');
  assert.equal([...all.values()].filter(r=>!isExportGear(r)).length,624,'all pre-existing refs including hide and clearance represented');
  assert.equal([...all.values()].filter(r=>!isExportGear(r)&&r.ref!=='item:drainhound-hide'&&r.ref!=='mission:road-zenith-clearance').length,622,'all original base and recovery refs remain represented');
  const hide=all.get('item:drainhound-hide');
  assert.ok(hide,'the corpse-only item is registered');
  assert.deepEqual(hide.binding,{source:'js/catalog.js',key:'PARTS.drainhound_hide'});
  assert.deepEqual(hide.data,{category:'part',acquisition:'corpse loot'});
  const clearance=all.get('mission:road-zenith-clearance');
  assert.ok(clearance,'the actual optional Zenith clearance provider is registered');
  assert.equal(clearance.sourceId,'road_zenith_clearance');
  assert.equal(clearance.name,'A Clearance That Never Was');
  assert.deepEqual(clearance.binding,{source:'js/zenith-intelligence.js',key:'ZENITH_INTEL_KIND'});
  assert.deepEqual(clearance.requires,['npc:moth']);assert.equal(all.get('npc:moth').name,'Moth');
  assert.equal(clearance.gate,undefined,'declarative mission has no runtime progression gate');
  assert.deepEqual(clearance.data,{campaignRole:'liberation-act-two',optional:true});
  assert.ok(read(clearance.binding.source).includes("ZENITH_INTEL_KIND='road_zenith_clearance'"));
  for (const r of recovered) {
    assert.ok(r.binding, `${r.ref} has source-reference evidence`);
    assert.ok(members[r.kind].has(r.sourceId), `${r.ref} exact source id is a member of the canonical historical registry`);
    if (r.data?.sameAs) assert.ok(all.has(r.data.sameAs) && all.get(r.data.sameAs).module.startsWith('base-'), `${r.ref} sameAs resolves`);
    if (r.data?.generated) {
      assert.equal(r.binding.evidence, 'generated-inventory-member');
      assert.equal(r.data.kind, r.sourceId);
      assert.ok(r.sourceId.startsWith(r.binding.key), `${r.ref} is built from its bound prefix`);
    } else {
      assert.equal(r.binding.evidence, 'literal-reference', `${r.ref} must not claim declaration proof from a text match`);
      assert.equal(r.sourceId, r.binding.key);
    }
    if (r.data?.proposed) assert.equal(r.gate, undefined, `${r.ref}: a proposed placement gates nothing`);
  }
  // Two ids may be one person under different names in the code; a shared name must be linked, not renamed away
  const names = new Map();
  for (const r of all.values()) if (r.kind === 'npc') {
    const k = r.name.toLowerCase();
    if (names.has(k)) assert.ok(r.data?.sameAs === names.get(k) || all.get(names.get(k)).data?.sameAs === r.ref, `${r.ref} shares a name with ${names.get(k)} without sameAs`);
    else names.set(k, r.ref);
  }
  // Rows that could not be bound are recorded as explicit pending coverage, never as records
  let pending = 0;
  for (const f of recoveredPaths) {
    const module = JSON.parse(read(`content/${f}`));
    assert.equal(module.sourceBaseline, inventory.sourceBaseline);
    assert.equal(module.inventory, inventoryPath);
    for (const p of module.pending ?? []) {
      pending++;
      assert.ok(members[parseRef(p.ref).kind].has(p.sourceId), `${p.ref} remains exact pending identity`);
      assert.ok(parseRef(p.ref) && !all.has(p.ref), `${p.ref} is pending, not a record`);
      assert.ok(p.sourceId && p.name && p.reason, `${p.ref} says what is pending and why`);
    }
  }
  assert.equal(pending, 17, 'all unresolved template rows preserved');
  const funding = all.get('merchant:s-zenith-provisions');
  assert.equal(funding.binding.evidence, 'literal-reference', 'a funding lookup is not a merchant declaration');
  const before = recoveredPaths.map(f => read(`content/${f}`));
  const importer = new URL('tools/content/import-recovered.mjs', root).pathname;
  execFileSync(process.execPath, [importer, '--check'], { stdio: 'pipe' });
  assert.deepEqual(recoveredPaths.map(f => read(`content/${f}`)), before, '--check does not write any module');
  // A genuine generated prefix is not proof of a counterfeit concrete registry ID.
  const scratch = mkdtempSync(join(tmpdir(), 'recovered-contract-'));
  try {
    const forged = structuredClone(inventory), id = 'vc_never_registered_contract_probe';
    assert.ok(!members.mission.has(id));
    forged.jobKinds.push({ ...inventory.jobKinds.find(j => j.id.startsWith('vc_')), id });
    const input = join(scratch, 'inventory.json'); writeFileSync(input, JSON.stringify(forged));
    // Pending rows change the expected bytes; the non-writing check must reject
    // the drift and report the unknown ID as unbound, not accept its real prefix.
    assert.throws(() => execFileSync(process.execPath, [importer, '--check', input], { stdio: 'pipe' }), e => {
      assert.equal(e.status, 1);
      const report = JSON.parse(e.stdout.toString());
      assert.ok(report.skipped.unbound.includes('mission:job-vc-never-registered-contract-probe'));
      assert.equal(report.kept.mission, inventory.jobKinds.length);
      return true;
    });
    assert.deepEqual(recoveredPaths.map(f => read(`content/${f}`)), before, 'failed --check does not rewrite files');
  } finally { rmSync(scratch, { recursive: true, force: true }); }
}

// ---------------------------------------------------------------- binding paths stay inside the repository folders
{
  const bad = ['js/../../outside.json', '../js/missions.js', '/js/missions.js', '/etc/passwd', 'js/./missions.js', 'js//missions.js', 'js/missions.js/',
    'js\\missions.js', 'js/..\\..\\x', 'js/%2e%2e/x', 'js/%2E%2E%2Fx', 'js/mis\u0000sions.js', 'js/mis sions.js', 'tools/content/inventory.mjs',
    'docs/HANDOFF.md', 'jsx/missions.js', 'js', 'js/', `js/${'a'.repeat(170)}`, 42, null];
  for (const p of bad) assert.equal(isSourcePath(p), false, `rejects ${JSON.stringify(p)}`);
  for (const p of ['js/missions.js', 'js/habes-data.js', 'expansions/contracts.js', 'assets/manifest-characters.json']) assert.equal(isSourcePath(p), true, p);
  const one = source => validateContent([mod([{ kind: 'planet', id: 'x', name: 'X', binding: { source } }])]);
  assert.ok(one('js/../../outside.json').errors.some(e => /plain relative source path/.test(e)));
  assert.equal(one('js/missions.js').ok, true);
  for (const rec of validateContent(base).records.values()) if (rec.binding) assert.ok(isSourcePath(rec.binding.source), `${rec.ref} keeps a legitimate binding`);
}

// ---------------------------------------------------------------- owner control: eras, campaigns, order, gates
{
  const records = [
    era, { kind: 'era', id: 'new-days', name: 'New days', data: { start: 200, end: 300 } },
    camp('opening'), camp('sequel', { requires: ['campaign:opening'] }),
    { kind: 'act', id: 'one', name: 'One', parent: 'campaign:opening', order: 1 },
    { kind: 'act', id: 'two', name: 'Two', parent: 'campaign:opening', order: 2, gate: { complete: 'act:one' } },
    { kind: 'chapter', id: 'c1', name: 'C1', parent: 'act:one' }, { kind: 'chapter', id: 'c2', name: 'C2', parent: 'act:one' },
    { kind: 'campaign', id: 'drafty', name: 'Drafty', parent: 'era:new-days', status: 'disabled' },
    { kind: 'mission', id: 'patrol', name: 'Patrol', parent: 'campaign:opening', gate: { all: [{ story: 2 }, { faction: 'kindling', minRank: 1 }] } },
  ];
  const open = createContentRegistry([mod(records)]);
  assert.deepEqual(open.children('campaign:opening'), ['act:one', 'act:two', 'mission:patrol'], 'authored order, then declaration order');
  assert.equal(open.access('act:two').ok, true, 'gates are inert while the game is open');
  assert.equal(open.access('act:two', { mode: 'open-world', complete: () => false }).ok, true, 'Open World ignores gates');
  assert.equal(open.access('act:two', { mode: 'developer-override', complete: () => false }).ok, true, 'Developer Override leaves gates to access.js');
  assert.equal(open.enabled('campaign:drafty'), false, 'authors disable with status');
  assert.deepEqual(open.dependents('campaign:opening'), ['campaign:sequel']);

  const owner = { ...DEFAULT_OWNER_CONFIG, eras: { 'new-days': 'locked' }, campaigns: { opening: 'disabled' }, order: { 'act:one': ['chapter:c2', 'chapter:c1'] } };
  const shut = createContentRegistry([mod(records)], owner);
  assert.deepEqual(shut.children('act:one'), ['chapter:c2', 'chapter:c1'], 'owner order wins');
  assert.match(shut.access('chapter:c1').why, /opening is switched off/);
  assert.equal(shut.enabled('campaign:sequel'), false, 'a campaign that needs a switched-off one is off too');

  const gated = open, mode = PROGRESSION_MODE;
  assert.equal(gated.access('act:two', { mode, complete: () => false }).ok, false);
  assert.equal(gated.access('act:two', { mode, complete: r => r === 'act:one' }).ok, true);
  const state = (story, rank) => ({ mode, state: { story, flags: { fac: { in: { kindling: rank } } }, rpg: { standing: {} } } });
  assert.equal(gated.access('mission:patrol', state(1, 1)).ok, false);
  assert.equal(gated.access('mission:patrol', state(2, 0)).ok, false);
  assert.equal(gated.access('mission:patrol', state(2, 1)).ok, true);

  const recs = validateContent([mod(records)]).records;
  assert.ok(validateOwnerConfig({ ...DEFAULT_OWNER_CONFIG, eras: { nowhere: 'locked' } }, recs).some(e => /no era nowhere/.test(e)));
  assert.ok(validateOwnerConfig({ ...DEFAULT_OWNER_CONFIG, order: { 'act:one': ['chapter:c1'] } }, recs).some(e => /each of its acts and chapters once/.test(e)));
  assert.ok(validateOwnerConfig({ ...DEFAULT_OWNER_CONFIG, order: { 'era:old-days': [] } }, recs).some(e => /cannot be reordered/.test(e)));
  assert.ok(validateOwnerConfig({ ...DEFAULT_OWNER_CONFIG, surprise: 1 }, recs).some(e => /unknown field/.test(e)));
  assert.throws(() => createContentRegistry([mod(records)], { ...DEFAULT_OWNER_CONFIG, access: 'gated' }), /unknown field access/, 'the player mode is not owner content policy');
}

// ---------------------------------------------------------------- character definitions become people.js looks
{
  const LOOKS = { odessa: { ...LOOK_DEFAULTS, skin: 0x7a4a34, coat: 0x2b6e73, tails: true, height: 1.72 } };
  const outfits = { 'wardrobe:pilot': { colors: { coat: '#c4762f' }, hat: 'goggles' } };
  const def = {
    identity: { name: 'Rell Arda', role: 'Pilot', faction: 'faction:kindling', home: 'district:halden', detail: 'crowd' },
    lines: ['Stay off my wing.'],
    body: { species: 'crested', height: 1.82, build: 1.05 },
    face: { skin: '#8d9478', hairStyle: -1, stern: true },
    wardrobe: { outfit: 'wardrobe:pilot', colors: { trousers: '#2b2d36' }, parts: { pouches: true }, armor: 1, items: { boots: 'dock_boots' }, palette: 'veyra' },
    equipment: { gun: 'carbine' },
    incarnations: [{ id: 'dress', name: 'Dress uniform', wardrobe: { colors: { coat: '#23232b' }, parts: { tails: true } } }],
    relationships: [{ to: 'npc:odessa', kind: 'friend' }],
  };
  assert.deepEqual(validateCharacter(def), []);
  const look = characterToLook(def, { outfits });
  assert.equal(look.species, 'crested'); assert.equal(look.coat, 0xc4762f); assert.equal(look.trousers, 0x2b2d36);
  assert.equal(look.grunt, true, 'a crowd character draws as a crowd figure');
  assert.equal(look.hat, 'goggles'); assert.equal(look.gun, 'carbine'); assert.equal(look.hairStyle, -1); assert.equal(look.coat2, LOOK_DEFAULTS.coat2);
  assert.equal(characterToLook(def, { outfits, incarnation: 'dress' }).coat, 0x23232b);
  const inherited = characterToLook({ identity: { name: 'Odessa' }, look: 'odessa', wardrobe: { colors: { scarf: '#c4562a' } } }, { looks: LOOKS });
  assert.equal(inherited.coat, 0x2b6e73); assert.equal(inherited.tails, true); assert.equal(inherited.scarf, 0xc4562a);
  assert.throws(() => characterToLook({ identity: { name: 'X' }, look: 'nobody' }, { looks: LOOKS }), /Unknown look/);
  assert.throws(() => characterToLook({ ...def, wardrobe: { outfit: 'wardrobe:missing' } }, { outfits }), /Unknown outfit/);
  const problems = validateCharacter({ identity: { name: 'Y' }, face: { skin: 'red' }, wardrobe: { colors: { cape: '#000000' }, hat: 'crown', items: { cape: 'x' } }, extra: 1 });
  for (const w of ['extra is not a character field', 'face.skin must be #rrggbb', 'wardrobe.colors.cape is not a colour slot', 'wardrobe.hat must be one of', 'wardrobe.items.cape is not an apparel slot']) {
    assert.ok(problems.some(p => p.includes(w)), w);
  }
}

// refs and kinds
assert.deepEqual(parseRef('npc:odessa'), { kind: 'npc', id: 'odessa' });
assert.equal(parseRef('person:odessa'), null);
assert.equal(parseRef('npc:Odessa'), null);
assert.ok(Object.values(CONTENT_KINDS).every(parents => parents.every(p => p === null || Object.hasOwn(CONTENT_KINDS, p))));
console.log('content-contracts: ok');
