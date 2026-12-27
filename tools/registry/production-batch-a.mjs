const source='tools/build-production-batch-a.mjs';
const row=(path,family,title,use)=>({path,family,title,use,source,facing:'+Z',collision:false,lod:'Compact original static fitting; use near-only, retain authoritative surveyed collision and fallback.',sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/asset-production-batches/'+source,status:'Original generated visual fitting; deterministic validation; rendered/device verification pending'});
export const rows={
 'dominion-assembly-portal-fit':row('buildings/dominion-assembly-portal-fit','dominion-landmark','Surveyed assembly entrance','16×16×6 m, 8×8 m clear central aperture; keep both piers and lintel collision. Fit without scaling.'),
 'listener-portal-fit':row('buildings/listener-portal-fit','listener-landmark','Surveyed Listener portal','16×18×4 m, 8×9 m clear central aperture; keep both surveyed piers and lintel collision. No writing.'),
 'dominion-standard-fit':row('props/dominion-standard-fit','dominion-landmark','Ceremonial standard','2.4×13×0.7 m visual envelope, fixed central post; only the original narrow post collider remains. No whole-bounds collision.'),
 'zenith-hub-lift-door':row('interiors/zenith-hub-lift-door','zenith-modular','Zenith lift doorway overlay','4×4.4×0.4 m; 3×4 m clear portal, visually frame existing lift; not a moving door.'),
 'zenith-hub-observatory-console':row('props/zenith-hub-observatory-console','zenith-modular','Zenith observation console','5.8×1.3×1.8 m floor origin, +Z face; mount within authored counter collider.'),
 'zenith-hub-maintenance-console':row('props/zenith-hub-maintenance-console','zenith-modular','Zenith maintenance console','5.8×1.3×1.8 m original brushed bronze and cyan maintenance fitting, existing counter collision owns behavior.')
};
