// Shared equipment customization service. Generic by design: it imports nothing
// from rendering, campaign or any one equipment category. A category (blade hue,
// armor dye, ship livery...) supplies a declarative catalog; the persistent state
// is a plain table {owned: [ids], selected: id} that its owner keeps in G.flags.
// Ownership of equipment itself stays in the inventory (rpg.js); this service
// only decides what a cosmetic or modification option costs, whether it fits,
// and applies a purchase or reward exactly once.

const bad = (id, why) => { throw new Error(`workshop catalog ${id}: ${why}`); };

// rows: [{id, name, fits?: {slot?, tags?}, req?: {level?, flag?}, cost?: {credits?, mats?}, ...cosmetic data}]
export function defineCatalog(id, rows, { free } = {}) {
  const by = new Map();
  for (const r of rows) {
    if (!r || typeof r.id !== 'string' || !r.id || by.has(r.id)) bad(id, `bad or duplicate id ${r?.id}`);
    by.set(r.id, Object.freeze({ ...r }));
  }
  if (free != null && !by.has(free)) bad(id, `free option ${free} is not defined`);
  return Object.freeze({ id, free: free ?? null, rows: Object.freeze([...by.values()]), get: k => by.get(k) || null, has: k => by.has(k) });
}

// A save's table, repaired: unknown ids dropped, the free option always owned,
// selection always an owned option. Safe on missing or hostile input.
export function normalize(catalog, table) {
  const t = table && typeof table === 'object' && !Array.isArray(table) ? table : {};
  const owned = [...new Set([...(catalog.free ? [catalog.free] : []), ...(Array.isArray(t.owned) ? t.owned : []).filter(k => typeof k === 'string' && catalog.has(k))])];
  return { owned, selected: owned.includes(t.selected) ? t.selected : catalog.free ?? owned[0] ?? null };
}

// Compatibility: an option fits a target ({slot, tags}) when every declared
// constraint holds. No declaration means it fits anything.
export function fits(def, target = {}) {
  const f = def.fits; if (!f) return true;
  if (f.slot && ![].concat(f.slot).includes(target.slot)) return false;
  if (f.tags && !f.tags.every(t => target.tags?.includes(t))) return false;
  return true;
}

const unmet = (req, ctx) => !req ? '' : req.level > (ctx.level || 0) ? 'Level ' + req.level : req.flag && !ctx.flags?.[req.flag] ? 'Not yet unlocked' : '';
// What would it do? Never mutates. wallet: {credits, cargo}; cost overrides def.cost.
export function quote(catalog, state, id, { wallet = {}, target, ctx = {}, cost } = {}) {
  const def = catalog.get(id), no = why => ({ ok: false, why, def });
  if (!def) return no('Unknown option');
  if (state.owned.includes(id)) return no('Already owned');
  if (!fits(def, target)) return no('Does not fit this equipment');
  const locked = unmet(def.req, ctx); if (locked) return no(locked);
  const c = cost || def.cost || {}, mats = c.mats || {}, credits = c.credits || 0;
  for (const [k, n] of Object.entries(mats)) if ((wallet.cargo?.[k] || 0) < n) return no('Needs ' + n + ' ' + k);
  if ((wallet.credits || 0) < credits) return no('Not enough credits');
  return { ok: true, why: '', def, credits, mats };
}
// Atomic: everything is validated before anything changes, and an owned option
// is rejected before any charge, so a repeated click or replayed reward never pays twice.
export function purchase(catalog, state, id, opts = {}) {
  const q = quote(catalog, state, id, opts); if (!q.ok) return q;
  const w = opts.wallet || {};
  w.credits = (w.credits || 0) - q.credits;
  for (const [k, n] of Object.entries(q.mats)) if (!(w.cargo[k] -= n)) delete w.cargo[k];
  state.owned.push(id); return q;
}
// A reward: idempotent, free, ignores requirements. Returns true only the first time.
export function grant(catalog, state, id) {
  if (!catalog.has(id) || state.owned.includes(id)) return false;
  state.owned.push(id); return true;
}
export function select(catalog, state, id) {
  if (!catalog.has(id) || !state.owned.includes(id)) return false;
  state.selected = id; return true;
}
