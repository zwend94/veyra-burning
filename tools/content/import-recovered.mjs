#!/usr/bin/env node
// Turns the distributed recovery inventory (docs/data/liberation-recovery-distributed-*.json, PR #705) into
// content modules under content/recovered/. That file is an input, not a second registry: each row becomes a
// record only when its id is new to content/, and only with a binding whose source file really contains the id.
//   node tools/content/import-recovered.mjs <inventory.json>   write content/recovered/*.json
// Dispositions and destinations in the inventory are proposals; they go in data.proposed and gate nothing.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContent, isSourcePath } from '../../js/content-contracts.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = f => readFileSync(join(root, f), 'utf8');
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const fileOf = s => String(s).split(':')[0].trim();

const input = process.argv[2];
if (!input) { console.error('usage: node tools/content/import-recovered.mjs <inventory.json>'); process.exit(2); }
const inv = JSON.parse(readFileSync(input, 'utf8'));

// What content/ already holds, so nothing is recorded twice
const index = JSON.parse(read('content/index.json'));
const existing = index.modules.filter(m => !m.startsWith('recovered/')).map(m => JSON.parse(read(`content/${m}`)));
const known = validateContent(existing);
if (!known.ok) throw new Error(`content/ does not validate:\n${known.errors.join('\n')}`);
const taken = new Set(known.records.keys());
// A base record already bound to the same source id is the same thing under another ref: note it as sameAs
const boundTo = new Map([...known.records.values()].filter(r => r.kind === 'mission' && r.binding?.key).map(r => [r.binding.key.split('.').at(-1), r.ref]));
const districts = new Set([...known.records.values()].filter(r => r.kind === 'district').map(r => r.id));
const planets = new Set([...known.records.values()].filter(r => r.kind === 'planet').map(r => r.id));

// The first listed source file that holds the id as a quoted string or an object key
const cache = new Map();
const text = f => { if (!cache.has(f)) cache.set(f, isSourcePath(f) && existsSync(join(root, f)) ? read(f) : null); return cache.get(f); };
const holds = (t, id) => t != null && (t.includes(`'${id}'`) || t.includes(`"${id}"`) || new RegExp(`(^|[\\s{,])${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`, 'm').test(t));
// Listed sources first (line numbers in the inventory drift, so only the file is used), then any js/ file.
const jsFiles = () => (jsFiles.list ??= readdirSync(join(root, 'js')).filter(f => f.endsWith('.js')).sort().map(f => `js/${f}`));
function bind(id, files) {
  const listed = files.flatMap(s => String(s).split(/\s*[+;]\s*/)).map(fileOf).filter(Boolean);
  for (const f of [...listed, ...jsFiles()]) if (holds(text(f), id)) return { source: f, key: id };
  return null;
}
// A job kind built at run time from a prefix and an id ('vc_' + id) binds to the file that builds it, by its prefix
function bindGenerated(id, files) {
  const prefix = (/^([a-z]+_)[a-z0-9_]+$/.exec(id) ?? /^([a-z]+)\d+$/.exec(id))?.[1];
  if (!prefix) return null;
  const listed = files.flatMap(s => String(s).split(/\s*[+;]\s*/)).map(fileOf).filter(Boolean);
  for (const f of [...listed, ...jsFiles()]) { const t = text(f); if (t && (t.includes(`'${prefix}' +`) || t.includes(`\`${prefix}\${`))) return { source: f, key: prefix }; }
  return null;
}

const report = { kept: {}, skipped: { duplicate: [], unbound: [] } };
// An NPC whose name is already held under another ref may be the same person: keep both ids and link them
const byName = new Map([...known.records.values()].filter(r => r.kind === 'npc').map(r => [r.name.toLowerCase(), r.ref]));
function keep(mod, rec) {
  const ref = `${rec.kind}:${rec.id}`;
  if (taken.has(ref)) return report.skipped.duplicate.push(ref);
  if (!rec.binding) {
    report.skipped.unbound.push(ref);
    // Explicit pending coverage: the id is built from a template at run time, so nothing in source names it yet
    (mod.pending ??= []).push({ ref, sourceId: rec.sourceId, name: rec.name, reason: 'id built from a template at run time; no source file names it' });
    return;
  }
  delete rec.sourceId;
  if (rec.kind === 'npc') {
    const same = byName.get(rec.name.toLowerCase());
    if (same) rec.data = { ...rec.data, sameAs: same }; else byName.set(rec.name.toLowerCase(), ref);
  }
  taken.add(ref); mod.records.push(rec); report.kept[rec.kind] = (report.kept[rec.kind] ?? 0) + 1;
}
const mod = (id, title) => ({ format: 1, id, version: '1.0.0', title, generated: `tools/content/import-recovered.mjs from ${inv.sourceBaseline?.slice(0, 7) ?? 'unknown'} inventory`, records: [] });

// people: merged mission NPCs, then relationship contacts (a few ids are in both; the mission row wins)
const people = mod('recovered-people', 'People from the distributed recovery inventory');
for (const n of inv.missionNPCs ?? []) {
  const id = slug(n.id);
  keep(people, { kind: 'npc', id, sourceId: n.id, name: n.name, binding: bind(n.id, [...(n.source ?? []), n.module ?? '']),
    data: { identity: { name: n.name, ...(n.role ? { role: n.role } : {}), ...(districts.has(n.place) ? { home: `district:${n.place}` } : {}) } },
    tags: ['mission-npc'] });
}
for (const c of inv.relationContacts ?? []) {
  const id = slug(c.id), world = slug(c.world ?? '');
  keep(people, { kind: 'npc', id, sourceId: c.id, name: c.name, binding: bind(c.id, c.source ?? []),
    data: { identity: { name: c.name, ...(planets.has(world) ? { home: `planet:${world}` } : {}) } }, tags: ['contact'] });
}

// jobs: every registered job kind, with the inventory's proposed disposition kept as data only
const jobs = mod('recovered-jobs', 'Job kinds from the distributed recovery inventory');
for (const j of inv.jobKinds ?? []) {
  const files = [...(j.source ?? []), j.module ?? ''];
  const literal = bind(j.id, files), built = literal ? null : bindGenerated(j.id, files);
  keep(jobs, { kind: 'mission', id: `job-${slug(j.id)}`, sourceId: j.id, name: j.id, binding: literal ?? built, tags: ['job'],
    data: { kind: j.id, ...(built ? { generated: true } : {}), ...(boundTo.has(j.id) ? { sameAs: boundTo.get(j.id) } : {}), proposed: { disposition: j.disposition, destination: j.destination } } });
}

// merchants: each id is a shop's identity, not a person; keeper labels stay text
const shops = mod('recovered-merchants', 'Merchants from the distributed recovery inventory');
const keepers = new Map((inv.commerceKeeperAssignments?.rows ?? []).map(r => [r.id, r]));
for (const m of inv.nativeMerchants ?? []) {
  const row = keepers.get(m.id), place = slug(m.place ?? '');
  const files = [...(row?.source ? [row.source] : []), 'js/merchants.js'];
  keep(shops, { kind: 'merchant', id: slug(m.id), sourceId: m.id, name: m.name, binding: bind(m.id, files),
    ...(districts.has(place) ? { parent: `district:${place}` } : {}),
    data: { ...(m.keeper ? { keeper: m.keeper } : {}), world: m.world, ...(m.zone ? { zone: m.zone } : {}), ...(m.place ? { place: m.place } : {}) } });
}

const out = [people, jobs, shops];
const all = validateContent([...existing, ...out]);
if (!all.ok) throw new Error(`Recovered modules do not validate:\n${all.errors.join('\n')}`);
mkdirSync(join(root, 'content', 'recovered'), { recursive: true });
for (const m of out) writeFileSync(join(root, 'content', 'recovered', `${m.id}.json`), `${JSON.stringify(m, null, 1)}\n`);
process.stdout.write(`${JSON.stringify(report, null, 1)}\n`);
