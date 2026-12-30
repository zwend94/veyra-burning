// The one route between zones. Code is prepared before the old world is
// touched, and a destination that fails to load returns the player to the
// world they left. Presentation and gameplay cleanup are supplied as hooks.
import { zoneFor, prepareZone } from './universe.js';

export function createZoneSession({ state, hooks, onError = () => {}, describe = zoneFor, prepare = prepareZone, clock = () => performance.now(), cooldown = 8000 }) {
  const blocked = new Map();
  let turn = 0;                      // every arrival outdates requests still waiting

  function arrive(z, changed) {
    const zone = describe(z);
    state.zone = z;
    hooks.mount(z, zone);
    if (changed) zone?.load?.();
    zone?.refresh?.();
    hooks.settled(z, changed);
  }
  // Immediate. The destination must be prepared.
  function enter(z) {
    const from = state.zone, changed = from !== z;
    turn++;
    if (!changed) return arrive(z, false);
    hooks.depart(from);
    describe(from)?.unload?.();
    try { arrive(z, true); } catch (error) {
      try { describe(z)?.unload?.(); } catch (cleanup) { onError(z, cleanup, true); }
      arrive(from, true);
      throw error;
    }
  }
  // Run now if the code is present, otherwise when it arrives and the
  // request still stands. Resolves to what run returned, or false.
  function whenReady(z, run, { valid = () => true, failed } = {}) {
    const pending = prepare(z);
    if (!pending) return run();
    const from = state.zone, asked = turn;
    return pending.then(
      () => state.zone === from && turn === asked && valid() ? run() : false,
      error => { onError(z, error); failed?.(error); return false; });
  }
  function block(z, error) { blocked.set(z, clock() + cooldown); onError(z, error); }
  return Object.freeze({
    enter, whenReady, block,
    request: (z, options) => whenReady(z, () => enter(z), options),
    // For callers that hold their own fade or crossing lock while they wait.
    async prepare(z) {
      const pending = prepare(z);
      if (!pending) return true;
      try { await pending; return true; } catch (error) { block(z, error); return false; }
    },
    blocked: z => clock() < (blocked.get(z) ?? 0),
  });
}
