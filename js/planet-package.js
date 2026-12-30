// The contract every world's surface is built on. A world is content:
//
//   <world>-catalog.js   save-facing records, registered at boot
//   <world>.js           routing, chart, places and the registration below
//   <world>-runtime.js   mount(context), fetched on the first descent
//
// `modules` maps a name to suffix => import(`./file.js${suffix}`). Each file is
// fetched, kept and retried on its own, so one refusal does not refetch the
// rest. `runtime` is required; the others reach mount() as context.parts.
// `assets` lists the canonical models the surface may lease and `variants`
// their regional finishes; the catalogue lives and dies with the mount.
//
// mount({ scope, root, acquire, catalog, parts }) builds the surface, gives scope
// everything it creates and returns { update, objective, marker, relight, refresh }.
// refresh() follows every arrival and every restored save in the same world.
import { acquireRegional } from './asset-library.js';
import { createAssetCatalog } from './asset-catalog.js';
import { registerZoneRuntime } from './universe.js';
import { zoneRoot } from './world.js';

const NOTHING = Object.freeze({ leases: 0, bytes: 0, assets: Object.freeze([]) });

// Fetches a set of modules together, keeping what arrived. A browser may hold
// on to a failed URL for the life of the page, so a retry asks for a new one.
export function createModuleSet(modules) {
  const parts = {}, failures = {};
  return async () => {
    const results = await Promise.allSettled(Object.entries(modules).map(async ([name, load]) => {
      if (parts[name]) return;
      const tries = failures[name] ?? 0;
      try { parts[name] = await load(tries ? `?vb-retry=${tries}` : ''); }
      catch (error) { failures[name] = tries + 1; throw error; }
    }));
    const failed = results.find(r => r.status === 'rejected');
    if (failed) throw failed.reason;
    return parts;
  };
}

export function registerPlanetRuntime(zone, { modules, assets = [], variants = {} }) {
  if (typeof modules?.runtime !== 'function') throw new Error(`World has no runtime module: ${zone}`);
  const fetchAll = createModuleSet(modules), name = `${zone}-surface`;
  const catalogue = createAssetCatalog([{ id: name, assets }]), root = zoneRoot(zone);
  let live = null, catalog = null;
  const slot = registerZoneRuntime(zone, async () => {
    const { runtime, ...parts } = await fetchAll();
    if (typeof runtime.mount !== 'function') throw new Error(`Invalid world runtime: ${zone}`);
    return {
      load(scope) {
        catalog = catalogue.open(name);
        // Owned first, so it closes after everything that leases from it.
        scope.own(() => { catalog.close(); catalog = null; });
        live = runtime.mount({ scope, root, catalog, acquire: acquireRegional(variants, catalog.acquire), parts }) ?? {};
      },
      unload() { live = null; },
      relight: (...args) => live?.relight?.(...args),
      refresh: () => live?.refresh?.(),
      campaign: {
        update: (...args) => live?.update?.(...args),
        objective: () => live?.objective?.(),
        marker: () => live?.marker?.(),
      },
    };
  });
  return Object.freeze({
    get mounted() { return !!slot.mounted; },
    load: slot.load, unload: slot.unload, relight: slot.relight, refresh: slot.refresh, campaign: slot.campaign,
    usage: () => catalog?.usage() ?? NOTHING,
    // A separate handle on the same declared models, for tools and checks.
    openCatalog: options => catalogue.open(name, options),
  });
}
