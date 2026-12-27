const source='tools/build-production-batch-b.mjs';
const row=(path,family,title,use,facing='+Z')=>({path,family,title,use,source,facing,collision:false,lod:'Compact static original visual; existing placement and fallback authoritative.',sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/asset-production-batch-b/'+source,status:'Generated original; deterministic profile checked; rendered/device pending'});
export const rows={
 'kharuun-field-surveyor':{...row('characters/kharuun-field-surveyor','cast','Kharuun field surveyor','Civilian surveyor animated rigid rig: Idle/Walk/Consult/Work. Existing NPC behavior owns animation.'),source:'tools/build-cast-assets.mjs',sourceUrl:'https://github.com/zwend94/veyra-burning/blob/feature/asset-production-batch-b/tools/build-cast-assets.mjs'},
 'glass-expanse-salvage':row('props/glass-expanse-salvage','kharuun-regional','Glass Expanse salvage pile','Salvage visual, 4.8m footprint; existing interaction and collision only.'),
 'redscar-wash-gauge':row('props/redscar-wash-gauge','kharuun-regional','Redscar wash gauge','Compact wash gauge display, no new environmental simulation.'),
 'irongrave-verifier-desk':row('props/irongrave-verifier-desk','kharuun-regional','Irongrave verifier desk','Existing desk/contract visual, +Z.'),
 'elyndra-field-canopy':row('buildings/elyndra-field-canopy','elyndra-architecture','Elyndra field canopy','Open observation shelter in pale stone/jade; collide existing piers only.'),
 'chandra-garden-arcade':row('buildings/chandra-garden-arcade','chandra-architecture','Chandra garden arcade','Public ceramic arcade visual, open access.'),
 'habes-reception-terrace':row('buildings/habes-reception-terrace','habes-architecture','Habes reception terrace','Ivory, brass and indigo public reception canopy.'),
 'elyndra-monitoring-skiff':row('ships/elyndra-monitoring-skiff','civilian-orbital','Elyndra monitoring skiff','Original peaceful research craft, scenery only; no physics or collision.','-Z')
};
