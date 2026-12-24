// Three save slots in localStorage, format 2: reading, checking, backups and recovery. Pure logic, no engine imports; main.js says what a save holds.
// Keep the format number at 2 and only add optional fields: builds already in use refuse any other number, and their players would lose the slot from view.
import { cleanMods, cleanFleet } from './fleet.js';

export const OLD = 'veyra-burning-1', SLOT = 'veyra-burning-2-slot', LAST = 'veyra-burning-2-last';
const SLOTS = [1, 2, 3], key = n => SLOT + n, bak = n => SLOT + n + '-backup', hurt = n => SLOT + n + '-damaged';
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const TABLES = ['met', 'shop', 'chose', 'checks', 'drift', 'posts', 'homes', 'garage', 'cards', 'trials', 'silt', 'deeps', 'quests', 'econ', 'trip', 'contracts']; // flags that hold a table: anything else there would break the code that writes to them

// Bring a save of any older format up to the current one, one version at a time; null if it is not a usable save
export function upgrade(o, ships) {
  if (!plain(o) || !Number.isFinite(o.story) || o.story < 0) return null;
  let s = { ...o, story: Math.floor(o.story) };
  if (!s.v) s = { ...s, v: 2, step: 0 };
  if (s.v !== 2) return null;
  const bad = (keys, ok) => keys.some(k => s[k] != null && !ok(s[k])), known = k => typeof k === 'string' && Object.hasOwn(ships, k);
  if (bad(['credits', 'paint', 'rep', 't', 'step', 'at'], Number.isFinite) || bad(['flags', 'upgrades', 'cargo'], plain) || bad(['owned'], v => Array.isArray(v) && v.every(known)) || bad(['ship'], known) || bad(['last'], v => typeof v === 'string')) return null;
  if (s.flags) { s.flags = { ...s.flags }; for (const k of TABLES) if (s.flags[k] != null && !plain(s.flags[k])) delete s.flags[k]; }
  for (const f of ['upgrades', 'cargo']) if (s[f]) s[f] = Object.fromEntries(Object.entries(s[f]).filter(([, v]) => Number.isFinite(v)));
  if ('heat' in s) { if (Number.isFinite(s.heat)) s.heat = Math.max(0, Math.min(5, s.heat)); else delete s.heat; } // wanted level: optional, and not worth losing a save over
  if ('hstep' in s && !(Number.isInteger(s.hstep) && s.hstep >= 0)) delete s.hstep; // calling checkpoint: optional
  { const j = s.job; // the running side job: optional; a bad one is dropped, never fatal
    if ('job' in s && !(plain(j) && typeof j.kind === 'string' && Number.isFinite(j.seed) && Number.isInteger(j.i) && j.i >= 0 && (j.pos == null || (Array.isArray(j.pos) && j.pos.length === 3 && j.pos.every(Number.isFinite))))) delete s.job; }
  s.mods = cleanMods(s.mods); s.fleet = cleanFleet(s.fleet, s.owned || ['kestrel'], s.paint, s.mods); // fleets came later: older saves get one fitting per owned ship
  return s;
}

// ls: a localStorage; ships: the table of known hulls; title: chapter number to name
export function createSaves({ ls, ships, title = () => null, now = Date.now }) {
  const wrote = {};
  const raw = k => { try { return ls.getItem(k); } catch { return null; } };
  const put = (k, text) => { try { ls.setItem(k, text); return true; } catch { return false; } };
  const parse = text => { try { return JSON.parse(text); } catch { return null; } };
  const check = o => upgrade(o, ships), from = k => check(parse(raw(k)));
  const about = s => ({ chapter: s.story + 1, title: title(s.story), credits: s.credits || 0, at: s.at || 0 });
  const api = {
    check, parse: text => check(parse(text)),
    read: n => from(key(n)),
    // A slot is used, empty, or broken: something is there that cannot be read, and must not pass for empty
    list: () => SLOTS.map(n => {
      const text = raw(key(n)); if (text == null) return { n, used: false };
      const s = api.read(n); if (s) return { n, used: true, ...about(s) };
      const b = from(bak(n)); return { n, used: false, broken: parse(text)?.v > 2 ? 'newer' : 'damaged', backup: b && about(b) };
    }),
    last: () => { const n = parse(raw(LAST)); return SLOTS.includes(n) ? n : 1; },
    setLast: n => put(LAST, JSON.stringify(n)),
    recent() { const l = api.last(); return api.list().filter(s => s.used).sort((a, b) => b.at - a.at || (b.n === l) - (a.n === l) || a.n - b.n)[0]?.n || 0; },
    // Where a new game goes when the player was not asked: an empty slot, never a broken one while another will do
    free() { const l = api.list(); return l.find(s => !s.used && !s.broken)?.n || 0; },
    // False when the browser would not store it
    write(n, o) { const at = now(), ok = put(key(n), JSON.stringify({ ...o, at })); if (ok) wrote[n] = at; return ok; },
    // Another tab has saved to this slot since this one did
    stale: n => wrote[n] != null && (parse(raw(key(n)))?.at || 0) > wrote[n],
    // Called before a slot is played or replaced: what is readable becomes the backup, what is not is set aside
    keep(n) {
      const text = raw(key(n)); if (text == null) return;
      const s = api.read(n); wrote[n] = s?.at || 0; put(s ? bak(n) : hurt(n), text);
    },
    restore(n) { const text = raw(bak(n)); if (!check(parse(text))) return false; const was = raw(key(n)); if (was != null && !api.read(n)) put(hurt(n), was); return put(key(n), text); },
    // The single save from before slots existed goes to slot 1, if nothing at all is there
    migrate() { if (raw(key(1)) != null) return; const s = from(OLD); if (s) put(key(1), JSON.stringify(s)); },
  };
  return api;
}
