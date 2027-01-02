import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assetQualityContract } from './asset-quality.js';
import { localForgeFileInside } from './forge.js';
import { root } from './project.js';

type Point = [number, number, number];
type Face = { p: Point[]; m: number; hidden?: boolean };
type Mesh = { faces: Face[] };
type Profile = Readonly<Record<string, number>>;
type Generator = { build(mesh: Mesh, profile: Profile, tier: number): void; profile: string; minCut?: number };

async function importRecipeModule<T>(source: string): Promise<T> {
  const file = resolve(root, 'tools/forge', source);
  if (!localForgeFileInside(root, file)) throw new Error('Forge geometry source unavailable in this checkout');
  return import(pathToFileURL(file).href) as Promise<T>;
}

async function loadForge() {
  const [{GENERATORS}, {PROFILES}, {createMesh}, {finish,newell}] = await Promise.all([
    importRecipeModule<{GENERATORS: Record<string, Generator>}>('index.mjs'),
    importRecipeModule<{PROFILES: Record<string, Profile>}>('profiles.mjs'),
    importRecipeModule<{createMesh(options: {minCut?: number; coarse?: boolean}): Mesh}>('mesh.mjs'),
    importRecipeModule<{finish(faces: Face[], options: {lift: number}): unknown[]; newell(points: Point[]): Point}>('inspect.mjs'),
  ]);
  return {GENERATORS, PROFILES, createMesh, finish, newell};
}

let forgeModules: ReturnType<typeof loadForge> | undefined;
let pending = false;

export async function forgeGeometryPreview(assetId: string | undefined, tier: 'medium' | 'high', profile?: string) {
  if (pending) throw new Error('Forge geometry preview is busy');
  pending = true;
  try {
    const {GENERATORS, PROFILES, createMesh, finish, newell} = await (forgeModules ??= loadForge());
    if (!assetId) {
      if (profile) throw new Error('A profile preview requires an asset ID');
      const recipes = Object.keys(GENERATORS).sort();
      return {recipes: recipes.slice(0, 100), total: recipes.length, profiles: Object.keys(PROFILES).sort().slice(0, 100)};
    }
    if (!Object.hasOwn(GENERATORS, assetId)) throw new Error('No existing Forge recipe for that canonical asset ID');
    const recipe = GENERATORS[assetId];
    const selectedProfile = profile ?? recipe.profile;
    if (!Object.hasOwn(PROFILES, selectedProfile)) throw new Error('No existing Forge regional profile with that ID');

    const quality = await assetQualityContract(assetId);
    const base = quality.rows[0].declared;
    const variant = quality.rows.find(row => row.tier === tier)?.declared;
    if (!base?.boundsM || base.draws === null || !variant || quality.nearRangeM === null) {
      throw new Error('Forge recipe is missing a registered envelope or quality tier');
    }
    const mesh = createMesh(tier === 'medium' ? {minCut: recipe.minCut ?? .05, coarse: true} : {});
    recipe.build(mesh, PROFILES[selectedProfile], tier === 'medium' ? 1 : 2);
    const overlaps = finish(mesh.faces, {lift: Math.max(.0015, quality.nearRangeM / 10000)}).length;
    const visible = mesh.faces.filter(face => !face.hidden && Math.hypot(...newell(face.p)) > 2e-9);
    if (!visible.length) throw new Error('Forge recipe did not build any visible faces');

    const boundsM = [Math.min, Math.max].map((extreme, index) => [0, 1, 2].map(axis => {
      const start = index === 0 ? Infinity : -Infinity;
      const bound = visible.reduce((running, {p}) => p.reduce((value, point) => extreme(value, Math.fround(point[axis])), running), start);
      return Number(bound.toFixed(3)) + 0;
    }));
    const materialBuckets = new Set(visible.map(face => face.m)).size;
    const candidateTriangles = visible.reduce((total, face) => total + face.p.length - 2, 0);
    const checks = {
      canonicalEnvelope: JSON.stringify(boundsM) === JSON.stringify(base.boundsM),
      materialBucketCount: materialBuckets === base.draws,
      coplanarOverlaps: overlaps,
    };
    return {
      assetId, tier, profile: selectedProfile, defaultProfile: recipe.profile,
      candidate: {boundsM, materialBuckets, trianglesBeforeEncoding: candidateTriangles},
      registered: {id: variant.id, triangles: variant.triangles, bytes: variant.bytes},
      checks, reviewRequired: true, filesChanged: [],
    };
  } finally {
    pending = false;
  }
}
