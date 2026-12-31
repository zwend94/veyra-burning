// Mission hooks for any job that works inside accessible towers (docs/TOWERS.md): infiltration, investigation,
// diplomacy, rescue, elimination, defence, commerce and rooftop extraction. Each returns an ordinary mission step
// (missions.js step factory), so markers, checkpoints, the journal and death rewind are the native ones. Floors are
// built and thrown away as the walker moves, so anything a step puts on a floor is put back when the floor returns.
import { G, V3 } from './core.js';
import { itemCount } from './rpg.js';
import { floorRoom, isOpen } from './tower-scenes.js';
import { TOWERS, FLOORS, towersOf, roofY } from './tower-plan.js';

export const onFloor = floorId => floorRoom()?.towerFloor === floorId;
export const spotOn = (floorId, spot) => (onFloor(floorId) ? floorRoom().spots[spot] || null : null);
export const nearSpot = (floorId, spot, r = 2.5) => { const s = spotOn(floorId, spot), p = G.player.pos; return !!s && Math.hypot(p.x - s.x, p.z - s.z) < r; };
export function onRoof(towerId) {
  const t = TOWERS.get(towerId), p = G.player.body.p;
  return !floorRoom() && Math.abs(p.y - roofY(t)) < 3 && Math.abs(p.x - t.x) < t.w / 2 + 1 && Math.abs(p.z - t.z) < t.d / 2 + 1;
}

// the next thing to walk towards: the spot on this floor, else the lift that leads on, else the street door
export function guide(floorId, spot = 'spawn') {
  const name = FLOORS.get(floorId).name, rm = floorRoom();
  if (rm?.towerFloor === floorId) return { zone: 'city', pos: rm.spots[spot] || rm.spots.spawn, label: name };
  const want = towersOf(floorId);
  if (rm) {
    const here = towersOf(rm.towerFloor), direct = here.find(t => want.includes(t)), via = direct || here[0];
    const lift = id => ({ zone: 'city', pos: rm.spots['lift:' + via.id], label: 'Lift: ' + FLOORS.get(id).name });
    if (direct) return lift(floorId);
    // A lift in one tower cannot select the other tower's private floors. Use an unlocked shared floor or go by the street.
    const shared = via.floors.find(id => isOpen(id) && towersOf(id).some(t => want.includes(t)));
    if (shared) return lift(shared);
    if (rm.towerFloor === via.lobby && rm.spots.street) return { zone: 'city', pos: rm.spots.street, label: 'Exit to Legation Terraces' };
    return lift(via.lobby);
  }
  const t = want.find(k => isOpen(k.lobby)) || TOWERS.get('standing');
  if (onRoof(want[0].id)) return { zone: 'city', pos: V3(want[0].x + 6, roofY(want[0]), want[0].z + 13), label: 'Lift: ' + name };
  return { zone: 'city', pos: V3(t.door.front.x, t.door.front.y, t.door.front.z), label: t.name };
}

export function createTowerOps({ step }) {
  // The primitive: interaction points that exist whenever the walker is on the floor, until done() holds.
  // points: [{ spot, label, r, show?(), f() }]; o.aim(): which spot the marker points at
  function at(text, floor, points, done, o = {}) {
    const clear = s => { for (const h of s.d.handles || []) h.remove(); s.d.handles = null; s.d.rm = null; };
    const s = step(text, {
      ...o,
      marker: q => guide(floor, o.aim?.() ?? points.find(p => !p.show || p.show())?.spot),
      tick: (q, b, dt) => {
        const rm = floorRoom();
        if (q.d.rm && q.d.rm !== rm) clear(q);
        if (rm?.towerFloor === floor && !q.d.rm) {
          q.d.rm = rm;
          q.d.handles = points.map(p => {
            const pos = rm.spots[p.spot], h = b.interact({ zone: 'city', pos, r: p.r || 2.2, label: p.label, first: true, f: () => p.f(q) }); // ahead of the building's own prompt on the same spot
            h.home = pos; return h;
          });
        }
        q.d.handles?.forEach((h, i) => { const p = points[i]; h.pos.y = !p.show || p.show() ? h.home.y : -9999; });
        o.tick?.(q, b, dt);
        return !!done(q);
      },
    });
    const end = s.end; s.end = () => { s.d && clear(s); end(); };
    return s;
  }

  // Infiltration: be on a floor, at a spot. o.done overrides for passes and gates
  const infiltrate = (text, floor, spot, o = {}) => at(text, floor, [], () => (o.done ? o.done() : nearSpot(floor, spot, o.r || 2.6)), { aim: () => spot, ...o });
  // Investigation: search every point; got(i) and keep(i) let the caller persist what was found
  const investigate = (text, floor, finds, o = {}) => {
    let got = new Set();
    const found = i => got.has(i) || !!o.got?.(i);
    return at(text, floor, finds.map((f, i) => ({ spot: f.spot, label: f.label, show: () => !found(i), f: () => { got.add(i); o.keep?.(i); f.f?.(); } })),
      () => finds.every((_, i) => found(i)), { sub: () => `${finds.filter((_, i) => found(i)).length} of ${finds.length}`, ...o, start: () => { got = new Set(); } });
  };
  // Diplomacy and rescue: speak or act at a spot until done() holds; open() presents the choice
  const parley = (text, floor, spot, { label, open, done, ...o }) => at(text, floor, [{ spot, label, f: open }], done, o);
  // Rescue is a parley that ends with someone let out; the caller opens the gate in open()
  const rescue = parley;
  // Commerce: use the existing shop and require the actual item in the pack, not merely an open counter.
  const trade = (text, floor, spot, { label, merchant, item, ...o }) =>
    at(text, floor, [{ spot, label, f: () => G.api.shop(merchant) }], () => !!item && itemCount(item) > 0, o);

  // troops that live only while their floor does; a floor left mid-fight gets them back on return
  function crowd(text, floor, spots, looks, o, done) {
    const clear = (s, b) => { b.clear(); s.d.foes = null; s.d.rm = null; };
    return step(text, {
      ...o,
      marker: () => guide(floor, spots[0]),
      tick: (s, b, dt) => {
        const rm = floorRoom();
        if (s.d.rm && s.d.rm !== rm) clear(s, b);
        if (rm?.towerFloor === floor && !s.d.rm) { s.d.rm = rm; s.d.wave = 0; s.d.left = o.seconds || 0; s.d.foes = []; }
        if (!s.d.rm) return false;
        return done(s, b, dt, () => {
          const pts = spots.map(n => rm.spots[n]).filter(Boolean);
          s.d.foes.push(...b.troops(looks, 'dominion', pts.map(p => ({ x: p.x, y: p.y, z: p.z }))));
          s.d.wave++;
        });
      },
    });
  }
  const downed = list => list.every(e => !e.alive);
  // Assassination and clearance: everyone spawned at the spots goes down
  const eliminate = (text, floor, spots, looks, o = {}) => crowd(text, floor, spots, looks, o, (s, b, dt, spawn) => {
    if (!s.d.wave) spawn();
    return downed(s.d.foes);
  });
  // Defence: hold the floor through a number of waves
  const defend = (text, floor, spots, looks, { waves = 2, ...o } = {}) => crowd(text, floor, spots, looks,
    { sub: s => (s.d.wave ? `Wave ${s.d.wave} of ${waves}` : ''), ...o }, (s, b, dt, spawn) => {
      if (!s.d.foes.length || (s.d.wave < waves && downed(s.d.foes))) spawn();
      return s.d.wave >= waves && downed(s.d.foes);
    });

  // Rooftop extraction: reach the pad, call the craft down, hold until aboard, then get clear
  function board(text, towerId, { troops = [], ...o } = {}) {
    const t = TOWERS.get(towerId), y = roofY(t);
    return step(text, {
      cp: true, ...o,
      marker: s => (onRoof(towerId) || G.mode === 'fly' ? { zone: 'city', pos: V3(t.x - 2, y, t.z - 6), label: 'Roof landing' } : { ...guide(t.floors.at(-1), 'spawn'), label: 'Lift to the roof' }),
      tick: (s, b, dt) => {
        if (G.mode === 'fly' && G.veh) return true;
        if (!onRoof(towerId)) return false;
        if (!s.d.called) {
          s.d.called = G.api.flyIn(t.x - 2, y, t.z - 6);
          // the squad comes up at the far end of the roof, well clear of where the walker steps out
          if (s.d.called && troops.length) b.troops(troops, 'dominion', troops.map((_, i) => ({ x: t.x - 9 + i * 6, y, z: t.z - t.d / 2 + 2 })));
        }
        return false;
      },
    });
  }
  const clearAway = (text, towerId, o = {}) => {
    const t = TOWERS.get(towerId), far = () => G.mode === 'fly' && Math.hypot(G.player.pos.x - t.x, G.player.pos.z - t.z) > (o.range || 220);
    return step(text, { marker: () => null, sub: () => 'Fly out past the quarter', tick: far, ...o });
  };

  return { at, infiltrate, investigate, parley, rescue, trade, eliminate, defend, board, clearAway };
}
