// A building or interior: fixed identity and collision, with library models
// streamed around it by placeAssets. Row and collision coordinates are world
// coordinates. Collision is the building's own and never waits for a model.
import { placeAssets } from './asset-places.js';
import { addProvider } from './world.js';
import { createMountScope } from './world-lifecycle.js';
import { isGalacticId } from './galactic-expansions.js';

const finite = (list, n) => Array.isArray(list) && list.length === n && list.every(Number.isFinite);

export function defineBuilding({ id, zone, at, y = 0, turn = 0, exterior = [], interior = [], interiorRange, collision = [] }) {
  const need = (test, what) => { if (!test) throw new Error(`Invalid building ${id}: ${what}`); };
  need(isGalacticId(id), 'id');
  need(typeof zone === 'string' && zone, 'zone');
  need(finite(at, 2) && Number.isFinite(y) && Number.isInteger(turn), 'placement');
  need(Array.isArray(exterior) && Array.isArray(interior) && exterior.length + interior.length, 'rows');
  need(!interior.length || interiorRange > 0, 'interior range');
  need(Array.isArray(collision) && collision.every(b => finite(b, 6) && b[0] < b[3] && b[1] < b[4] && b[2] < b[5]), 'collision');
  const rows = list => Object.freeze(list.map(row => {
    need(isGalacticId(row?.id) && finite(row.at, 2), 'row');
    return Object.freeze({ ...row, at: Object.freeze([...row.at]) });
  }));
  return Object.freeze({ id, zone, at: Object.freeze([...at]), y, turn, exterior: rows(exterior), interior: rows(interior),
    interiorRange, collision: Object.freeze(collision.map(b => Object.freeze([...b]))) });
}

// fallbacks maps a row's `fallback` key (default: its asset ID) to geometry the
// caller owns, shown whenever that row has no model. onMount(scene,row) styles
// an arrival; when(row) false releases a row at once.
export function mountBuilding(definition, { parent, scope, acquire, ground, manifest, provide = addProvider, quality,
  fallbacks = new Map(), onMount, when }) {
  const mount = scope ? scope.child(definition.id) : createMountScope(definition.id);
  const parts = [], shown = new Set();
  function streamed(row, range) {
    const key = row.fallback ?? row.id, stand = fallbacks.get(key);
    if (stand) {
      if (shown.has(key)) throw new Error(`Shared building fallback: ${key}`);
      shown.add(key);
      stand.visible = true;
    }
    return {
      ...row, solid: false, range,
      when: when || row.when ? () => (!row.when || row.when()) && (!when || when(row)) : undefined,
      onMount(scene) { onMount?.(scene, row); if (stand) stand.visible = false; },
      onRelease() { if (stand) stand.visible = true; },
    };
  }
  if (mount.open) {
    if (definition.collision.length) {
      const boxes = definition.collision.map(([x0, y0, z0, x1, y1, z1]) => ({ x0, y0, z0, x1, y1, z1 }));
      mount.own(provide(definition.zone, (x, z, r, out) => {
        for (const b of boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
      }));
    }
    const limit = definition.interiorRange;
    for (const rows of [
      definition.exterior.map(row => streamed(row, row.range)),
      definition.interior.map(row => streamed(row, Math.min(row.range ?? limit, limit))),
    ]) {
      if (!rows.length) continue;
      // Only pass what the caller set, so placeAssets keeps its own defaults.
      const options = Object.fromEntries(Object.entries({ ground, acquire, manifest, quality }).filter(([, v]) => v));
      parts.push(mount.own(placeAssets({ ...options, parent, zone: definition.zone, rows, provide })));
    }
  }
  return {
    definition,
    get mounted() { return mount.open ? parts.reduce((n, part) => n + part.mounted, 0) : 0; },
    get ready() { return Promise.all(parts.map(part => part.ready)).then(() => this.mounted); },
    update(dt, eye) { if (mount.open && eye) for (const part of parts) part.update(dt, eye); },
    dispose: () => mount.dispose(),
  };
}
