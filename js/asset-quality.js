// Render-only asset choices. The canonical asset ID remains the sole placement,
// collision, interaction and save identity. Only these approved near-field
// families carry optional authored geometry; all other GLBs keep their existing
// resolver and budget. Quality 0 never requests a detail variant.
import { lowMemoryAssets } from './asset-budget.js';

// CC0 props (tools/intake/sources.mjs): [id, metres within which detail is drawn].
const PROPS=[['workshop-tool-chest',12],['workshop-generator',16],['workshop-rack',16],['workshop-welding-cart',12],
  ['workshop-trolley',12],['workshop-barrel',12],['workshop-crate',12],['workshop-jerrycan',9],['workshop-stool',9],
  ['workshop-radio',9],['quarters-lounge-chair',12],['quarters-sofa',12],
  ['shore-lantern',12],['shore-bucket',9],['shore-basket',9],['court-bench',12],['court-planter',12],['court-stool',9],
  ['house-table',12],['house-vase',9],['house-tea-set',9],['basin-cask',12],['basin-pot',9],['basin-hand-truck',12]];
// Original Blender craft (tools/blender/sources.mjs): same shape.
const CRAFT=[['ashwater-supply-skiff',70],['ashwater-sand-hauler',45],['ashwater-field-cabin',55],['field-repair-station',18],
  ['elyndra-tide-skiff',70],['elyndra-survey-cart',40],['elyndra-tide-lab',55],['elyndra-sample-bench',16],
  ['chandra-civic-courier',70],['chandra-pod-runner',40],['chandra-reading-kiosk',55],['chandra-archive-desk',16],
  ['habes-court-barge',80],['habes-court-carriage',40],['habes-tea-pavilion',55],['habes-petition-table',16],
  ['kharuun-ore-lighter',80],['kharuun-glass-skimmer',40],['kharuun-wash-shelter',55],['kharuun-assay-bench',16],
  ['kharuun-reach-crawler',45],['kharuun-survey-tent',55],['kharuun-court-skiff',70],['kharuun-seed-rack',16]];
// Kenney Car Kit vehicles and the three authored Space Kit speeders: tiered near-field models.
const GROUND=[['ground-courier-van',40],['ground-flatbed',40],['ground-delivery-box',40],['ground-field-tractor',40],
  ['ground-refuse-truck',40],['ground-street-taxi',40],['ground-circuit-racer',40],
  ['speeder-runabout',40],['speeder-dart',40],['speeder-cargo',40]];
export const ASSET_QUALITY=Object.freeze({
  ...Object.fromEntries([...PROPS,...CRAFT,...GROUND].map(([id,range])=>[id,Object.freeze({range,medium:id+'-medium',high:id+'-high'})])),
  // Forge variants (tools/build-forge-assets.mjs).
  'cargo-tug':Object.freeze({range:90,medium:'cargo-tug-medium',high:'cargo-tug-high'}),
  'elyndra-monitoring-skiff':Object.freeze({range:45,medium:'elyndra-monitoring-skiff-medium',high:'elyndra-monitoring-skiff-high'}),
  'docking-arm':Object.freeze({range:110,medium:'docking-arm-medium',high:'docking-arm-high'}),
  'station-hub':Object.freeze({range:130,medium:'station-hub-medium',high:'station-hub-high'}),
  'station-ring':Object.freeze({range:110,medium:'station-ring-medium',high:'station-ring-high'}),
  'hangar-bay':Object.freeze({range:90,medium:'hangar-bay-medium',high:'hangar-bay-high'}),
  'metro-corner-storefront':Object.freeze({range:34,medium:'metro-corner-storefront-medium',high:'metro-corner-storefront-high'}),
  'transit-stop':Object.freeze({range:24,medium:'transit-stop-medium',high:'transit-stop-high'}),
  'zenith-dining-booth':Object.freeze({range:14,medium:'zenith-dining-booth-medium',high:'zenith-dining-booth-high'}),
  'cargo-crate':Object.freeze({range:9,medium:'cargo-crate-medium',high:'cargo-crate-high'}),
  'tavern-bar':Object.freeze({range:22,medium:'tavern-bar-medium',high:'tavern-bar-high'}),
  'zenith-retail-counter':Object.freeze({range:30,medium:'zenith-retail-counter-medium',high:'zenith-retail-counter-high'}),
  'dominion-envoy-residence':Object.freeze({range:70,medium:'dominion-envoy-residence-medium',high:'dominion-envoy-residence-high'}),
  'residence-stack':Object.freeze({range:36,medium:'residence-stack-medium',high:'residence-stack-high'}),
  'ruin-arch':Object.freeze({range:38,medium:'ruin-arch-medium',high:'ruin-arch-high'}),
  'kharuun-stall':Object.freeze({range:18,medium:'kharuun-stall-medium',high:'kharuun-stall-high'}),
  'listener-cell':Object.freeze({range:20,medium:'listener-cell-medium',high:'listener-cell-high'}),
  'chandra-garden-arcade':Object.freeze({range:30,medium:'chandra-garden-arcade-medium',high:'chandra-garden-arcade-high'}),
  'table-set':Object.freeze({range:12,medium:'table-set-medium',high:'table-set-high',ultra:'table-set-ultra'}),
  'kharuun-windpump':Object.freeze({range:48,medium:'kharuun-windpump-medium',high:'kharuun-windpump-high'}),
  'kharuun-cistern':Object.freeze({range:48,medium:'kharuun-cistern-medium',high:'kharuun-cistern-high'}),
  'market-arcade':Object.freeze({range:25,medium:'market-arcade-medium',high:'market-arcade-high'}),
  'elyndra-field-canopy':Object.freeze({range:30,medium:'elyndra-field-canopy-medium',high:'elyndra-field-canopy-high'}),
  'kharuun-hab':Object.freeze({range:36,medium:'kharuun-hab-medium',high:'kharuun-hab-high',ultra:'kharuun-hab-ultra'}),
  'dockhand':Object.freeze({range:12,medium:'dockhand-medium',high:'dockhand-high',ultra:'dockhand-ultra'}),
  'market-vendor':Object.freeze({range:12,medium:'market-vendor-medium',high:'market-vendor-high'}),
  'lord-malek':Object.freeze({range:18,medium:'lord-malek-medium',high:'lord-malek-high',ultra:'lord-malek-ultra'}),
  'carnivorous':Object.freeze({range:18,medium:'carnivorous-medium',high:'carnivorous-high',ultra:'carnivorous-ultra'}),
  'townsfolk':Object.freeze({range:13,medium:'townsfolk-medium',high:'townsfolk-high',ultra:'townsfolk-ultra'}),
  'folk-kharuun':Object.freeze({range:13,medium:'folk-kharuun-medium',high:'folk-kharuun-high',ultra:'folk-kharuun-ultra'}),
  'folk-elyndra':Object.freeze({range:13,medium:'folk-elyndra-medium',high:'folk-elyndra-high',ultra:'folk-elyndra-ultra'}),
  'folk-chandra':Object.freeze({range:13,medium:'folk-chandra-medium',high:'folk-chandra-high',ultra:'folk-chandra-ultra'}),
  'folk-habes':Object.freeze({range:13,medium:'folk-habes-medium',high:'folk-habes-high',ultra:'folk-habes-ultra'}),
  'odessa':Object.freeze({range:18,medium:'odessa-medium',high:'odessa-high',ultra:'odessa-ultra'}),
  'tamsin':Object.freeze({range:18,medium:'tamsin-medium',high:'tamsin-high',ultra:'tamsin-ultra'}),
  'brannik':Object.freeze({range:18,medium:'brannik-medium',high:'brannik-high',ultra:'brannik-ultra'}),
  'sable':Object.freeze({range:18,medium:'sable-medium',high:'sable-high',ultra:'sable-ultra'}),
  'varro':Object.freeze({range:18,medium:'varro-medium',high:'varro-high',ultra:'varro-ultra'}),
  'mara':Object.freeze({range:18,medium:'mara-medium',high:'mara-high',ultra:'mara-ultra'}),
  'marsh':Object.freeze({range:18,medium:'marsh-medium',high:'marsh-high',ultra:'marsh-ultra'}),
  'listener-gate':Object.freeze({range:48,medium:'listener-gate-medium',high:'listener-gate-high'}),
  'listener-hall':Object.freeze({range:34,medium:'listener-hall-medium',high:'listener-hall-high'}),
  'zenith-crown-spire':Object.freeze({range:650,medium:'zenith-crown-spire-medium',high:'zenith-crown-spire-high'}),
  'relief-shuttle':Object.freeze({range:100,medium:'relief-shuttle-medium',high:'relief-shuttle-high',ultra:'relief-shuttle-ultra'}),
  'crooked-lantern':Object.freeze({range:30,medium:'crooked-lantern-medium',high:'crooked-lantern-high'}),
  'frontage-residence':Object.freeze({range:28,medium:'frontage-residence-medium',high:'frontage-residence-high'}),
  'frontage-grocer':Object.freeze({range:28,medium:'frontage-grocer-medium',high:'frontage-grocer-high'}),
  'frontage-provisions':Object.freeze({range:26,medium:'frontage-provisions-medium',high:'frontage-provisions-high'}),
  'frontage-teahouse':Object.freeze({range:28,medium:'frontage-teahouse-medium',high:'frontage-teahouse-high'}),
  'frontage-repair':Object.freeze({range:28,medium:'frontage-repair-medium',high:'frontage-repair-high'}),
  'frontage-clothier':Object.freeze({range:28,medium:'frontage-clothier-medium',high:'frontage-clothier-high'}),
  'room-teahouse':Object.freeze({range:14,medium:'room-teahouse-medium',high:'room-teahouse-high'}),
  'room-workshop':Object.freeze({range:14,medium:'room-workshop-medium',high:'room-workshop-high'}),
  'room-quarters':Object.freeze({range:14,medium:'room-quarters-medium',high:'room-quarters-high'}),
  'kharuun-front-dwelling':Object.freeze({range:24,medium:'kharuun-front-dwelling-medium',high:'kharuun-front-dwelling-high'}),
  'kharuun-front-water':Object.freeze({range:24,medium:'kharuun-front-water-medium',high:'kharuun-front-water-high'}),
  'kharuun-front-salvage':Object.freeze({range:24,medium:'kharuun-front-salvage-medium',high:'kharuun-front-salvage-high'}),
  'kharuun-front-spice':Object.freeze({range:24,medium:'kharuun-front-spice-medium',high:'kharuun-front-spice-high'}),
  'civic-skycab':Object.freeze({range:40,medium:'civic-skycab-medium',high:'civic-skycab-high'}),
  'freight-hauler':Object.freeze({range:40,medium:'freight-hauler-medium',high:'freight-hauler-high'}),
  'crew-bus':Object.freeze({range:40,medium:'crew-bus-medium',high:'crew-bus-high'}),
  'civilian-porter':Object.freeze({range:12,medium:'civilian-porter-medium',high:'civilian-porter-high'}),
  'civilian-elder':Object.freeze({range:12,medium:'civilian-elder-medium',high:'civilian-elder-high'}),
  'civilian-mechanic':Object.freeze({range:12,medium:'civilian-mechanic-medium',high:'civilian-mechanic-high'}),
  'civilian-scholar':Object.freeze({range:12,medium:'civilian-scholar-medium',high:'civilian-scholar-high'}),
});
export function qualityAssetId(id,quality,distance,previous=id) {
  const family=ASSET_QUALITY[id];
  if(!family||!(quality===1||quality===2||quality===3)||!(distance>=0))return id;
  // A loaded or pending detail asset gets a small exit margin to prevent
  // repeated fetches at a single boundary, not a wider initial load radius.
  const tier = quality===3 && family.ultra && lowMemoryAssets() ? 2 : quality;
  const priorDetail = previous===family.medium || previous===family.high || previous===family.ultra;
  const radius=family.range*(tier===3?1.15:1)*(priorDetail?1.18:1);
  return distance<radius?(tier===3&&family.ultra?family.ultra:tier>=2?family.high:family.medium):id;
}
// Never substitute an unrelated model or silently adopt another collision
// footprint, animation contract, facing, or render draw count at a quality
// switch. The manifest's existing digest/profile checks still govern each GLB.
export function compatibleQualityAsset(base,variant) {
  if(!base||!variant)return false;
  const family=ASSET_QUALITY[base.id],tier=variant.qualityTier;
  if(!family||![1,2,3].includes(tier)||variant.id!==family[['low','medium','high','ultra'][tier]])return false;
  if(base.format!=='glb'||variant.format!=='glb'||variant.variantOf!==base.id||
      base.facing!==variant.facing||base.draws!==variant.draws||variant.triangles<=base.triangles)return false;
  const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  return exact(base.boundsM,variant.boundsM)&&exact(base.dimensionsM,variant.dimensionsM)&&
    exact(base.collision,variant.collision)&&exact(base.animations,variant.animations);
}
