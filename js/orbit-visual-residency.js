// Presentation-only lifecycle for static external orbital hulls. A world may
// still request its hulls while a private capital deck suppresses their meshes.
// No orbit/group/anchor/collision/mission state belongs to this controller.
import { createMountScope } from './world-lifecycle.js';

const suspended = new Set(), requested = new Map();

function owners(zone) {
  let rows = requested.get(zone);
  if (!rows) requested.set(zone, rows = new Set());
  return rows;
}

// Set before mounting (including a late load). Restore atomically: if one
// deterministic builder fails, return all owners to their suspended state;
// the caller may retry the normal visual transition without a partial scene.
export function setOrbitVisualSuspended(zone, value) {
  value = !!value;
  if (suspended.has(zone) === value) return;
  const rows = [...(requested.get(zone) || [])];
  if (value) {
    suspended.add(zone);
    for (const row of rows) row.suspend();
    return;
  }
  suspended.delete(zone);
  try {
    for (const row of rows) row.resume();
  } catch (error) {
    suspended.add(zone);
    for (const row of rows) row.suspend();
    throw error;
  }
}

export function createOrbitVisualResidency({ zone, name, mount }) {
  if (typeof zone !== 'string' || !zone || typeof mount !== 'function') throw new TypeError('Invalid orbit visual owner');
  let scope = null, wants = false;
  function resume() {
    if (!wants || scope || suspended.has(zone)) return;
    const next = createMountScope(name);
    try { mount(next); scope = next; }
    catch (error) { next.dispose(); throw error; }
  }
  function suspend() {
    const previous = scope;
    scope = null;
    previous?.dispose();
  }
  const row = { resume, suspend };
  function unload() {
    wants = false;
    const rows = requested.get(zone);
    rows?.delete(row);
    if (!rows?.size) requested.delete(zone);
    suspend();
  }
  return Object.freeze({
    get mounted() { return !!scope; },
    get requested() { return wants; },
    get suspended() { return suspended.has(zone); },
    load() {
      if (wants) return;
      wants = true;
      owners(zone).add(row);
      try { resume(); }
      catch (error) { unload(); throw error; }
    },
    unload,
  });
}
