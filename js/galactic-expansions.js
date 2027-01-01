// Manifest-only release gates. Base-game boot does not import this module.
export const EXPANSION_STATES = Object.freeze([
  'concept', 'planned', 'registered', 'in-development', 'integrated',
  'verified', 'release-candidate', 'released', 'disabled',
]);

export const BASE_WORLD_IDS = Object.freeze(['veyra', 'kharuun', 'elyndra', 'chandra', 'habes']);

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
  // Only JSON-like data can be immutable and persist across serialization.
  // Freezing Map/Date/typed objects does not protect their internal state.
  const ancestors = new WeakSet();
  function freeze(item) {
    if (item === null || ['string', 'boolean'].includes(typeof item) ||
        (typeof item === 'number' && Number.isFinite(item))) return item;
    if (!(Array.isArray(item) || isRecord(item)) || ancestors.has(item)) {
      throw new Error('Manifest must contain finite, acyclic JSON data');
    }
    ancestors.add(item);
    const entries = Object.entries(item);
    if (Array.isArray(item) && (entries.length !== item.length || entries.some(([key], index) => key !== String(index)))) {
      throw new Error('Manifest arrays must be dense JSON arrays');
    }
    const copied = entries.filter(([, child]) => Array.isArray(item) || child !== undefined)
      .map(([key, child]) => [key, freeze(child)]);
    const result = Array.isArray(item) ? copied.map(([, child]) => child) : Object.fromEntries(copied);
    ancestors.delete(item);
    return Object.freeze(result);
  }
  return freeze(value);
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
        if (kind === 'planet' && BASE_WORLD_IDS.includes(value)) {
          throw new Error(`Expansion cannot claim base world: ${value}`);
        }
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
  // Discovery is independent of entitlement, but not of dependency readiness.
  // Do not advertise a pack whose required predecessor cannot be released.
  let eligibleChanged;
  do {
    eligibleChanged = false;
    for (const id of eligibleIds) {
      if (packs.get(id).required.some(dep => !eligibleIds.has(dep.id))) {
        eligibleIds.delete(id);
        eligibleChanged = true;
      }
    }
  } while (eligibleChanged);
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
  const residentBytes = new Map(), residentAssets = new Map();
  const setBytes = (owner, bytes) => { if (bytes) residentBytes.set(owner, bytes); else residentBytes.delete(owner); };
  return function acquire(world) {
    const owner = registry.owner('planet', world);
    if (!registry.accessible(owner)) return null;
    let entry = pending.get(world);
    if (!entry) {
      const occupied = count.get(owner) ?? 0;
      if (occupied >= registry.registered(owner).budgets.residentWorlds) return null;
      count.set(owner, occupied + 1);
      const controller = new AbortController();
      entry = { controller, leases: 0, resource: null, bytes: 0 };
      const cap = registry.registered(owner).budgets.assetBytes;
      const measured = new Map(), reservations = new Set(); let retired = false;
      const budgetError = () => new Error(`Expansion asset-byte budget exceeded or unmeasured: ${world}`);
      // A lease does not reach world code until its measured bytes have been
      // reserved. This check and update are synchronous even when several
      // loads complete together. Identical IDs share a reservation only
      // within the same owner; different packs retain independent limits.
      const reserveAsset = (id, bytes) => {
        controller.signal.throwIfAborted();
        if (retired || !whole(bytes) || typeof id !== 'string' || !id ||
            measured.has(id) && measured.get(id) !== bytes) throw budgetError();
        const assets = residentAssets.get(owner) ?? new Map(), held = assets.get(id);
        const next = (residentBytes.get(owner) ?? 0) + (held ? 0 : bytes);
        if (held && held.bytes !== bytes || !whole(next) || next > cap) throw budgetError();
        const row = held ?? { bytes, refs: 0 }; row.refs++;
        assets.set(id, row); residentAssets.set(owner, assets); setBytes(owner, next);
        measured.set(id, bytes);
        const release = () => {
          if (!reservations.delete(release)) return;
          if (--row.refs) return;
          assets.delete(id); if (!assets.size) residentAssets.delete(owner);
          setBytes(owner, (residentBytes.get(owner) ?? 0) - row.bytes);
        };
        reservations.add(release); return release;
      };
      const retire = () => {
        if (retired) return; retired = true;
        for (const release of [...reservations]) release();
        setBytes(owner, (residentBytes.get(owner) ?? 0) - entry.bytes);
        if (pending.get(world) === entry) pending.delete(world);
        const residents = count.get(owner) - 1;
        if (residents) count.set(owner, residents);
        else count.delete(owner);
      };
      entry.ready = Promise.resolve().then(() => {
        if (controller.signal.aborted) return null;
        return loadWorld(world, { owner, signal: controller.signal, reserveAsset });
      }).then(resource => {
        if (!resource && controller.signal.aborted) return null;
        if (!resource || typeof resource.dispose !== 'function') throw new Error(`Missing disposal for ${world}`);
        if (controller.signal.aborted) {
          resource.dispose();
          return null;
        }
        // Preserve the conservative mount preflight over everything acquired
        // during loading, including assets released before the mount is ready.
        // Scoped assets are already counted by reservations; the difference is
        // the fixed budget for callers that do not use the scoped acquire path.
        const tracked = [...measured.values()].reduce((sum, n) => sum + n, 0);
        const extra = whole(resource.assetBytes) ? resource.assetBytes - tracked : NaN;
        const bytes = (residentBytes.get(owner) ?? 0) + extra;
        if (!whole(extra) || !whole(bytes) || resource.assetBytes > cap || bytes > cap) {
          resource.dispose();
          throw budgetError();
        }
        entry.bytes = extra;
        setBytes(owner, bytes);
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
  try {
    let data = structuredClone(copyManifest(saved.data));
    for (let n = saved.version; n < schema.version; n++) {
      const migration = schema.migrations[n - schema.rollbackFloor];
      if (!Object.hasOwn(adapters, migration) || typeof adapters[migration] !== 'function') return null;
      data = adapters[migration](data);
      if (!isRecord(data)) return null;
      data = structuredClone(copyManifest(data));
    }
    return { version: schema.version, data };
  } catch {
    // A failed migration must never poison the source or block base-game load.
    return null;
  }
}

export const GALACTIC_PACK_STATE_KEY = 'galacticPacks';
const PACK_STATE_FORMAT = 1;

// The store is a pure Format-2 flag adapter, not an entitlement authority or
// another save-slot manager. A caller commits its returned flags with the
// existing save transaction. Records for absent/disabled packs stay opaque.
export function createExpansionStateStore(registry) {
  function inspect(flags, id, adapters) {
    if (!registry.accessible(id)) return { status: 'unavailable' };
    if (!isRecord(flags)) return { status: 'unsupported' };
    if (!Object.hasOwn(flags, GALACTIC_PACK_STATE_KEY)) return { status: 'missing' };
    const envelope = flags[GALACTIC_PACK_STATE_KEY];
    if (!isRecord(envelope) || envelope.version !== PACK_STATE_FORMAT || !isRecord(envelope.packs)) {
      return { status: 'unsupported' };
    }
    if (!Object.hasOwn(envelope.packs, id)) return { status: 'missing' };
    const migrated = migrateExpansionState(registry, id, envelope.packs[id], adapters);
    return migrated ? { status: 'ready', ...migrated } : { status: 'unsupported' };
  }

  return Object.freeze({
    read(flags, id, adapters = {}) {
      return inspect(flags, id, adapters);
    },
    // Only a genuinely absent pack can use an explicit seed. The transformation
    // sees one isolated pack record, not other pack or base-game state.
    transact(flags, id, transform, { adapters = {}, initial } = {}) {
      const current = inspect(flags, id, adapters);
      if (typeof transform !== 'function' ||
          (current.status !== 'ready' && (current.status !== 'missing' || !isRecord(initial)))) return null;
      try {
        const data = current.status === 'ready' ? current.data : structuredClone(copyManifest(initial));
        const next = transform(data);
        if (!isRecord(next)) return null;
        const sanitized = structuredClone(copyManifest(next));
        const envelope = flags[GALACTIC_PACK_STATE_KEY] ?? { version: PACK_STATE_FORMAT, packs: {} };
        const prior = Object.hasOwn(envelope.packs, id) ? envelope.packs[id] : {};
        return {
          ...flags,
          [GALACTIC_PACK_STATE_KEY]: {
            ...envelope,
            packs: {
              ...envelope.packs,
              [id]: { ...prior, version: registry.registered(id).save.version, data: sanitized },
            },
          },
        };
      } catch {
        // A failed migration or transaction never replaces the original record.
        return null;
      }
    },
  });
}
