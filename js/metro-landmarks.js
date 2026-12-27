// Existing original, manifest-backed model families for the surveyed landmark slots.
// Fit within the original per-anchor visual envelope; collision remains plan-owned.
// Generic structural/support assets are deliberate substitutions, not new asset IDs.
export const LANDMARKS = Object.freeze({
  'dom-colonnade-column': {model:'road-pylon', fit:[2.4,12,2.4]},
  'dom-assembly-wall-bay': {model:'dominion-admin-block', fit:p=>[p.w,18,2.4]},
  'dom-assembly-entrance': {model:'dominion-assembly-front', fit:[16,16,6], keepProcedural:true},
  'dom-statue': {model:'civic-monument', fit:[3,7.9,3]},
  'dom-standard': {model:'deck-lamp',fit:[.7,13,.7],keepProcedural:true},
  'tacet-tower-tier': {model:'listener-tower', fit:p=>[p.w,16,p.dz]},
  'tacet-tower-crown': {model:'listener-tower', fit:p=>[p.r*2,18,p.r*2]},
  'tacet-gate': {model:'listener-gate', fit:[16,18,4],keepProcedural:true},
  'tacet-archive-shelf': {model:'listener-archive', fit:[9,7,1.2]},
  'tacet-lamp': {model:'listener-chime', fit:[.8,4.5,.8]},
  'tacet-training-post': {model:'listener-chime', fit:[1.1,2.9,1.1]},
  'dom-admin': {model:'dominion-admin-block',fit:p=>[p.w,p.h,p.dz]},
  'legation-residence': {model:'dominion-envoy-residence',fit:p=>[p.w,p.h,p.dz]},
});
// Portal collision geometry is kept visible: full portal models currently have
// mismatched openings. The keepProcedural flag intentionally leaves surveyed fallback
// geometry alone; no potentially obstructive model is mounted at these portals.
export function landmarkModel(slot) { return LANDMARKS[slot]?.model || slot; }
export function fitTransform(slot, p, bounds) {
  const spec=LANDMARKS[slot], target=typeof spec?.fit==='function'?spec.fit(p):spec?.fit;
  if(!target)return {scale:[1,1,1],offset:[0,0,0]};
  const [lo,hi]=bounds, scale=target.map((n,i)=>n/(hi[i]-lo[i]));
  return {scale,offset:[-(lo[0]+hi[0])*scale[0]/2,-lo[1]*scale[1],-(lo[2]+hi[2])*scale[2]/2]};
}
