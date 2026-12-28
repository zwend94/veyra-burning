// Additional Listener disciplines: one source of skill metadata, costs and
// effects. All operate on transient runtime entities; Format-2 stores ranks
// via the existing RPG serializer, never timers or target references.
const discipline = (id, name, desc, level, req, max, cost, cd, sound, side) =>
  Object.freeze({ id, name, desc, level, req, max, cost, cd, sound, side });
export const DISCIPLINES = Object.freeze([
  discipline('quickstep', 'Borrowed Stride', 'For a few seconds, walk and run faster. Aim does not change.', 4, ['leap'], 3, 22, 15, 'pull'),
  discipline('drift', 'The Falling Thread', 'For a few seconds, check your descent. It cannot lift you or pass through a roof.', 5, ['leap'], 3, 25, 16, 'slow'),
  discipline('interval', 'Closed Interval', 'Interrupt one hostile listener or machine within earshot without quieting its mind.', 7, ['slow'], 3, 28, 12, 'slow', 'calm'),
  discipline('shelter', 'The Impatient Shelter', 'Briefly take less harm while exposed. Does not replace a Quiet Shell.', 8, ['well'], 3, 34, 18, 'ward', 'fury'),
  discipline('yield', 'Make Room', 'Create space with non-damaging displacement where footing permits. It does not pass through walls.', 9, ['push'], 3, 36, 14, 'push', 'fury'),
  discipline('share', 'Lend a Breath', 'Lend your own health to a hurt nearby Kindling ally. You cannot give your last breath.', 8, ['mend'], 3, 16, 12, 'mend', 'calm'),
  discipline('reclaim', 'The Returned Margin', 'Dissolve your existing Quiet Shell and recover some focus. Gives back less than it took.', 10, ['ward'], 3, 8, 18, 'sense'),
  discipline('quench', 'Cool the Hand', 'Quiet your held weapon’s accumulating heat. No ammunition, charge or health is created.', 5, ['well'], 3, 23, 15, 'ward'),
  discipline('recoverstep', 'Remember the Step', 'Recover an exhausted dodge before its normal rest. Only while on the ground and not already dodging.', 6, ['leap'], 3, 18, 16, 'pull'),
]);
export const DISCIPLINE_BY_ID = Object.freeze(Object.fromEntries(DISCIPLINES.map(d => [d.id, d])));

// Numbers are game-device units, not a model of real physical motion.
// Caps apply to all ranks; these powers never allocate persistent actors.
export const createDisciplineTimers = () => ({ quickstep: 0, drift: 0, shelter: 0 });
export function clearDisciplineTimers(t) { for (const id of Object.keys(t)) t[id] = 0; }
export function advanceDisciplineTimers(t, dt, enabled) {
  for (const id of Object.keys(t)) t[id] = enabled(id) ? Math.max(0, t[id] - dt) : 0;
}
export const strideFactor = (t, rank) => t.quickstep > 0 ? 1.20 + .10 * rank : 1;
export const descentFloor = (t, rank) => t.drift > 0 ? -8 + 1.1 * rank : -48;
export const unshieldedFactor = (t, rank) => t.shelter > 0 ? 1 - (.15 + .075 * rank) : 1;

// The preparation phase does not mutate actors. Callers pay the existing focus
// cost and commit cooldowns only when preparation returns an operation.
export function prepareDiscipline(id, level, c) {
  const P = c.player, t = c.timers, r = Math.min(3, Math.max(1, level || 1));
  const result = (apply, color, radius = 2.4, label) => () => { apply(); c.feedback(color, radius, label); };
  switch (id) {
    case 'quickstep': return result(() => { t.quickstep = 3 + r; }, 0xbfe6f2, 2.1, 'Borrowed Stride');
    case 'drift': return result(() => { t.drift = 3 + r; }, 0xc9a8ff, 2.8, 'The Falling Thread');
    case 'shelter':
      if (P.ward > 0) return c.no('A shell already holds your attention');
      return result(() => { t.shelter = 2 + r; }, 0xd99c8c, 2.2, 'The Impatient Shelter');
    case 'interval': {
      const e = c.forward()[0]?.e;
      if (!e) return c.no('Nothing within earshot');
      return result(() => c.interrupt(e, e.duel ? .55 : 1.15 + .55 * r), 0x8ff0d0, 2.8, 'Closed Interval');
    }
    case 'yield': {
      const list = c.nearHostiles(5 + r);
      if (!list.length) return c.no('No pressure nearby');
      return result(() => { for (const e of list) c.makeRoom(e, 1 + .25 * r); }, 0xffb347, 5 + r, 'Make Room');
    }
    case 'share': {
      if (P.hp <= 15) return c.no('Keep what breath you have left');
      const allies = c.nearAllies(9).filter(e => e.hull < e.hullMax).sort((a, b) => a.hull / a.hullMax - b.hull / b.hullMax);
      const e = allies[0]; if (!e) return c.no('No wounded ally within earshot');
      const amount = Math.min(P.hp - 15, e.hullMax - e.hull, 8 + r * 4);
      if (!(amount > 0)) return c.no('Nothing to lend');
      return result(() => { P.hp -= amount; e.hull += amount; c.flashAt(e, 0x8ff0a8); }, 0x8ff0a8, 2.1, 'Lend a Breath');
    }
    case 'reclaim': {
      if (!(P.ward > 0) || P.focus >= P.focusMax) return c.no('No margin to reclaim');
      // Ward is spent in its entirety. Cap recovery below the ordinary
      // casting cost of a fresh Quiet Shell, including discounted costs.
      const returned = Math.min(12 + r * 3, P.ward * .3, c.shellCost * .5);
      if (!(returned > 0)) return c.no('No margin to reclaim');
      return result(() => { c.releaseShell(); P.focus = Math.min(P.focusMax, P.focus + returned); }, 0x8fe8ff, 2.5, 'The Returned Margin');
    }
    case 'quench':
      if (!(P.energy > .15 || P.hot)) return c.no('The instrument is already cool');
      return result(() => { P.energy = Math.max(0, P.energy - (.35 + .15 * r)); if (P.energy < .35) P.hot = false; }, 0xbfe6f2, 1.6, 'Cool the Hand');
    case 'recoverstep':
      if (!P.body.ground || (P.dodge || 0) > 0 || !((P.dcd || 0) > .08)) return c.no('Finish this step before recalling another');
      return result(() => { P.dcd = Math.max(0, P.dcd - (.45 + .3 * r)); }, 0xc9a8ff, 1.9, 'Remember the Step');
    default: return null;
  }
}
