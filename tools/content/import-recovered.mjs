#!/usr/bin/env node
// Turns the distributed recovery inventory (docs/data/liberation-recovery-distributed-*.json, PR #705) into
// content modules under content/recovered/. That file is an input, not a second registry: each row becomes a
// record only when its id is new to content/ and belongs to the historically source-verified inventory.
//   node tools/content/import-recovered.mjs [inventory.json]           write content/recovered/*.json
//   node tools/content/import-recovered.mjs --check [inventory.json]   read-only byte comparison
// A textual binding is reference evidence, not a declaration or a current-playability guarantee.
// Dispositions and destinations in the inventory are proposals; they go in data.proposed and gate nothing.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContent, isSourcePath } from '../../js/content-contracts.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = f => readFileSync(join(root, f), 'utf8');
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const fileOf = s => String(s).split(':')[0].trim();

const canonicalPath = 'docs/data/liberation-recovery-distributed-2027-01-01.json';
const canonical = JSON.parse(read(canonicalPath));
const args = process.argv.slice(2), check = args.includes('--check');
const positional = args.filter(a => a !== '--check');
if (positional.length > 1 || positional.some(a => a.startsWith('-'))) { console.error('usage: node tools/content/import-recovered.mjs [--check] [inventory.json]'); process.exit(2); }
const inv = positional.length ? JSON.parse(readFileSync(positional[0], 'utf8')) : canonical;
const registered = {
  npc: new Set([...(canonical.missionNPCs ?? []), ...(canonical.relationContacts ?? [])].map(r => r.id)),
  mission: new Set((canonical.jobKinds ?? []).map(r => r.id)),
  merchant: new Set((canonical.nativeMerchants ?? []).map(r => r.id)),
};
const canonicalMember = (kind, id) => inv.sourceBaseline === canonical.sourceBaseline && registered[kind]?.has(id);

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

// The first source file with quoted text or an object key. This proves only a textual reference,
// never an authoritative declaration (a call-site or funding lookup can contain the same id).
const cache = new Map();
const text = f => { if (!cache.has(f)) cache.set(f, isSourcePath(f) && existsSync(join(root, f)) ? read(f) : null); return cache.get(f); };
const holds = (t, id) => t != null && (t.includes(`'${id}'`) || t.includes(`"${id}"`) || new RegExp(`(^|[\\s{,])${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`, 'm').test(t));
// Listed sources first (line numbers in the inventory drift, so only the file is used), then any js/ file.
const jsFiles = () => (jsFiles.list ??= readdirSync(join(root, 'js')).filter(f => f.endsWith('.js')).sort().map(f => `js/${f}`));
function bind(id, files) {
  const listed = files.flatMap(s => String(s).split(/\s*[+;]\s*/)).map(fileOf).filter(Boolean);
  for (const f of [...listed, ...jsFiles()]) if (holds(text(f), id)) return { source: f, key: id, evidence: 'literal-reference' };
  return null;
}
// A prefix is not membership. Require the exact ID in the canonical source-observed job rows;
// the source path/prefix is supplemental evidence and is not a live registration assertion.
function bindGenerated(id, files) {
  if (!canonicalMember('mission', id)) return null;
  const prefix = (/^([a-z]+_)[a-z0-9_]+$/.exec(id) ?? /^([a-z]+)\d+$/.exec(id))?.[1];
  if (!prefix) return null;
  const listed = files.flatMap(s => String(s).split(/\s*[+;]\s*/)).map(fileOf).filter(Boolean);
  for (const f of [...listed, ...jsFiles()]) { const t = text(f); if (t && (t.includes(`'${prefix}' +`) || t.includes(`\`${prefix}\${`))) return { source: f, key: prefix, evidence: 'generated-inventory-member' }; }
  return null;
}

const report = { kept: {}, skipped: { duplicate: [], unbound: [] } };
// An NPC whose name is already held under another ref may be the same person: keep both ids and link them
const byName = new Map([...known.records.values()].filter(r => r.kind === 'npc').map(r => [r.name.toLowerCase(), r.ref]));
function keep(mod, rec) {
  const ref = `${rec.kind}:${rec.id}`;
  if (taken.has(ref)) return report.skipped.duplicate.push(ref);
  if (!canonicalMember(rec.kind, rec.sourceId) || !rec.binding) {
    report.skipped.unbound.push(ref);
    // Preserve identity even when exact historical membership or a source reference is unproven.
    (mod.pending ??= []).push({ ref, sourceId: rec.sourceId, name: rec.name, reason: !canonicalMember(rec.kind, rec.sourceId) ? 'exact id absent from canonical source-observed inventory or source baseline differs' : 'id built from a template at run time; no source file names it' });
    return;
  }
  if (rec.kind === 'npc') {
    const same = byName.get(rec.name.toLowerCase());
    if (same) rec.data = { ...rec.data, sameAs: same }; else byName.set(rec.name.toLowerCase(), ref);
  }
  taken.add(ref); mod.records.push(rec); report.kept[rec.kind] = (report.kept[rec.kind] ?? 0) + 1;
}
const mod = (id, title) => ({ format: 1, id, version: '1.0.0', title, generated: `tools/content/import-recovered.mjs from ${inv.sourceBaseline?.slice(0, 7) ?? 'unknown'} inventory`, sourceBaseline: inv.sourceBaseline ?? null, inventory: canonicalPath, records: [] });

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
if (!check) mkdirSync(join(root, 'content', 'recovered'), { recursive: true });
for (const m of out) {
  const path = `content/recovered/${m.id}.json`, generated = `${JSON.stringify(m, null, 1)}\n`;
  if (check) {
    if (!existsSync(join(root, path)) || read(path) !== generated) { console.error(`${path}: recovered content differs from canonical generation`); process.exitCode = 1; }
  } else writeFileSync(join(root, path), generated);
}
process.stdout.write(`${JSON.stringify(report, null, 1)}\n`);
