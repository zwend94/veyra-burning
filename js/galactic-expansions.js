// Manifest-only release gates. Base-game boot does not import this module.
export const EXPANSION_STATES = Object.freeze([
  'concept', 'planned', 'registered', 'in-development', 'integrated',
  'verified', 'release-candidate', 'released', 'disabled',
]);

export const isGalacticId = value => typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80;
export const isRecord = value => value != null && Object.getPrototypeOf(value) === Object.prototype;
const whole = value => Number.isSafeInteger(value) && value >= 0;
const version = value => typeof value === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)
  && value.split('.').map(Number).every(whole);
export const withinEra = (start, end, year) => Number.isSafeInteger(year) && year >= start && year <= end;
const compare = (a, b) => {
  const to = b.split('.').map(Number);
  return a.split('.').map((part, i) => Number(part) - to[i]).find(Boolean) ?? 0;
};
const range = value => isRecord(value) && version(value.min) && version(value.before) && compare(value.min, value.before) < 0;
const matches = (value, bounds) => version(value) && compare(value, bounds.min) >= 0 && compare(value, bounds.before) < 0;
const identifiers = list => Array.isArray(list) && list.every(isGalacticId) && new Set(list).size === list.length;
const requirements = list => Array.isArray(list) && list.every(r => isRecord(r) && isGalacticId(r.id) && range(r.range))
  && new Set(list.map(r => r.id)).size === list.length;

export function copyManifest(value) {
  const copy = structuredClone(value);
  const visited = new WeakSet();
  function freeze(item) {
    if (item && typeof item === 'object' && !visited.has(item)) {
      visited.add(item);
      for (const child of Object.values(item)) freeze(child);
      Object.freeze(item);
    }
    return item;
  }
  return freeze(copy);
}

export function indexManifests(list, kind) {
  const indexed = new Map();
  for (const item of list) {
    if (!isRecord(item) || !isGalacticId(item.id) || indexed.has(item.id)) {
      throw new Error(`Invalid or duplicate ${kind} ID: ${item?.id}`);
    }
    indexed.set(item.id, copyManifest(item));
  }
  return indexed;
}

export function validateDependencies(records, getDependencies, kind) {
  const done = new Set();
  const visiting = new Set();
  function visit(id) {
    if (done.has(id)) return;
    if (visiting.has(id)) throw new Error(`Cyclic ${kind} dependency: ${id}`);
    if (!records.has(id)) throw new Error(`Missing ${kind} dependency: ${id}`);
    visiting.add(id);
    for (const dependency of getDependencies(records.get(id))) visit(dependency);
    visiting.delete(id);
    done.add(id);
  }
  for (const id of records.keys()) visit(id);
}

// The release policy is supplied by the build/integration caller, never by a save.
export function createExpansionRegistry(manifests, policy = {}) {
  const packs = indexManifests(manifests, 'expansion');
  const owned = new Map();
  for (const pack of packs.values()) {
    const { id, release, save, chronology, budgets } = pack;
    const lists = [pack.campaigns, pack.planets, pack.characters, pack.assets, pack.resources, pack.tests, pack.hooks];
    if (!version(pack.version) || !EXPANSION_STATES.includes(pack.status) || !isRecord(release) ||
        !isGalacticId(release.flag) || typeof release.discoverable !== 'boolean' ||
        !range(pack.engine) || !requirements(pack.required) || !requirements(pack.optional) || !requirements(pack.systems) ||
        !lists.every(identifiers) || !isRecord(chronology) || !isGalacticId(chronology.era) ||
        !withinEra(chronology.start, chronology.end, chronology.start) || !Number.isSafeInteger(chronology.end) ||
        !isRecord(save) || !whole(save.version) || !whole(save.rollbackFloor) || save.rollbackFloor > save.version ||
        !identifiers(save.migrations) || save.migrations.length !== save.version - save.rollbackFloor || !isRecord(budgets) ||
        !['assetBytes', 'residentWorlds', 'eventsPerTick'].every(key => whole(budgets[key])) ||
        (pack.status === 'released' && !pack.tests.length)) {
      throw new Error(`Invalid expansion manifest: ${id}`);
    }
    if (pack.required.some(r => pack.optional.some(o => o.id === r.id)) || pack.optional.some(r => r.id === id)) {
      throw new Error(`Conflicting expansion dependencies: ${id}`);
    }
    for (const [kind, values] of Object.entries({ flag: [release.flag], campaign: pack.campaigns, planet: pack.planets, character: pack.characters })) {
      for (const value of values) {
        const key = `${kind}:${value}`;
        if (owned.has(key)) throw new Error(`Duplicate expansion ownership: ${key}`);
        owned.set(key, id);
      }
    }
    for (const dependency of pack.required) {
      const target = packs.get(dependency.id);
      if (!target) throw new Error(`Missing expansion dependency: ${id} requires ${dependency.id}`);
      if (!matches(target.version, dependency.range)) throw new Error(`Incompatible expansion dependency: ${id} requires ${target.id}`);
    }
  }
  validateDependencies(packs, pack => pack.required.map(dep => dep.id), 'expansion');

  const enabled = new Set(policy.enabledFlags);
  const requested = new Set(policy.accessible);
  const resourceIds = new Set(policy.approvedResources);
  const assetIds = new Set(policy.approvedAssets);
  const active = new Map();
  const eligible = pack => policy.enabled === true && pack.status === 'released' && enabled.has(pack.release.flag)
    && matches(policy.engineVersion, pack.engine)
    && pack.systems.every(r => matches(policy.systems?.[r.id], r.range))
    && pack.assets.every(id => assetIds.has(id)) && pack.resources.every(id => resourceIds.has(id));
  const eligibleIds = new Set([...packs.values()].filter(eligible).map(pack => pack.id));
  for (const pack of packs.values()) active.set(pack.id, requested.has(pack.id) && eligibleIds.has(pack.id));
  // Turn off unsatisfied packs to a fixed point. Optional incompatibility is
  // evaluated against independently requested, eligible peers before pruning.
  for (const pack of packs.values()) {
    if (active.get(pack.id) && pack.optional.some(r => active.get(r.id) && !matches(packs.get(r.id).version, r.range))) {
      throw new Error(`Incompatible optional expansion: ${pack.id}`);
    }
  }
  let changed;
  do {
    changed = false;
    for (const pack of packs.values()) {
      if (active.get(pack.id) && pack.required.some(r => !active.get(r.id))) {
        active.set(pack.id, false);
        changed = true;
      }
    }
  } while (changed);

  return Object.freeze({
    registered: id => packs.get(id),
    discoverable: () => [...packs.values()].filter(pack => eligibleIds.has(pack.id) && pack.release.discoverable),
    accessible: id => active.get(id) === true,
    owner: (kind, id) => owned.get(`${kind}:${id}`),
  });
}

// One shared acquisition per key. Release allows a caller to abandon a load
// before it finishes. Late arrivals are disposed without being handed out.
export function createExpansionLeases(registry, loadWorld) {
  const pending = new Map();
  const count = new Map();
  return function acquire(world) {
    const owner = registry.owner('planet', world);
    if (!registry.accessible(owner)) return null;
    let entry = pending.get(world);
    if (!entry) {
      const occupied = count.get(owner) ?? 0;
      if (occupied >= registry.registered(owner).budgets.residentWorlds) return null;
      count.set(owner, occupied + 1);
      const controller = new AbortController();
      entry = { controller, leases: 0, resource: null };
      const retire = () => {
        if (pending.get(world) === entry) pending.delete(world);
        const residents = count.get(owner) - 1;
        if (residents) count.set(owner, residents);
        else count.delete(owner);
      };
      entry.ready = Promise.resolve().then(() => {
        if (controller.signal.aborted) return null;
        return loadWorld(world, { owner, signal: controller.signal });
      }).then(resource => {
        if (!resource && controller.signal.aborted) return null;
        if (!resource || typeof resource.dispose !== 'function') throw new Error(`Missing disposal for ${world}`);
        if (controller.signal.aborted) {
          resource.dispose();
          return null;
        }
        entry.resource = resource;
        return resource.value;
      }).finally(() => {
        if (!entry.resource) retire();
      });
      entry.retire = retire;
      pending.set(world, entry);
    }
    if (entry.controller.signal.aborted) return null;
    entry.leases++;
    let released = false;
    return {
      ready: entry.ready.then(value => released ? null : value, error => {
        if (released) return null;
        throw error;
      }),
      release() {
        if (released) return;
        released = true;
        if (--entry.leases) return;
        entry.controller.abort();
        if (entry.resource) {
          try { entry.resource.dispose(); } finally { entry.retire(); }
        }
      },
    };
  };
}

// Versioned pack records are translated in isolation. An unsupported newer save
// or a missing migration returns no usable state, leaving the input intact.
export function migrateExpansionState(registry, id, saved, adapters = {}) {
  if (!registry.accessible(id)) return null;
  const schema = registry.registered(id).save;
  if (!isRecord(saved) || !whole(saved.version) || !isRecord(saved.data) ||
      saved.version < schema.rollbackFloor || saved.version > schema.version) return null;
  let data = structuredClone(saved.data);
  for (let n = saved.version; n < schema.version; n++) {
    const migration = schema.migrations[n - schema.rollbackFloor];
    if (!Object.hasOwn(adapters, migration) || typeof adapters[migration] !== 'function') return null;
    data = adapters[migration](data);
    if (!isRecord(data)) return null;
  }
  return { version: schema.version, data };
}
