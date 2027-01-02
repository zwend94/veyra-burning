import { copyManifest, indexManifests, isGalacticId, isRecord } from './galactic-expansions.js';

export const REGIONAL_TARGETS = Object.freeze({
  'deep-core': 3, 'core-worlds': 8, colonies: 4, 'inner-rim': 5, 'mid-rim': 6,
  'outer-rim': 8, 'wild-space': 4, 'unknown-regions': 5, ascendancy: 4, extragalactic: 3,
});

export const BASE_WORLD_ZONES = copyManifest({
  veyra: { surface: 'city', orbit: 'space' },
  kharuun: { surface: 'kharuun', orbit: 'kharuun-orbit' },
  elyndra: { surface: 'elyndra', orbit: 'elyndra-orbit' },
  chandra: { surface: 'chandra', orbit: 'chandra-orbit' },
  habes: { surface: 'habes', orbit: 'habes-orbit' },
});


// Authoring hierarchy for the existing public starter routes. Its chart region
// and sector IDs are neutral placeholders pending canonical assignments.
export const BASE_GALACTIC_NODES = copyManifest([
  { id: 'veyra-galaxy', kind: 'galaxy', name: 'Veyra Burning' },
  { id: 'starter-routes', parent: 'veyra-galaxy', kind: 'region', name: 'Starting routes' },
  { id: 'starter-sector', parent: 'starter-routes', kind: 'sector', name: 'Starter sector' },
  ...Object.entries(BASE_WORLD_ZONES).flatMap(([id, { surface, orbit }]) => {
    const name = id[0].toUpperCase() + id.slice(1);
    const system = `${id}-system`;
    return [
      { id: system, parent: 'starter-sector', kind: 'system', name: `${name} system` },
      { id, parent: system, kind: 'planet', name, zone: surface },
      { id: `${id}-anchor`, parent: id, kind: 'orbit', name: `${name} orbit`, zone: orbit },
    ];
  }),
]);

const parentKinds = {
  galaxy: [], region: ['galaxy'], sector: ['region'], system: ['sector'],
  planet: ['system'], moon: ['system'], orbit: ['planet', 'moon'],
  'surface-region': ['orbit'], settlement: ['surface-region'], location: ['settlement', 'orbit'],
};
const profileLists = ['cultures', 'institutions', 'laws', 'equipment', 'discovery', 'campaigns', 'activities', 'research'];

export function createGalacticGeography(nodes, registry) {
  const entities = indexManifests(nodes, 'geographic entity');
  const nativeZones = new Set(Object.values(BASE_WORLD_ZONES).flatMap(Object.values));
  for (const node of entities.values()) {
    if (!Object.hasOwn(parentKinds, node.kind) || typeof node.name !== 'string' || !node.name.trim()) {
      throw new Error(`Invalid geographic entity: ${node.id}`);
    }
    const parent = entities.get(node.parent);
    if (node.kind === 'galaxy' ? node.parent != null : !parentKinds[node.kind].includes(parent?.kind)) {
      throw new Error(`Invalid geographic parent: ${node.id}`);
    }
    const world = node.kind === 'planet' || node.kind === 'moon';
    if (node.pack != null && (!registry.registered(node.pack) ||
        (world && registry.owner('planet', node.id) !== node.pack))) {
      throw new Error(`Invalid geographic ownership: ${node.id}`);
    }
    if (world && Object.hasOwn(BASE_WORLD_ZONES, node.id) && node.pack != null) {
      throw new Error(`Expansion cannot claim base world: ${node.id}`);
    }
    if (world && node.pack == null && !Object.hasOwn(BASE_WORLD_ZONES, node.id)) {
      throw new Error(`Unknown base world: ${node.id}`);
    }
    if (node.zone != null) {
      const base = world ? BASE_WORLD_ZONES[node.id]?.surface : BASE_WORLD_ZONES[parent?.id]?.orbit;
      if (!isGalacticId(node.zone) || (!world && node.kind !== 'orbit') ||
          (node.pack == null ? node.zone !== base : nativeZones.has(node.zone))) {
        throw new Error(`Invalid native zone binding: ${node.id}`);
      }
      if (node.pack != null) nativeZones.add(node.zone);
    }
    if (node.profile != null) {
      const profile = node.profile;
      if (node.kind !== 'region' || !isRecord(profile) ||
          !['politics', 'economy', 'population', 'technology', 'environment', 'transport']
            .every(key => typeof profile[key] === 'string' && profile[key].trim()) ||
          !profileLists.every(key => Array.isArray(profile[key]) && profile[key].every(isGalacticId))) {
        throw new Error(`Invalid regional profile: ${node.id}`);
      }
    }
  }

  for (const node of entities.values()) {
    const parent = entities.get(node.parent);
    if (parent?.pack != null && parent.pack !== node.pack &&
        !registry.registered(node.pack)?.required.some(dep => dep.id === parent.pack)) {
      throw new Error(`Geographic parent requires pack ${parent.pack}: ${node.id}`);
    }
  }

  const visible = node => !!node && (node.pack == null || registry.accessible(node.pack)) &&
    (node.parent == null || visible(entities.get(node.parent)));
  const byParent = new Map();
  for (const node of entities.values()) {
    if (!byParent.has(node.parent)) byParent.set(node.parent, []);
    byParent.get(node.parent).push(node);
  }

  return Object.freeze({
    // Authoring validation can resolve dormant endpoints without making them visible.
    isRegisteredOrbit: id => entities.get(id)?.kind === 'orbit',
    // Authoring-only dependency identity, including dormant ancestry. This
    // never exposes a node or its content to ordinary visible queries.
    registeredRegionPacks(id) {
      let node = entities.get(id);
      if (node?.kind !== 'region') return undefined;
      const packs = new Set();
      while (node) {
        if (node.pack != null) packs.add(node.pack);
        node = entities.get(node.parent);
      }
      return [...packs];
    },
    get(id) {
      const node = entities.get(id);
      return visible(node) ? node : undefined;
    },
    children(id) {
      return (byParent.get(id) ?? []).filter(visible);
    },
    ancestry(id) {
      const path = [];
      let node = entities.get(id);
      if (!visible(node)) return path;
      while (node) {
        path.unshift(node);
        node = entities.get(node.parent);
      }
      return path;
    },
  });
}
