// Declarative content modules for the base game and expansions (docs/MODULAR_CONTENT_ARCHITECTURE.md).
// Data and checks only: no scene, no DOM, and base-game boot does not import it. Reuses the galactic
// manifest helpers, so a module is frozen JSON with the same id rules as an expansion pack.
import { EXPANSION_STATES, copyManifest, isGalacticId, isRecord, validateDependencies } from './galactic-expansions.js';
import { facilityAccess } from './access.js';
import { validateCharacter } from './content-character.js';

export const CONTENT_FORMAT = 1;
export const OWNER_CONFIG_FORMAT = 1;

// Each kind and the kinds its parent may be; null means the record may stand alone.
// Chronology (era years), development order (`order`) and player progression (`gate`) are separate fields.
export const CONTENT_KINDS = Object.freeze({
  era: [null],
  campaign: ['era'],
  act: ['campaign'],
  chapter: ['act', 'campaign'],
  mission: ['chapter', 'act', 'campaign', null],
  planet: [null],
  orbit: [null],
  station: ['orbit'],
  site: ['orbit', 'planet', 'district'],    // a landmark that is neither a station nor a building: a belt, a wreck
  district: ['planet'],
  building: ['district', 'station'],
  floor: ['building', 'station'],
  room: ['floor', 'building', 'station'],
  npc: [null],
  wardrobe: [null],
  faction: [null],
  rank: ['faction'],
  ship: [null],
  vehicle: [null],
  weapon: [null],
  item: [null],
  merchant: ['district', 'building', 'room', 'station', null],
  encounter: ['mission', 'chapter', null],
  dialogue: ['npc', 'mission', 'chapter', null],
  cinematic: ['campaign', 'chapter', 'mission', null],
  event: ['era', 'campaign', null],
});
export const KIND_NAMES = Object.freeze(Object.keys(CONTENT_KINDS));
// Parents whose children the owner may reorder. Section 9 of the architecture brief is incomplete, so no more.
export const ORDERABLE = Object.freeze(['campaign', 'act']);

export const refOf = (kind, id) => `${kind}:${id}`;
export function parseRef(ref) {
  if (typeof ref !== 'string') return null;
  const at = ref.indexOf(':');
  const kind = ref.slice(0, at), id = ref.slice(at + 1);
  return at > 0 && Object.hasOwn(CONTENT_KINDS, kind) && isGalacticId(id) ? { kind, id } : null;
}
export const isRef = ref => parseRef(ref) != null;

const isInt = n => Number.isSafeInteger(n);
const isText = (s, max = 200) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
const version = v => typeof v === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v);
// A binding names a repository file for tools to read: plain relative segments only, inside js/, expansions/ or assets/.
// No absolute path, no . or .. segment, no backslash, no percent-encoding, no empty segment and no control character.
export function isSourcePath(p) {
  if (typeof p !== 'string' || p.length > 160 || !/^(?:js|expansions|assets)\//.test(p)) return false;
  if (/[\\%\u0000-\u001f\u007f]/.test(p)) return false;
  return p.split('/').every(seg => seg.length > 0 && seg !== '.' && seg !== '..' && /^[A-Za-z0-9._-]+$/.test(seg));
}
const refList = list => list == null || (Array.isArray(list) && list.every(isRef) && new Set(list).size === list.length);

// ---------------------------------------------------------------- progression gates
// A gate is data. It is read only when the player's World Access mode, which js/access.js and Settings own,
// is Campaign Progression; Open World (the default) and Developer Override ignore content gates here.
// Conditions: { complete: ref } | { story: n } | { flag: name, equals? } | { faction, minRank?, minStanding? } | { all: [...] } | { any: [...] }
function gateProblems(gate, path, out) {
  if (!isRecord(gate)) return out.push(`${path}: gate must be an object`);
  const keys = Object.keys(gate);
  if (gate.all || gate.any) {
    const list = gate.all ?? gate.any;
    if (keys.length !== 1 || !Array.isArray(list) || !list.length) return out.push(`${path}: all/any needs a non-empty list and nothing else`);
    list.forEach((g, i) => gateProblems(g, `${path}.${keys[0]}[${i}]`, out));
  } else if ('complete' in gate) {
    if (keys.length !== 1 || !isRef(gate.complete)) out.push(`${path}: complete needs one content ref`);
  } else if ('story' in gate) {
    if (keys.length !== 1 || !isInt(gate.story) || gate.story < 0) out.push(`${path}: story needs a whole number`);
  } else if ('flag' in gate) {
    if (!isGalacticId(gate.flag) && !/^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(gate.flag)) out.push(`${path}: bad flag name`);
    if (keys.some(k => k !== 'flag' && k !== 'equals')) out.push(`${path}: flag takes only equals`);
  } else if ('faction' in gate) {
    if (keys.some(k => !['faction', 'minRank', 'minStanding'].includes(k)) || typeof gate.faction !== 'string') out.push(`${path}: bad faction gate`);
  } else out.push(`${path}: unknown gate condition`);
  return out;
}
const gateRefs = (gate, out = []) => {
  if (!isRecord(gate)) return out;
  if (gate.complete) out.push(gate.complete);
  for (const g of gate.all ?? gate.any ?? []) gateRefs(g, out);
  return out;
};
// `progress` is supplied by the caller: { mode, state: { story, flags, rpg }, complete(ref) -> boolean }
function gateOpen(gate, progress) {
  if (gate.all) return gate.all.every(g => gateOpen(g, progress));
  if (gate.any) return gate.any.some(g => gateOpen(g, progress));
  if (gate.complete) return progress.complete?.(gate.complete) === true;
  const state = progress.state ?? {};
  if ('story' in gate) return facilityAccess({ minStory: gate.story }, state).ok;
  if ('faction' in gate) return facilityAccess(gate, state).ok;
  if ('flag' in gate) {
    const value = state.flags?.[gate.flag];
    return 'equals' in gate ? value === gate.equals : !!value;
  }
  return false;
}

// ---------------------------------------------------------------- kind-specific data
function dataProblems(kind, data, path, out) {
  if (data == null) return;
  if (!isRecord(data)) return out.push(`${path}: data must be an object`);
  if (kind === 'era' || kind === 'campaign' || kind === 'event') {
    const { start, end, year } = data;
    if (kind === 'event') { if (year != null && !isInt(year)) out.push(`${path}: year must be a whole number`); return; }
    if ((start != null || end != null) && !(isInt(start) && isInt(end) && start <= end)) out.push(`${path}: start and end must be whole years, start first`);
  }
  if (kind === 'npc') for (const p of validateCharacter(data)) out.push(`${path}: ${p}`);
}

// ---------------------------------------------------------------- validation
// Returns every problem rather than stopping at the first, so tools can report failures in one pass.
export function validateContent(modules) {
  const errors = [], records = new Map(), moduleIds = new Set(), seen = new Map();
  if (!Array.isArray(modules)) return { ok: false, errors: ['modules must be a list'], records };
  for (const mod of modules) {
    const mpath = `module ${mod?.id ?? '?'}`;
    if (!isRecord(mod) || mod.format !== CONTENT_FORMAT || !isGalacticId(mod.id) || !version(mod.version) || !isText(mod.title)) {
      errors.push(`${mpath}: needs format ${CONTENT_FORMAT}, id, version x.y.z and title`); continue;
    }
    if (moduleIds.has(mod.id)) { errors.push(`${mpath}: duplicate module id`); continue; }
    moduleIds.add(mod.id);
    if (mod.pack != null && !isGalacticId(mod.pack)) errors.push(`${mpath}: pack must be an expansion id`);
    if (!Array.isArray(mod.records)) { errors.push(`${mpath}: records must be a list`); continue; }
    for (const rec of mod.records) {
      const ref = isRecord(rec) && Object.hasOwn(CONTENT_KINDS, rec.kind) && isGalacticId(rec.id) ? refOf(rec.kind, rec.id) : null;
      const path = `${mod.id}/${ref ?? rec?.id ?? '?'}`;
      if (!ref) { errors.push(`${path}: needs a known kind and an id of lower-case words joined by hyphens`); continue; }
      if (seen.has(ref)) { errors.push(`${path}: duplicate ref (also in ${seen.get(ref)})`); continue; }
      seen.set(ref, mod.id);
      const before = errors.length;
      if (!isText(rec.name, 120)) errors.push(`${path}: needs a name`);
      if (rec.status != null && !EXPANSION_STATES.includes(rec.status)) errors.push(`${path}: unknown status ${rec.status}`);
      if (rec.order != null && !isInt(rec.order)) errors.push(`${path}: order must be a whole number`);
      if (!refList(rec.requires)) errors.push(`${path}: requires must be unique content refs`);
      if (rec.tags != null && !(Array.isArray(rec.tags) && rec.tags.every(isGalacticId))) errors.push(`${path}: tags must be ids`);
      if (rec.binding != null && !(isRecord(rec.binding) && isSourcePath(rec.binding.source) &&
        (rec.binding.key == null || isText(rec.binding.key, 160)))) errors.push(`${path}: binding needs a plain relative source path under js/, expansions/ or assets/`);
      if (rec.parent != null && !isRef(rec.parent)) errors.push(`${path}: parent must be a content ref`);
      if (rec.gate != null) gateProblems(rec.gate, `${path}.gate`, errors);
      dataProblems(rec.kind, rec.data, path, errors);
      try { if (errors.length === before) records.set(ref, { ...copyManifest(rec), ref, module: mod.id, pack: mod.pack ?? null }); }
      catch (e) { errors.push(`${path}: ${e.message}`); }
    }
  }
  // cross-record checks
  for (const rec of records.values()) {
    const allowed = CONTENT_KINDS[rec.kind];
    if (rec.parent == null) { if (!allowed.includes(null)) errors.push(`${rec.ref}: needs a parent (${allowed.join(' or ')})`); }
    else {
      const parent = records.get(rec.parent);
      if (!parent) errors.push(`${rec.ref}: missing parent ${rec.parent}`);
      else if (!allowed.includes(parent.kind)) errors.push(`${rec.ref}: a ${rec.kind} cannot sit under a ${parent.kind}`);
    }
    for (const dep of [...(rec.requires ?? []), ...gateRefs(rec.gate)]) if (!records.has(dep)) errors.push(`${rec.ref}: missing reference ${dep}`);
    if (rec.kind === 'npc') for (const ref of characterRefs(rec.data)) if (!records.has(ref)) errors.push(`${rec.ref}: missing reference ${ref}`);
    if (rec.kind === 'campaign' && rec.data?.start != null) {
      const era = records.get(rec.parent);
      if (era?.data?.start != null && (rec.data.start < era.data.start || rec.data.end > era.data.end)) errors.push(`${rec.ref}: years fall outside ${era.ref}`);
    }
  }
  if (!errors.length) {
    try { validateDependencies(records, rec => (rec.requires ?? []).filter(r => records.has(r)), 'content'); }
    catch (e) { errors.push(e.message); }
    // a parent chain cannot loop either
    for (const rec of records.values()) {
      const seen = new Set([rec.ref]);
      for (let p = records.get(rec.parent); p; p = records.get(p.parent)) {
        if (seen.has(p.ref)) { errors.push(`${rec.ref}: parent loop through ${p.ref}`); break; }
        seen.add(p.ref);
      }
    }
  }
  return { ok: errors.length === 0, errors, records };
}

function characterRefs(data) {
  if (!isRecord(data)) return [];
  const out = [];
  const add = r => { if (typeof r === 'string' && isRef(r)) out.push(r); };
  add(data.identity?.faction); add(data.identity?.rank); add(data.identity?.home); add(data.wardrobe?.outfit); add(data.equipment?.weapon);
  for (const t of data.relationships ?? []) add(t?.to);
  for (const m of data.missions ?? []) add(m);
  for (const inc of data.incarnations ?? []) { add(inc?.era); add(inc?.wardrobe?.outfit); }
  return out;
}

// ---------------------------------------------------------------- owner configuration
// Content policy only: which eras and campaigns exist for play and in what order. The player's access mode is
// not part of it; that stays with the World Access preference in Settings (js/access.js).
export const PROGRESSION_MODE = 'campaign-progression';
export const DEFAULT_OWNER_CONFIG = Object.freeze({
  format: OWNER_CONFIG_FORMAT,
  eras: {},            // era id -> 'locked' | 'unlocked'
  campaigns: {},       // campaign id -> 'active' | 'disabled'
  order: {},           // campaign or act ref -> list of its act/chapter refs, in the owner's order
});

export function validateOwnerConfig(config, records) {
  const errors = [];
  if (!isRecord(config) || config.format !== OWNER_CONFIG_FORMAT) return [`owner config needs format ${OWNER_CONFIG_FORMAT}`];
  const known = new Set(['format', 'eras', 'campaigns', 'order', 'note']);
  for (const k of Object.keys(config)) if (!known.has(k)) errors.push(`owner config: unknown field ${k}`);
  for (const [field, kind, values] of [['eras', 'era', ['locked', 'unlocked']], ['campaigns', 'campaign', ['active', 'disabled']]]) {
    const table = config[field] ?? {};
    if (!isRecord(table)) { errors.push(`owner config: ${field} must be an object`); continue; }
    for (const [id, value] of Object.entries(table)) {
      if (!records.has(refOf(kind, id))) errors.push(`owner config: no ${kind} ${id}`);
      if (!values.includes(value)) errors.push(`owner config: ${kind} ${id} must be ${values.join(' or ')}`);
    }
  }
  const order = config.order ?? {};
  if (!isRecord(order)) errors.push('owner config: order must be an object');
  else for (const [parent, list] of Object.entries(order)) {
    const rec = records.get(parent);
    if (!rec || !ORDERABLE.includes(rec.kind)) { errors.push(`owner config: ${parent} cannot be reordered`); continue; }
    const kids = [...records.values()].filter(r => r.parent === parent && (r.kind === 'act' || r.kind === 'chapter')).map(r => r.ref);
    if (!Array.isArray(list) || list.length !== kids.length || new Set(list).size !== list.length || !list.every(r => kids.includes(r))) {
      errors.push(`owner config: order for ${parent} must list each of its acts and chapters once`);
    }
  }
  return errors;
}

// ---------------------------------------------------------------- registry
export function createContentRegistry(modules, owner = DEFAULT_OWNER_CONFIG) {
  const { ok, errors, records } = validateContent(modules);
  if (!ok) throw new Error(`Invalid content:\n${errors.join('\n')}`);
  const config = copyManifest({ ...DEFAULT_OWNER_CONFIG, ...owner });
  const ownerErrors = validateOwnerConfig(config, records);
  if (ownerErrors.length) throw new Error(`Invalid owner config:\n${ownerErrors.join('\n')}`);
  const declared = [...records.keys()];
  const kids = new Map();
  for (const rec of records.values()) if (rec.parent) (kids.get(rec.parent) ?? kids.set(rec.parent, []).get(rec.parent)).push(rec.ref);

  const get = ref => records.get(ref);
  const ancestors = ref => { const out = []; for (let p = get(get(ref)?.parent); p; p = get(p.parent)) out.push(p.ref); return out; };
  const children = ref => {
    const list = kids.get(ref) ?? [];
    const custom = config.order[ref];
    const rank = r => (custom ? custom.indexOf(r) : -1);
    return [...list].sort((a, b) => {
      const ca = rank(a), cb = rank(b);
      if (ca !== -1 || cb !== -1) return (ca === -1 ? Infinity : ca) - (cb === -1 ? Infinity : cb);
      const oa = get(a).order ?? Infinity, ob = get(b).order ?? Infinity;
      return oa !== ob ? oa - ob : declared.indexOf(a) - declared.indexOf(b);
    });
  };
  // Why a record is switched off, or '' when it is on. Authors disable with status; the owner locks eras and campaigns.
  const offReason = (ref, seen = new Set()) => {
    if (seen.has(ref)) return '';
    seen.add(ref);
    const rec = get(ref);
    if (!rec) return 'Unknown content.';
    for (const r of [ref, ...ancestors(ref)]) {
      const x = get(r);
      if (x.status === 'disabled') return `${x.name} is disabled.`;
      if (x.kind === 'era' && config.eras[x.id] === 'locked') return `${x.name} is locked.`;
      if (x.kind === 'campaign' && config.campaigns[x.id] === 'disabled') return `${x.name} is switched off.`;
    }
    for (const dep of rec.requires ?? []) { const why = offReason(dep, seen); if (why) return why; }
    return '';
  };
  return Object.freeze({
    config,
    get,
    has: ref => records.has(ref),
    list: kind => declared.filter(r => records.get(r).kind === kind).map(get),
    children,
    ancestors,
    dependents: ref => declared.filter(r => (get(r).requires ?? []).includes(ref)),
    enabled: ref => offReason(ref) === '',
    // Whether the player may enter now. Author and owner switches always apply; gates apply only when the
    // caller passes the player's World Access mode as progress.mode and it is Campaign Progression.
    access(ref, progress = {}) {
      const why = offReason(ref);
      if (why) return { ok: false, why };
      if (progress.mode !== PROGRESSION_MODE) return { ok: true, why: '' };
      for (const r of [...ancestors(ref).reverse(), ref]) {
        const gate = get(r).gate;
        if (gate && !gateOpen(gate, progress)) return { ok: false, why: `${get(r).name} is not open yet.` };
      }
      return { ok: true, why: '' };
    },
    // Records whose source binding a tool should check against the engine (tools/content/check.mjs).
    bindings: () => declared.map(get).filter(r => r.binding),
  });
}
