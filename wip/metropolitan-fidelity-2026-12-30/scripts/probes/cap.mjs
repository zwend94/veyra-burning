const { imp } = await import('file:///home/claude/veyra-burning/tests/node-dom.mjs');
const {G,V3}=await imp('core.js'),C=await imp('city.js');await imp('metropolitan-fabric.js');let m={};
for(const q of [0,1,2,3])for(const [x,z] of [[-1100,-1255],[-1700,-1500],[-600,-600],[0,0],[-2400,-1600]]){G.quality=q;C.releaseCityChunks();C.streamCity(V3(x,40,z),true);const d=C.cityDrawn();for(const k in d)m[k]=Math.max(m[k]||0,d[k]);}console.log(m);
