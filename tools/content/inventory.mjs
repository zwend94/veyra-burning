#!/usr/bin/env node
// Writes the base game's content modules (content/base/*.json) from the live source, so the registry
// describes what the engine actually has. Reads source text, and imports only a few pure data tables
// (no three.js, no DOM) whose names are listed in DATA_IMPORTS below.
//   node tools/content/inventory.mjs          write the modules
//   node tools/content/inventory.mjs --check  exit 1 if the committed modules differ from the source
// Hand-authored fields (order, gates, status, character detail) belong in other modules, not these files.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gearInventoryAdditions } from './gear-inventory.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = f => readFileSync(join(root, f), 'utf8');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const block = (text, start, end) => { const i = text.indexOf(start); if (i < 0) throw new Error(`Missing ${start}`); const j = text.indexOf(end, i); return text.slice(i, j); };
const unq = s => s.replace(/\\'/g, "'");

// ---------------------------------------------------------------- worlds (zones are stable save keys; each source holds the zone string)
const WORLDS = [
  { id: 'veyra', name: 'Veyra', zone: 'city', orbit: 'space', orbitName: 'Veyra orbit', source: 'js/veyra.js', orbitSource: 'js/main.js' },
  { id: 'kharuun', name: 'Kharuun', zone: 'kharuun', orbit: 'kharuun-orbit', orbitName: 'Kharuun orbit', source: 'js/kharuun.js', orbitSource: 'js/kharuun-orbit.js' },
  { id: 'elyndra', name: 'Elyndra', zone: 'elyndra', orbit: 'elyndra-orbit', orbitName: 'Elyndra orbit', source: 'js/elyndra-data.js', orbitSource: 'js/elyndra-data.js' },
  { id: 'chandra', name: 'Chandra', zone: 'chandra', orbit: 'chandra-orbit', orbitName: 'Chandra orbit', source: 'js/chandra-data.js', orbitSource: 'js/chandra-data.js' },
  { id: 'habes', name: 'Habes', zone: 'habes', orbit: 'habes-orbit', orbitName: 'Habes orbit', source: 'js/habes-data.js', orbitSource: 'js/habes-data.js' },
];
// Veyra's named places from PNAME in missions.js, sorted into what they are
const VEYRA_ORBIT_SITES = { cinder: 'station', belt: 'site', sorrow: 'site' };
const VEYRA_SHIPS = { patience: 'kindling', meridian: 'dominion' };

function worlds() {
  const missions = src('js/missions.js');
  const pname = block(missions, 'const PNAME = {', '};');
  const places = [...pname.matchAll(/(\w+): '((?:[^'\\]|\\.)*)'/g)].map(m => ({ key: m[1], name: unq(m[2]).replace(/^the /, 'The ') }));
  const records = [];
  for (const w of WORLDS) {
    records.push({ kind: 'orbit', id: slug(w.orbit === 'space' ? 'veyra-orbit' : w.orbit), name: w.orbitName, binding: { source: w.orbitSource, key: w.orbit } });
    records.push({ kind: 'planet', id: w.id, name: w.name, binding: { source: w.source, key: w.zone }, data: { zone: w.zone, orbit: `orbit:${slug(w.orbit === 'space' ? 'veyra-orbit' : w.orbit)}` } });
  }
  for (const p of places) {
    const binding = { source: 'js/missions.js', key: `PNAME.${p.key}` };
    if (VEYRA_SHIPS[p.key]) records.push({ kind: 'ship', id: p.key, name: p.name, binding, data: { faction: `faction:${VEYRA_SHIPS[p.key]}`, capital: true } });
    else if (VEYRA_ORBIT_SITES[p.key]) records.push({ kind: VEYRA_ORBIT_SITES[p.key], id: p.key, name: p.name, parent: 'orbit:veyra-orbit', binding });
    else records.push({ kind: 'district', id: p.key, name: p.name, parent: 'planet:veyra', binding });
  }
  return { id: 'base-worlds', title: 'Base game worlds, orbits and Veyra places', records };
}

// ---------------------------------------------------------------- factions and ranks
function factions() {
  const text = src('js/factions.js');
  const table = block(text, 'export const FACTION = {', '\n};');
  const records = [];
  for (const m of table.matchAll(/\n {2}(\w+): \{\n {4}name: '((?:[^'\\]|\\.)*)'[\s\S]*?ranks: \[([^\]]*)\]/g)) {
    const id = m[1];
    records.push({ kind: 'faction', id, name: unq(m[2]), binding: { source: 'js/factions.js', key: `FACTION.${id}` } });
    [...m[3].matchAll(/'((?:[^'\\]|\\.)*)'/g)].forEach((r, i) => records.push({
      kind: 'rank', id: `${id}-${i + 1}`, name: unq(r[1]), parent: `faction:${id}`, order: i + 1, binding: { source: 'js/factions.js', key: `FACTION.${id}.ranks[${i}]` },
    }));
  }
  return { id: 'base-factions', title: 'Base game factions and ranks', records };
}

// ---------------------------------------------------------------- chronology: the base era and its campaigns
const CAMPAIGNS = [
  { id: 'prologue', name: 'Prologue', source: 'js/prologue.js' },
  { id: 'act-one', name: 'Act I', source: 'js/missions.js', key: 'STORY' },
  { id: 'after-the-fire', name: 'After the Fire', source: 'js/veyra-campaign.js' },
  { id: 'convergence', name: 'The Convergence', source: 'js/convergence.js' },
  { id: 'long-lane', name: 'The Long Lane', source: 'js/saga.js' },
  { id: 'city-beneath', name: 'The City Beneath', source: 'js/underground.js' },
  { id: 'chandra', name: 'Chandra campaign', source: 'js/chandra-campaign.js' },
  { id: 'kharuun-operation', name: 'Kharuun operation', source: 'js/kharuun-operation.js' },
];
function chronology() {
  const text = src('js/missions.js');
  const story = block(text, 'const STORY = [', '\n];');
  const titles = [...story.matchAll(/\n {2}\{ title: '((?:[^'\\]|\\.)*)'/g)].map(m => unq(m[1]));
  const records = [{ kind: 'era', id: 'base-game', name: 'Base game (present day)' }];
  CAMPAIGNS.forEach((c, i) => records.push({ kind: 'campaign', id: c.id, name: c.name, parent: 'era:base-game', order: i + 1, binding: { source: c.source, ...(c.key ? { key: c.key } : {}) } }));
  titles.forEach((t, i) => records.push({ kind: 'chapter', id: `act-one-${i + 1}-${slug(t)}`, name: t, parent: 'campaign:act-one', order: i + 1, binding: { source: 'js/missions.js', key: `STORY[${i}]` } }));
  return { id: 'base-chronology', title: 'Base game era, campaigns and Act I chapters', records };
}

// ---------------------------------------------------------------- people: named NPCs and the looks they wear
function people(districts) {
  const looks = block(src('js/people.js'), 'export const LOOKS = {', '\n};');
  const lookIds = new Set([...looks.matchAll(/\n {2}'?([\w-]+)'?: base\(/g)].map(m => m[1]));
  const table = block(src('js/missions.js'), 'const NPC = {', '\n};');
  const records = [];
  for (const m of table.matchAll(/\n {2}'?([\w-]+)'?: ?\['((?:[^'\\]|\\.)*)', ?'((?:[^'\\]|\\.)*)', ?'(\w+)'/g)) {
    const [, key, name, role, home] = m;
    const data = { identity: { name: unq(name), role: unq(role), ...(districts.has(home) ? { home: `district:${home}` } : {}) } };
    if (lookIds.has(key)) data.look = key;
    records.push({ kind: 'npc', id: slug(key), name: unq(name), binding: { source: 'js/missions.js', key: `NPC.${key}` }, data });
  }
  // Looks no named NPC in missions.js wears are wardrobe presets other content borrows
  const worn = new Set(records.map(r => r.data.look).filter(Boolean));
  for (const id of lookIds) if (!worn.has(id)) records.push({ kind: 'wardrobe', id: slug(id), name: `${id} look`, binding: { source: 'js/people.js', key: `LOOKS.${id}` } });
  return { id: 'base-people', title: 'Base game named people and looks', records };
}

// ---------------------------------------------------------------- the other four worlds' named places
export const DATA_IMPORTS = ['js/habes-data.js', 'js/habes-landmarks.js', 'js/corrowmere-data.js', 'js/chandra-seven-data.js', 'js/elyndra-archipelago.js'];
const own = (planet, id) => (id.startsWith(`${planet}-`) ? slug(id) : `${planet}-${slug(id)}`);
async function otherWorlds() {
  const load = f => import(new URL(`../../${f}`, import.meta.url));
  const [habes, marks, isle, seven, reef] = await Promise.all(DATA_IMPORTS.map(load));
  const records = [];
  const district = (planet, id, name, source, key, tags) => records.push({ kind: 'district', id: own(planet, id), name, parent: `planet:${planet}`, binding: { source, key }, ...(tags ? { tags } : {}) });
  for (const d of habes.DISTRICTS) district('habes', d.id, d.name, 'js/habes-data.js', d.id);
  for (const p of isle.ISLE_PLACES) district('habes', p.id, p.name, 'js/corrowmere-data.js', p.id, ['corrowmere']);
  const habesDistricts = new Set(records.map(r => r.id));
  for (const l of marks.HABES_LANDMARKS) {
    const at = own('habes', l.place ?? '');
    records.push({ kind: 'site', id: own('habes', l.id), name: l.title, parent: habesDistricts.has(at) ? `district:${at}` : 'planet:habes', binding: { source: 'js/habes-landmarks.js', key: l.id } });
  }
  for (const p of seven.PLACES) district('chandra', p.id, p.name, 'js/chandra-seven-data.js', p.id);
  for (const g of reef.GEOGRAPHIC_SITES) records.push({ kind: 'site', id: own('elyndra', g.id), name: g.name, parent: 'planet:elyndra', binding: { source: 'js/elyndra-archipelago.js', key: g.id } });
  // Kharuun's work towns (local-work.js imports the engine, so this one is read as text)
  const towns = block(src('js/local-work.js'), 'export const TOWNS = {', '};');
  for (const m of towns.matchAll(/(\w+): \['((?:[^'\\]|\\.)*)'/g)) district('kharuun', m[1], unq(m[2]).replace(/^the /, 'The '), 'js/local-work.js', `TOWNS.${m[1]}`);
  return { id: 'base-worlds-2', title: "Kharuun, Elyndra, Chandra and Habes places", records };
}

// ---------------------------------------------------------------- people outside missions.js
const NPC_TABLES = ['js/quest-lines.js', 'js/footlife.js', 'js/deeplife.js', 'js/deepslife.js', 'js/siltlife.js', 'js/aloftjobs.js'];
function morePeople(taken) {
  const records = [];
  const add = rec => { if (!taken.has(rec.id)) { taken.add(rec.id); records.push(rec); } };
  for (const f of NPC_TABLES) {
    const text = src(f), start = text.includes('export const NPC = {') ? 'export const NPC = {' : 'const NPC = {';
    for (const m of block(text, start, '\n};').matchAll(/\n {2}'?([\w-]+)'?: ?\['((?:[^'\\]|\\.)*)', ?'((?:[^'\\]|\\.)*)'/g)) {
      add({ kind: 'npc', id: slug(m[1]), name: unq(m[2]), binding: { source: f, key: `NPC.${m[1]}` }, data: { identity: { name: unq(m[2]), role: unq(m[3]) } } });
    }
  }
  // Chandra: the archive keepers and the hearing's townspeople
  for (const m of block(src('js/chandra-civic-catalog.js'), 'export const PEOPLE=', '};').matchAll(/id:'([\w-]+)',name:'((?:[^'\\]|\\.)*)'/g)) {
    add({ kind: 'npc', id: slug(m[1]), name: unq(m[2]), binding: { source: 'js/chandra-civic-catalog.js', key: m[1] }, data: { identity: { name: unq(m[2]), home: 'planet:chandra' } } });
  }
  for (const m of block(src('js/chandra-story-people.js'), 'export const PEOPLE', '});').matchAll(/(\w+): \{ id: '([\w-]+)', first: '((?:[^'\\]|\\.)*)'/g)) {
    add({ kind: 'npc', id: slug(m[2]), name: unq(m[3]), binding: { source: 'js/chandra-story-people.js', key: m[2] }, data: { identity: { name: unq(m[3]), occupation: m[1], home: 'planet:chandra' } } });
  }
  return { id: 'base-people-2', title: 'Side quest givers, lower Veyra and Chandra people', records };
}

// ---------------------------------------------------------------- items, gear and outfits (catalog.js, rpg.js)
const WEAPON_SLOTS = new Set(['frame', 'blade', 'grip', 'gun']);
function items() {
  const text = src('js/catalog.js'), records = [];
  // C(id, sub, rarity, stack, value, name ...), P(id, rarity, value, name ...), V(id, sub, rarity, stack, value, name ...)
  for (const m of block(text, 'export const CONSUMABLES = [', '\n];').matchAll(/\n {2}C\('([a-z0-9_]+)', '[a-z]+', \d+, \d+, \d+, '((?:[^'\\]|\\.)*)'/g)) records.push({ kind: 'item', id: slug(m[1]), name: unq(m[2]), binding: { source: 'js/catalog.js', key: `CONSUMABLES.${m[1]}` }, data: { category: 'consumable' } });
  for (const m of block(text, 'export const PARTS = [', '\n];').matchAll(/\n {2}P\('([a-z0-9_]+)', \d+, \d+, '((?:[^'\\]|\\.)*)'(?:, '(?:[^'\\]|\\.)*', \[[^\]\r\n]*\](?:, '((?:[^'\\]|\\.)*)')?\))?/g)) records.push({ kind: 'item', id: slug(m[1]), name: unq(m[2]), binding: { source: 'js/catalog.js', key: `PARTS.${m[1]}` }, data: { category: 'part', ...(m[3] ? { acquisition: unq(m[3]) } : {}) } });
  for (const m of block(text, 'export const VALUABLES = [', '\n];').matchAll(/\n {2}V\('([a-z0-9_]+)', '[a-z]+', \d+, \d+, \d+, '((?:[^'\\]|\\.)*)'/g)) records.push({ kind: 'item', id: slug(m[1]), name: unq(m[2]), binding: { source: 'js/catalog.js', key: `VALUABLES.${m[1]}` }, data: { category: 'valuable' } });
  for (const m of block(text, 'export const GOODS_ADDED = [', '\n];').matchAll(/\{ id: '([a-z0-9_]+)',[^}]*?name: '((?:[^'\\]|\\.)*)'/g)) records.push({ kind: 'item', id: slug(m[1]), name: unq(m[2]), binding: { source: 'js/catalog.js', key: `GOODS_ADDED.${m[1]}` }, data: { category: 'trade-good' } });
  for (const m of block(text, 'export const GEAR = [', '\n];').matchAll(/\n {2}G_\('([a-z0-9_]+)', '([a-z]+)', \d+, \d+, '((?:[^'\\]|\\.)*)'/g)) records.push({ kind: WEAPON_SLOTS.has(m[2]) ? 'weapon' : 'item', id: slug(m[1]), name: unq(m[3]), binding: { source: 'js/catalog.js', key: `GEAR.${m[1]}` }, data: { category: 'gear', slot: m[2] } });
  for (const m of block(text, 'export const OUTFITS = [', '\n];').matchAll(/\n {2}O\('([a-z0-9_]+)', '((?:[^'\\]|\\.)*)'/g)) records.push({ kind: 'wardrobe', id: `outfit-${slug(m[1])}`, name: unq(m[2]), binding: { source: 'js/catalog.js', key: `OUTFITS.${m[1]}` } });
  for (const m of block(src('js/rpg.js'), 'export const SIGNATURE_ITEMS = [', '\n];').matchAll(/\n {2}SIG\('([a-z0-9_]+)', '([a-z]+)', '((?:[^'\\]|\\.)*)'/g)) records.push({ kind: WEAPON_SLOTS.has(m[2]) ? 'weapon' : 'item', id: slug(m[1]), name: unq(m[3]), binding: { source: 'js/rpg.js', key: `SIGNATURE_ITEMS.${m[1]}` }, data: { category: 'signature', slot: m[2] } });
  return { id: 'base-items', title: 'Items, gear and outfits', records };
}

// ---------------------------------------------------------------- the Hush calling and side quests
function quests(npcIds) {
  const missions = src('js/missions.js');
  const hush = [...block(missions, 'const HUSH = [', '\n];').matchAll(/\n {2}\{ title: '((?:[^'\\]|\\.)*)'/g)].map(m => unq(m[1]));
  const records = [{ kind: 'campaign', id: 'the-hush', name: 'The Hush', parent: 'era:base-game', order: CAMPAIGNS.length + 1, binding: { source: 'js/missions.js', key: 'HUSH' } }];
  hush.forEach((t, i) => records.push({ kind: 'chapter', id: `the-hush-${i + 1}-${slug(t)}`, name: t, parent: 'campaign:the-hush', order: i + 1, binding: { source: 'js/missions.js', key: `HUSH[${i}]` } }));
  const offers = block(src('js/quest-lines.js'), 'export const OFFER = {', '\n};');
  for (const m of offers.matchAll(/\n {2}(quest_\w+): \['([\w-]+)'/g)) {
    const id = slug(m[1]), giver = slug(m[2]);
    records.push({ kind: 'mission', id, name: id.replace(/^quest-/, '').replace(/^./, c => c.toUpperCase()), binding: { source: 'js/quest-lines.js', key: `OFFER.${m[1]}` }, tags: ['side-quest'],
      ...(npcIds.has(giver) ? { requires: [`npc:${giver}`] } : {}) });
  }
  return { id: 'base-quests', title: 'The Hush calling and side quests', records };
}

export async function buildBaseModules() {
  const w = worlds();
  const districts = new Set(w.records.filter(r => r.kind === 'district').map(r => r.id));
  const folk = people(districts);
  const taken = new Set(folk.records.filter(r => r.kind === 'npc').map(r => r.id));
  const more = morePeople(taken);
  const modules=[chronology(), w, await otherWorlds(), factions(), folk, more, items(), quests(taken)]
    .map(m => ({ format: 1, version: '1.0.0', generated: 'tools/content/inventory.mjs', ...m }));
  // Rebuild legacy rows exactly, then append only proven members of the
  // actual GEAR export. Check existing declared non-generated modules too
  // so a recovered/owner module alias or slug cannot silently be duplicated.
  const generated=new Set(modules.map(m=>'base/'+m.id+'.json'));
  const index=JSON.parse(src('content/index.json'));
  if(index.format!==1||!Array.isArray(index.modules)||index.modules.length>200||new Set(index.modules).size!==index.modules.length||
    index.modules.some(p=>typeof p!=='string'||!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.json$/.test(p)))throw Error('Invalid content module index');
  const external=index.modules.filter(p=>!generated.has(p)).flatMap(p=>{
    const m=JSON.parse(src('content/'+p));if(!Array.isArray(m.records))throw Error('Invalid declared content module '+p);return m.records;
  });
  const additions=gearInventoryAdditions([...modules.flatMap(m=>m.records),...external]);
  modules.find(m=>m.id==='base-items').records.push(...additions);
  return modules;
}

const FILE = id => join(root, 'content', 'base', `${id}.json`);
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mods = await buildBaseModules();
  const check = process.argv.includes('--check');
  let drift = 0;
  if (!check) mkdirSync(join(root, 'content', 'base'), { recursive: true });
  for (const m of mods) {
    const text = `${JSON.stringify(m, null, 1)}\n`;
    if (check) {
      let old = ''; try { old = readFileSync(FILE(m.id), 'utf8'); } catch {}
      if (old !== text) { drift++; console.error(`content/base/${m.id}.json differs from the source; run node tools/content/inventory.mjs`); }
    } else writeFileSync(FILE(m.id), text);
  }
  const counts = {};
  for (const m of mods) for (const r of m.records) counts[r.kind] = (counts[r.kind] ?? 0) + 1;
  process.stdout.write(`${JSON.stringify(counts)}\n`);
  process.exit(drift ? 1 : 0);
}
