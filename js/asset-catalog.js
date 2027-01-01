// Package-scoped asset catalogs: a package may lease only the canonical assets
// it, or a package it depends on, declares. Closing releases everything.
import { acquireAsset, assetManifest } from './asset-library.js';
import { assetVariant } from './asset-variants.js';
import { ASSET_QUALITY } from './asset-quality.js';
import { createMountScope } from './world-lifecycle.js';

// The galactic modules stay dormant, so base modules keep their own ID rule.
export const isCatalogId = value => typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80;

// The canonical ID behind a regional finish or a quality tier.
export function canonicalAssetId(id) {
  const source = assetVariant(id)?.assetId ?? id;
  return Object.keys(ASSET_QUALITY).find(key => {
    const family = ASSET_QUALITY[key];
    return [family.medium, family.high, family.ultra].includes(source);
  }) ?? source;
}

// Leases taken through one mount scope. A refused or failed request holds
// nothing; a lease arriving after closure or abort is released at once.
export function createScopedAcquire({ scope, acquire, permits, signal: outer, label = 'package', reserveAsset }) {
  const live = new Map(), sizes = new Map();
  scope.own(() => { for (const lease of [...live.keys()]) lease.release(); });
  async function scoped(id, { signal: own, ...options } = {}) {
    let allowed = scope.open && permits(id);
    if (allowed?.then) allowed = await allowed;
    if (!allowed) throw new Error(`Asset outside ${label}: ${id}`);
    const signal = AbortSignal.any([scope.signal, outer, own].filter(Boolean));
    signal.throwIfAborted();
    const lease = await acquire(id, { ...options, signal });
    if (!scope.open || signal.aborted || !Number.isSafeInteger(lease.bytes) || lease.bytes < 0) {
      lease.release();
      throw signal.aborted ? signal.reason : new Error(`Asset unavailable or unmeasured: ${id}`);
    }
    let releaseBytes;
    try { releaseBytes = reserveAsset?.(id, lease.bytes); }
    catch (error) { lease.release(); throw error; }
    const held = { ...lease, release() {
      if (live.delete(held)) { try { lease.release(); } finally { releaseBytes?.(); } }
    } };
    live.set(held, id);
    sizes.set(id, lease.bytes);
    return held;
  }
  return {
    acquire: scoped,
    // Instances share geometry, so bytes count each resident asset once.
    usage() {
      const assets = [...new Set(live.values())].sort();
      return { leases: live.size, bytes: assets.reduce((sum, id) => sum + sizes.get(id), 0), assets };
    },
    // Every asset ever leased here, for residency budgets.
    totalBytes: () => [...sizes.values()].reduce((a, b) => a + b, 0),
  };
}

export function createAssetCatalog(packages, { acquire = acquireAsset, manifest = assetManifest } = {}) {
  const records = new Map(), owners = new Map();
  for (const { id, assets = [], depends = [] } of packages) {
    if (!isCatalogId(id) || records.has(id)) throw new Error(`Invalid or duplicate package: ${id}`);
    for (const asset of assets) {
      if (!isCatalogId(asset)) throw new Error(`Invalid asset in package ${id}: ${asset}`);
      if (owners.has(asset)) throw new Error(`Asset owned twice: ${asset}`);
      owners.set(asset, id);
    }
    records.set(id, Object.freeze({ id, assets: Object.freeze([...assets]), depends: Object.freeze([...depends]) }));
  }
  const checked = new Set(), visiting = new Set();
  function check(id) {
    if (checked.has(id)) return;
    if (visiting.has(id)) throw new Error(`Cyclic package dependency: ${id}`);
    if (!records.has(id)) throw new Error(`Missing package dependency: ${id}`);
    visiting.add(id);
    for (const dependency of records.get(id).depends) check(dependency);
    visiting.delete(id);
    checked.add(id);
  }
  for (const id of records.keys()) check(id);
  function declared(id, into = new Set()) {
    const record = records.get(id);
    for (const asset of record.assets) into.add(asset);
    for (const dependency of record.depends) declared(dependency, into);
    return into;
  }
  return Object.freeze({
    open(id, { signal } = {}) {
      if (!records.has(id)) throw new Error(`Unknown package: ${id}`);
      const allowed = declared(id), scope = createMountScope(id);
      const close = () => { signal?.removeEventListener('abort', close); scope.dispose(); };
      const scoped = createScopedAcquire({
        scope, acquire, label: `package ${id}`,
        permits(asset) {
          const canonical = canonicalAssetId(asset);
          if (allowed.has(canonical)) return true;
          return manifest([canonical]).then(rows => allowed.has(rows.find(row => row.id === canonical)?.variantOf));
        },
      });
      if (signal?.aborted) close();
      else signal?.addEventListener('abort', close, { once: true });
      return Object.freeze({ id, acquire: scoped.acquire, usage: scoped.usage, close });
    },
  });
}
