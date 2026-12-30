const {R}=await import('./shim.mjs');
const {height,waterAt}=await import(R+'/js/chandra-data.js');
const {G,V3,THREE}=await import(R+'/js/core.js');const {surfaceFor,prepareZone}=await import(R+'/js/universe.js');await import(R+'/js/chandra.js');const {ui}=await import(R+'/js/ui.js');
const {solid,groundAt}=await import(R+'/js/world.js');const D=await import(R+'/js/chandra-seven-data.js');
const p=surfaceFor("chandra"),handles=[];let opts;Object.assign(G,{zone:"chandra",mode:'foot',flags:{},credits:9999,player:{alive:true,pos:V3(),hp:10,maxHp:100,focus:5,focusMax:60},places:p.regions(),handles,vehicles:[],ents:[]});
ui.choose=q=>{opts=q;};ui.banner=ui.toast=()=>{};G.api={save(){},radio(){},shop(){},heal(){},interact(d){const h={...d,remove(){handles.splice(handles.indexOf(h),1);}};handles.push(h);return h;}};
await prepareZone('chandra');p.load();const L=G.places.find(q=>q.id==="chandra-sevenbridge");G.player.pos.copy(L.spots.spawn);let t=performance.now();p.campaign.update(1/60,G.player.pos);console.log('mount ms',performance.now()-t);
const {zoneRoot}=await import(R+'/js/world.js');const g=zoneRoot("chandra").children.find(c=>c.name==='Sevenbridge');let d=0,tri=0;g.traverse(o=>{if(o.isMesh){let v=true;for(let q=o;q;q=q.parent)if(!q.visible)v=false;if(!v)return;const n=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);d++;tri+=n;console.log(o.name||'-',Math.round(n),o.isInstancedMesh?o.count:'')}});console.log('draws',d,'tris',Math.round(tri));
for(const k of Object.keys(D.SPOTS)){const [x,z]=D.spotXZ(k),y=height(x,z),f=groundAt(x,y+1,z),s=solid(x,y+1,z,.4,.8);if(s.length||Math.abs(f-y)>.6)console.log('SPOT',k,y.toFixed(2),f.toFixed(2),s.length);}
for(const q of G.places)console.log(q.id,q.people.length,q.nodes.length,solid(q.spots.spawn.x,q.spots.spawn.y+1,q.spots.spawn.z,.5,.8).length,q.pads.map(a=>solid(a.x,a.y+3,a.z,6,2.5).length));
console.log(handles.length);
