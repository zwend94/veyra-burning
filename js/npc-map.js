// The map reads the same positions and availability as interaction. These are
// views of the mounted world, never saved and never used to spawn a character.
const personPrompt = /^(?:Talk to|Speak (?:to|with)) (.+)$/i;
const keyFor = name => name.normalize('NFKC').toLowerCase().trim();
const finite = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);

export function resolveNpcLocations({ zone, named, handles, places, shopkeepers, identity = () => null, crew, representatives, activeCompanion }) {
  const contacts = new Map();
  const put = row => {
    if (!row.name || !finite(row.pos)) return;
    const key = keyFor(row.name), prev = contacts.get(key);
    // Newer mounted contacts can replace a shop counter location. A central
    // character's live position wins over a second prompt for that person.
    if (!prev || row.priority > prev.priority) contacts.set(key, row);
  };
  const absent = new Set();
  const namedName = (id, n) => n.name === id || !n.name ? identity(id)?.name || n.name : n.name;
  for (const [id, n] of Object.entries(named)) {
    if (n.hidden || n.down || n.alive === false || id === activeCompanion) {
      for (const name of [n.name, identity(id)?.name]) if (name) absent.add(keyFor(name));
    }
  }
  for (const m of shopkeepers) {
    put({ ...m, priority: 1 });
  }
  for (const p of places) {
    if (p.zone !== zone) continue;
    for (const q of p.people || []) {
      if (!q.stationary || !q.name || !q.job || q.down || q.in) continue;
      put({ id: q.merchant || q.name, name: q.name, role: q.job, location: p.name, pos: q, priority: 2 });
    }
  }
  for (const h of handles) {
    const meta = h.mapNpc;
    if (meta === false || (meta?.zone ?? h.zone) !== zone || !finite(h.pos)) continue;
    // Authored dialogue predates map metadata. Its prompt identifies the
    // contact, and its current position and zone govern movement and access.
    const promptName = typeof h.label === 'string' && personPrompt.exec(h.label)?.[1]?.split(' · ')[0].trim();
    const name = meta?.name || (promptName && /^\p{Lu}/u.test(promptName) ? promptName : null);
    if (!name || absent.has(keyFor(name))) continue;
    const role = meta?.role || contacts.get(keyFor(name))?.role || 'Local contact';
    put({ id: meta?.id || name, name, role,
      location: meta?.location, pos: h.pos, priority: meta ? 4 : 3 });
  }
  for (const [id, n] of Object.entries(named)) {
    const name = namedName(id, n);
    if (n.zone !== zone || !name || absent.has(keyFor(name))) continue;
    const shop = shopkeepers.find(m => m.id === id);
    const roles = [n.role || identity(id)?.role, representatives[id], shop?.role, crew.includes(id) && 'Potential companion'].filter(Boolean);
    put({ id, name, role: roles.join(' · ') || 'Named contact', location: shop?.location, pos: n.pos, priority: 5 });
  }
  const byId = new Map();
  for (const n of contacts.values()) {
    if (!absent.has(keyFor(n.name)) && (!byId.has(n.id) || byId.get(n.id).priority < n.priority)) byId.set(n.id, n);
  }
  return [...byId.values()];
}

export function npcChartRows(contacts, { project, locationAt, player, zoneName, missionPins }) {
  return contacts.map(n => {
    const q = project(n.pos);
    const site = q.indoors || locationAt(n.pos)?.name || zoneName;
    const location = n.location && n.location !== site ? n.location + ' · ' + site : site;
    const mission = missionPins.find(m => {
      if (m.giver) return m.giver === n.id || m.giverName && keyFor(m.giverName) === keyFor(n.name);
      // City interiors share a chart anchor at their street door. Match
      // actual world positions so one mission doesn't label every resident.
      const p = m.worldPos || m;
      return Math.hypot(p.x - n.pos.x, p.y - n.pos.y, p.z - n.pos.z) < 2;
    });
    const status = { offer: 'Quest available', turnin: 'Ready to report', active: 'Current objective' }[mission?.role];
    return { id: 'npc:' + n.id, kind: 'npc', name: n.name, what: n.role, location, status,
      blurb: [location, status].filter(Boolean).join(' · '), x: q.x, y: q.y, z: q.z, layer: q.layer,
      dist: Math.hypot(n.pos.x - player.x, n.pos.y - player.y, n.pos.z - player.z) };
  }).sort((a, b) => a.dist - b.dist || a.name.localeCompare(b.name));
}

// At most eight people on the dial. A floor or a ship deck can be directly
// above the player's position, so the vertical limit is tighter than radar.
export function nearbyNpcs(contacts, player, range) {
  const local = [], limit = range * range;
  for (const { pos } of contacts) {
    if (Math.abs(pos.y - player.y) > 4) continue;
    const d = (pos.x - player.x) ** 2 + (pos.z - player.z) ** 2;
    if (d >= limit) continue;
    local.push({ pos, d });
  }
  local.sort((a, b) => a.d - b.d);
  const nearby = [], gap = (range * .16) ** 2;
  for (const candidate of local) {
    const { x, z } = candidate.pos;
    if (nearby.some(({ pos }) => (pos.x - x) ** 2 + (pos.z - z) ** 2 < gap)) continue;
    nearby.push(candidate);
    if (nearby.length === 8) break;
  }
  return nearby;
}
