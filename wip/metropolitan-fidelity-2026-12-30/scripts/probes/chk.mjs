import fs from 'node:fs';
const R='file:///home/claude/veyra-burning/';
const { imp } = await import(R+'tests/node-dom.mjs');
const f=globalThis.fetch;globalThis.fetch=async u=>{u=new URL(u);if(u.protocol!=='file:')throw Error('net '+u);u.search='';return new Response(fs.readFileSync(u));};
const {G,V3}=await imp('core.js');const {DISTRICTS,buildDistrict}=await imp('districts.js');const F=await imp('metropolitan-plan.js'),M=await imp('metropolitan-fabric.js');
const L=await imp('asset-library.js');
for(const id of ['frontage-grocer-medium','crew-bus','street-tree','freight-hauler-medium'])await L.acquireAsset(id).then(l=>{console.log(id,'ok');l.release()},e=>console.log(id,e.message));
const d=DISTRICTS.find(d=>d.id==='anchorage'),p=buildDistrict(d,{surfaceRoads:true});
for(const b of p.boxes)if(b.z0<-1205&&b.y1>30.5&&b.y0<37)console.log([b.x0,b.x1,b.z0,b.z1,b.y0,b.y1].map(v=>v.toFixed(1)).join(' '));
globalThis.location??={href:R};G.quality=2;
M.updateFabric(V3(-1100,40,-1200),2);for(let i=0;i<10;i++){await new Promise(r=>setTimeout(r,200));}console.log(F.RISE.trees.length,F.RISE.props.map(p=>p.id).join(),M.fabricStats(),L.assetResources());
M.updateFabric(V3(-1100,40,-1200),1);await new Promise(r=>setTimeout(r,1500));console.log(M.fabricStats().models,L.assetResources());M.releaseFabric();console.log(L.assetResources());
for(const id of new Set(F.RISE.props.map(p=>p.id).concat('street-tree'))){const l=await L.acquireAsset(id);l.scene.traverse(o=>{if(o.isMesh){const m=o.material;console.log(id,o.name,m.type,m.name,m.color?.getHexString(),m.roughness,m.metalness,m.emissive?.getHexString(),m.emissiveIntensity,m.vertexColors,m.flatShading,Object.keys(o.geometry.attributes).map(k=>k+':'+o.geometry.attributes[k].array.constructor.name+o.geometry.attributes[k].itemSize+o.geometry.attributes[k].normalized).join(' '),!!o.geometry.index, m.uuid.slice(0,4))}});l.release();}
