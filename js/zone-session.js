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
    // A cleanup fault is reported; it must not strand the player here.
    try { describe(from)?.unload?.(); } catch (error) { onError(from, error, true); }
    try { arrive(z, true); } catch (error) {
      // The destination may already own hook resources even when its load
      // never completed. Depart while it still owns state, just as on a
      // normal transition, before unloading its runtime and recovering.
      if (state.zone === z) {
        try { hooks.depart(z); } catch (cleanup) { onError(z, cleanup, true); }
      }
      try { describe(z)?.unload?.(); } catch (cleanup) { onError(z, cleanup, true); }
      arrive(from, true);
      throw error;
    }
  }
  // Run now if the code is present, otherwise when it arrives and the
  // request still stands. Resolves to what run returned, or false. failed()
  // handles a fault in the code or in run; without it a fault in run throws.
  function whenReady(z, run, { valid = () => true, failed } = {}) {
    const attempt = () => {
      try { return run(); } catch (error) {
        onError(z, error);
        if (!failed) throw error;
        failed(error); return false;
      }
    };
    const from = state.zone, asked = turn;
    const current = () => state.zone === from && turn === asked && valid();
    const pending = prepare(z);
    if (!pending) return current() ? attempt() : false;
    return pending.then(
      () => current() ? attempt() : false,
      error => {
        if (!current()) return false;
        onError(z, error); failed?.(error); return false;
      });
  }
  async function waitFor(z, pending, { limit = 15000 } = {}) {
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error(`${z} took too long to load`)), limit); });
    try { await Promise.race([pending, late]); return true; } catch (error) { block(z, error); return false; } finally { clearTimeout(timer); }
  }
  function block(z, error) { blocked.set(z, clock() + cooldown); onError(z, error); }
  return Object.freeze({
    enter, whenReady, block,
    request: (z, options) => whenReady(z, () => enter(z), options),
    // For callers that hold their own fade or crossing lock while they wait.
    // True at once when the code is present, otherwise a promise of success.
    prepare(z, options) {
      const pending = prepare(z);
      return pending ? waitFor(z, pending, options) : true;
    },
    blocked: z => clock() < (blocked.get(z) ?? 0),
  });
}
