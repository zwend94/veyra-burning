// Render-only asset choices. The canonical asset ID remains the sole placement,
// collision, interaction and save identity. Only these approved near-field
// families carry optional authored geometry; all other GLBs keep their existing
// resolver and budget. Quality 0 never requests a detail variant.
import { lowMemoryAssets } from './asset-budget.js';

export const ASSET_QUALITY=Object.freeze({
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
  'residence-stack':Object.freeze({range:36,medium:'residence-stack-medium',high:'residence-stack-high'}),
  'ruin-arch':Object.freeze({range:38,medium:'ruin-arch-medium',high:'ruin-arch-high'}),
  'kharuun-stall':Object.freeze({range:18,medium:'kharuun-stall-medium',high:'kharuun-stall-high'}),
  'listener-cell':Object.freeze({range:20,medium:'listener-cell-medium',high:'listener-cell-high'}),
  'chandra-garden-arcade':Object.freeze({range:30,medium:'chandra-garden-arcade-medium',high:'chandra-garden-arcade-high'}),
  'table-set':Object.freeze({range:12,medium:'table-set-medium',high:'table-set-high',ultra:'table-set-ultra'}),
  'kharuun-windpump':Object.freeze({range:48,medium:'kharuun-windpump-medium',high:'kharuun-windpump-high'}),
  'market-arcade':Object.freeze({range:25,medium:'market-arcade-medium',high:'market-arcade-high'}),
  'elyndra-field-canopy':Object.freeze({range:30,medium:'elyndra-field-canopy-medium',high:'elyndra-field-canopy-high'}),
  'kharuun-hab':Object.freeze({range:36,medium:'kharuun-hab-medium',high:'kharuun-hab-high',ultra:'kharuun-hab-ultra'}),
  'dockhand':Object.freeze({range:12,medium:'dockhand-medium',high:'dockhand-high',ultra:'dockhand-ultra'}),
  'listener-gate':Object.freeze({range:48,medium:'listener-gate-medium',high:'listener-gate-high'}),
  'listener-hall':Object.freeze({range:34,medium:'listener-hall-medium',high:'listener-hall-high'}),
  'zenith-crown-spire':Object.freeze({range:650,medium:'zenith-crown-spire-medium',high:'zenith-crown-spire-high'}),
  'relief-shuttle':Object.freeze({range:100,medium:'relief-shuttle-medium',high:'relief-shuttle-high',ultra:'relief-shuttle-ultra'}),
  'crooked-lantern':Object.freeze({range:30,medium:'crooked-lantern-medium',high:'crooked-lantern-high'}),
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
