// Checkpoint factories shared by After the Fire and The City Beneath.
// Content uses the mission bag and G.api; no renderer or engine import.
import { G, V3 } from './core.js';
import { note } from './journal.js';

const v = p => V3(p.x, p.y, p.z);
export function campaignTools(H) {
  const { step, kill, choose, converse, toast } = H;
  const place = id => G.api.place(id);
  const at = (id, key = 'spawn') => Object.assign(() => {
    const p = place(id), q = p?.spots?.[key] || p?.pos;
    return q ? v(q) : null;
  }, { placeId: id });
  const door = id => () => {
    const p = place(id), q = p?.door?.front || place(p?.home)?.spots?.spawn;
    return q ? v(q) : null;
  };
  const named = (id, fallback) => () => {
    const p = G.api.npcPos(id);
    return p ? v(p) : at(fallback)();
  };
  const pos = f => f() || G.api.playerPos();
  const marker = (f, label) => () => {
    const rm = f.placeId && place(f.placeId), front = rm?.kind === 'campaign' && rm.door?.front;
    // Sealed rooms render far above their district. After Continue/death the
    // checkpoint is still live, but the player may need to enter again.
    if (front && G.api.dockedAt() !== rm.id) return { zone: 'city', pos: v(front), label: `Enter ${rm.name}`, entrance: rm.id };
    return { zone: 'city', pos: pos(f), label };
  };
  const ready = (f, r) => {
    const q = G.zone === 'city' && G.api.onFoot() && f();
    return !!q && G.api.playerPos().distanceTo(q) < r;
  };
  function use(text, f, label, act, { r = 3.4, done = () => false, hot = false } = {}) {
    return step(text, {
      cp: true, hot, marker: marker(f, label),
      tick(s, bag) {
        if (done()) return true;
        if (s.done || s.d.handle || !ready(f, 40) || H.uiOpen()) return false;
        s.d.handle = bag.interact({ zone: 'city', pos: pos(f), label, r, footOnly: true, f() {
          if (!s.done && !H.uiOpen() && ready(f, r + .5)) act(s);
        } });
        return false;
      },
    });
  }
  const listen = (f, who, line, reply = 'Go on', opts) => use(
    `Speak to ${who}`, f, `Talk to ${who}`, s => converse([[who, line, reply]], () => { s.done = true; }), opts,
  );
  const read = (text, f, label, line, saved, hot = false) => use(text, f, label, s => {
    if (saved) saved();
    note(line); toast(line, 'good'); s.done = true;
  }, { hot });
  const decide = (text, f, speaker, line, state, key, opts) => use(text, f, 'Decide', s => {
    choose(speaker, text, line, [...opts().map(o => ({
      t: o.label, note: o.note, off: o.off,
      f() { if (s.done || state()[key] != null || o.off) return; state()[key] = o.id; o.effect?.(); if (o.line) note(o.line); s.done = true; },
    })), { t: 'Not yet' }]);
  }, { done: () => state()[key] != null });
  const wait = (text, f, label, test, opts = {}) => step(text, {
    cp: true, marker: marker(f, label), tick: () => G.zone === 'city' && !!test(),
    ...opts,
  });
  const enter = (id, title) => wait(`Enter ${title}`, door(id), title, () => G.api.dockedAt() === id);
  // Orthogonal offsets, then clear walk nodes from the real place if present.
  // For authored rooms the points are explicitly inside the encounter area.
  function stations(id, f, n, slots = null) {
    if (slots) return slots.map(k => pos(at(id, k)));
    const q = pos(f), room = place(id);
    const nodes = (room?.nodes || []).filter(([x, y, z]) => Math.abs(y - q.y) < 2 && Math.hypot(x - q.x, z - q.z) > 4 && Math.hypot(x - q.x, z - q.z) < 16)
      .sort((a, b) => Math.hypot(a[0] - q.x, a[2] - q.z) - Math.hypot(b[0] - q.x, b[2] - q.z));
    const found = [];
    for (const xyz of nodes) if (found.every(p => Math.hypot(p.x - xyz[0], p.z - xyz[2]) > 2.5)) { found.push(V3(...xyz)); if (found.length >= n) break; }
    for (let i = found.length; i < n; i++) found.push(V3(q.x + Math.cos(i * 2) * 4, q.y, q.z + Math.sin(i * 2) * 4));
    return found;
  }
  function fight(text, id, f, enemies, opts = {}) {
    // kill's removed-entity guard handles zone departure. Gate approach and
    // completion to the local footprint, so passing in a ship cannot clear it.
    const k = kill(text, { cp: true, hot: true, zone: 'city', at: () => pos(f), range: 26, label: opts.label || 'Hostiles', marker: marker(f, opts.label || 'Hostiles'),
      spawn(b) {
        opts.open?.();
        if (opts.ally) {
          const q = G.api.playerPos(), ring = stations(id, () => q, 1);
          b.troops([opts.ally], 'kindling', ring, { alert: true, escort: true });
        }
        return b.troops(enemies, opts.faction || 'dominion', stations(id, f, enemies.length, opts.slots), opts.name ? { name: opts.name } : undefined);
      },
    });
    const tick = k.tick;
    k.tick = dt => {
      if (opts.skip?.()) return true;
      if (!ready(f, 42)) { if (k.d.foes) { k.end(); k.d.foes = null; } return false; }
      if (!k.d.foes && !ready(f, 26)) return false;
      if (!tick(dt)) return false;
      opts.complete?.(); return true;
    };
    return k;
  }
  // Detect actual successful cast cooldowns without consuming input or
  // introducing new controls. A no-target Pull uses the engine's short
  // cooldown and spends no focus, so a puzzle consumes its normal cost.
  function resonance(text, f, verb, state, key, line) {
    return step(text, {
      cp: true, marker: marker(f, verb === 'push' ? 'Push: sounding plate' : 'Pull: counterweight'),
      start(s) { s.d.cd = G.player?.[verb + 'Cd'] || 0; },
      tick(s) {
        if (state()[key] === 1) return true;
        const p = G.player, cd = p?.[verb + 'Cd'] || 0, fresh = cd > s.d.cd + .14; s.d.cd = cd;
        if (!fresh || !G.flags.hush || H.uiOpen() || !p?.alive || !ready(f, 13)) return false;
        const q = pos(f), me = G.api.playerPos(), dx = q.x - me.x, dz = q.z - me.z, d = Math.hypot(dx, dz);
        if (d < 1 || Math.abs(q.y - me.y) > 3.2 || (-Math.sin(p.camYaw) * dx - Math.cos(p.camYaw) * dz) < .8 * d) return false;
        if (verb === 'pull' && cd < .5) {
          if (p.focus < 25) { toast('The counterweight needs 25 focus. Let your breath settle.'); return false; }
          p.focus -= 25; p.pullCd = s.d.cd = 1.5;
        }
        state()[key] = 1; note(line); toast(line, 'good'); return true;
      },
    });
  }
  return { at, named, door, use, pos, marker, listen, read, decide, wait, enter, fight, resonance, ready };
}
