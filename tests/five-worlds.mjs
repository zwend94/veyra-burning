// Combined actual planet registrations: no WebGL or simulated user-input claim.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),window:globalThis,innerWidth:960,innerHeight:540,addEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener:()=>{}})});
const {V3,THREE}=await import('../js/core.js');
const {allPlanets,allOrbits,registerOrbit,orbitJump,chartedPlanetsFrom,destinationsFrom,planetTransit,descentTarget,localCampaignFor}=await import('../js/universe.js');
const {planetChartRow,chartTravel,chartDirections}=await import('../js/mapdata.js');
const {celestialBodies,sightings,homeBody}=await import('../js/celestial.js');
registerOrbit({zone:'space',name:'Veyra orbit'}); // main.js runtime adapter, other orbit registrations actual
for(const name of ['veyra','kharuun','elyndra','chandra','habes'])await import(`../js/${name}.js`);
const planets=[...allPlanets()],orbits=[...allOrbits()];
assert.equal(planets.length,5);assert.equal(orbits.length,5);
assert.deepEqual(planets.map(x=>x.id).sort(),['chandra','elyndra','habes','kharuun','veyra']);
assert.equal(new Set(planets.map(x=>x.orbit)).size,5);assert.equal(new Set(planets.map(x=>x.zone)).size,5);
assert.equal(celestialBodies().length,5);
for(const p of planets){
 assert.equal(homeBody(p.orbit),p);assert.equal(sightings(p.orbit).length,4);
 assert.deepEqual(destinationsFrom(p.orbit),[p]);assert.equal(chartedPlanetsFrom(p.orbit).length,5);
 assert.equal(descentTarget(p.orbit,p.center),p);assert.equal(planetTransit(p.zone,p,'depart').zone,p.orbit);assert.equal(planetTransit(p.orbit,p,'arrive').zone,p.zone);
 const local=planetChartRow(p.orbit,p);
 assert.equal(local.remote,false); assert.equal(chartDirections(local),null);
 assert.equal(chartTravel({...local,dist:500},true,true),false); assert.equal(chartTravel({...local,dist:5000},true,true),true);
 assert.ok(local.blurb.length>p.blurb.length);
 if(p.id!=='veyra')assert.ok(localCampaignFor(p.zone),p.id);
 for(const q of planets){if(p!==q){const row=planetChartRow(p.orbit,q);
 assert.equal(row.remote,true); assert.equal(row.transferPlanet,q);
 assert.equal(chartTravel({...row,dist:2},true,true),true);
 assert.equal(chartTravel({...row,dist:2},false,true),false);
 assert.equal(chartTravel({...row,dist:2},true,true,true),q.id==='kharuun');
 assert.match(chartDirections({...row,travel:true}).steps[0],/skip drive/);
 assert.match(chartDirections({...row,travel:false}).steps[0],/not available/);
 const jump=orbitJump(p.orbit,q);assert.ok(jump,`${p.id} to ${q.id}`);assert.equal(jump.zone,q.orbit);assert.equal(descentTarget(p.orbit,q.center),null);assert.equal(planetTransit(p.orbit,q,'arrive'),null);assert.ok(p.celestial.position.distanceTo(q.celestial.position)>p.celestial.radius+q.celestial.radius);}}
}
const {createSaves}=await import('../js/saves.js');const {VEH}=await import('../js/ships.js');const mem=new Map(),ls={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const disk=createSaves({ls,ships:VEH,now:()=>42});const flags={kharuun:{step:5,choice:'cut'},elyndra:{step:7,choice:'licensed',sideRead:63,sideDone:63},chandra:{step:9,response:'publish',reform:'review'},habes:{step:7,evidence:15,choice:'audit',review:3},unrelated:{marker:true}};
for(const p of planets){assert.ok(disk.write(1,{v:2,story:8,credits:1250,last:`test-${p.id}`,lastZone:p.zone,flags}));const out=disk.read(1);assert.equal(out.v,2);assert.equal(out.lastZone,p.zone);assert.equal(out.credits,1250);assert.equal(out.flags.kharuun.choice,'cut');assert.equal(out.flags.elyndra.choice,'licensed');assert.equal(out.flags.elyndra.sideDone,63);assert.equal(out.flags.chandra.response,'publish');assert.equal(out.flags.habes.choice,'audit');assert.equal(out.flags.unrelated.marker,true);}
assert.ok(disk.check({v:2,story:0,flags:{},credits:250}));
console.log('Five real planet registrations; 20 directed jump routes and four remote sky bodies per orbit; scoped format-2 simultaneous campaign flags survive each world.');

// Original authored maps differ without labels; same visual descriptor from every orbit.
const {paintMap}=await import('../js/celestial.js'),{createLocalGlobe,createCelestialView}=await import('../js/celestial-view.js');
const color=new THREE.Color(),srgb=new THREE.Color();
const write=(c,d,k)=>{srgb.copy(c).convertLinearToSRGB();for(const [i,v] of [srgb.r,srgb.g,srgb.b].entries())d[k+i]=Math.round(Math.max(0,Math.min(1,v))*255);};
const summaries=new Map();
for(const p of planets){
 const map=paintMap(p.celestial,128,color,write),acc=[0,0,0],lights=[],palette=new Set();
 for(let k=0;k<map.data.length;k+=4){for(let i=0;i<3;i++)acc[i]+=map.data[k+i];lights.push(map.data[k+3]);palette.add([map.data[k]>>4,map.data[k+1]>>4,map.data[k+2]>>4].join(','));}
 assert.ok(palette.size>12,p.id+' varied land/water/cloud coloration');
 summaries.set(p.id,acc.map(v=>v/lights.length));
}
for(const [id,a] of summaries)for(const [other,b] of summaries)if(id!==other)assert.ok(Math.hypot(...a.map((v,i)=>v-b[i]))>12,id+' distinct from '+other);
const parent=new THREE.Group(),view=createCelestialView(parent);
for(const p of planets){view.update(p.orbit,null);assert.equal(view.group.children.filter(q=>q.visible).length,4);}
const kept=view.group.children.map(m=>m.material.uniforms.uMap.value);
for(let i=0;i<8;i++)for(const p of planets)view.update(p.orbit,null);
assert.equal(view.group.children.length,5);assert.deepEqual(view.group.children.map(m=>m.material.uniforms.uMap.value),kept);
const p=planets.find(p=>p.id==='habes'),globe=createLocalGlobe(p.celestial.radius,p.center,p.celestial);
assert.deepEqual(globe.material.uniforms.uMap.value.image.data,paintMap(p.celestial,256,color,write).data);
let disposed=0;globe.material.uniforms.uMap.value.addEventListener('dispose',()=>disposed++);globe.material.dispose();globe.geometry.dispose();assert.equal(disposed,1);
console.log('Five unique map palettes, shared local map, bounded remote cache and texture disposal verified.');

// Actual native commodity markets reuse the one existing shared registry and hold.
const E=await import('../js/economy.js'),C=await import('../js/commerce.js'),R=await import('../js/rpg.js'),O=await import('../js/orbitmarket.js'),{G}=await import('../js/core.js'),{merchant}=await import('../js/merchants.js');
assert.equal(E.worldMarkets('veyra').length,6);assert.equal(O.layout().stalls.length,6);assert.equal(O.board({}).length,6);
for(const id of ['kharuun','elyndra','chandra','habes']){const rows=E.worldMarkets(id);assert.ok(rows.length>=2,id+' has distinct native commodity markets');for(const m of rows){assert.equal(merchant(m.who).goods,true);assert.equal(merchant(m.who).zone,m.zone);assert.equal(E.marketAt(m.place,m.zone).who,m.who);assert.ok(!Object.hasOwn(m.mul,'quiet'),'protected quiet glass is never added to native commodity stock');}}
assert.equal(E.marketAt('glass','kharuun').who,'glass_supply');assert.equal(E.marketAt('glass','city'),undefined);assert.equal(E.marketAt('canopy','city').who,'ngozi');assert.equal(E.marketAt('cinder','space').who,'trader');
Object.assign(G,{zone:'kharuun',flags:structuredClone(flags),credits:1000,cargo:{},mods:[],story:8,ship:'kestrel',fleet:{}});R.rpgLoad(undefined);
const buy=C.listing('glass_supply').find(q=>q.key==='lumen');assert.ok(buy?.max>=1);assert.ok(C.buy('glass_supply','lumen',1).ok);assert.equal(G.cargo.lumen,1);const paid=1000-G.credits;assert.ok(paid>0);
E.see(G.flags,'glass_supply');assert.ok(disk.write(2,{v:2,story:G.story,last:'glass',lastZone:'kharuun',flags:G.flags,cargo:G.cargo,ship:G.ship,credits:G.credits}));const transported=disk.read(2);assert.equal(transported.cargo.lumen,1);assert.ok(E.seen(transported.flags).some(r=>r.who==='glass_supply'));
Object.assign(G,{zone:'chandra',flags:transported.flags,cargo:transported.cargo,credits:transported.credits});const sold=C.sell('chandra-ceramics',{cargo:'lumen'},1);assert.ok(sold.ok&&sold.total>paid,'native transparent legal price spread');assert.equal(G.cargo.lumen||0,0);assert.ok(G.credits>1000);E.see(G.flags,'chandra-ceramics');assert.ok(E.seen(G.flags).some(r=>r.who==='chandra-ceramics'));
console.log('Native markets: four world-specific commodity economies, scoped location lookup, unchanged Spindle six-stall layout, real cargo purchase/save/sale and price history.');

// Ambient local NPCs retain the existing walk graph and dialogue renderer, but
// their occupations, conversations and work directions describe their world.
const {localCrowdProfile}=await import('../js/planetary-crowd.js'),{populate,lineFor}=await import('../js/crowd.js');
const profileCases=[['kharuun','redscar','wash observer','Redscar','metered'],['elyndra','crownwater','reading hall keeper','Crownwater','preserve'],['chandra','chandra-votive','assembly clerk','Assembly','review'],['habes','glassmere','court registrar','Glassmere','audit']];
const localFlags={won:true,kharuun:{act5:{step:4,choice:'metered'}},elyndra:{step:7,choice:'preserve'},chandra:{step:9,reform:'review'},habes:{step:7,choice:'audit'}};
const frozen=JSON.stringify(localFlags),noVeyra=/Halden|Sump|Spindle|Glass Quarter|Cinder Dock|Old Sorrow|the Terrace|the Enclave/i;
for(const [zone,place,occupation,landmark] of profileCases){
 const profile=localCrowdProfile(zone,place,localFlags);assert.ok(profile.jobs.includes(occupation));assert.ok(profile.lines.some(line=>line.includes(landmark)));assert.ok(profile.lines.every(line=>!noVeyra.test(line)));assert.ok(profile.work&&!noVeyra.test(profile.work));
 const before=localCrowdProfile(zone,place,{});assert.equal(profile.lines.length,before.lines.length+1,'specific completed local decision adds one contextual line');
 const pl={id:place,zone,seed:265,folk:8,nodes:[[0,0,0],[0,0,6]],links:[[1],[0]]};populate(pl);assert.ok(pl.people.length>0);assert.ok(pl.people.every(q=>q.species==='automaton'?profile.units.includes(q.job):profile.jobs.includes(q.job)));assert.ok(pl.people.some(q=>q.job===occupation));
 Object.assign(G,{zone,flags:localFlags,joined:true,heat:5});for(let i=0;i<50;i++)assert.ok(profile.lines.includes(lineFor(pl.people[i%pl.people.length])),'live local chatter does not inherit Veyra heat, allegiance or victory');
 assert.ok(localCrowdProfile(zone,place,localFlags,true).lines.every(line=>!noVeyra.test(line)));
}
assert.equal(JSON.stringify(localFlags),frozen);assert.equal(localCrowdProfile('city','glass',localFlags),null);assert.equal(localCrowdProfile('space','cinder',localFlags),null);
const {JOBS,LINES}=await import('../js/lines.js');const legacy={id:'glass',zone:'city',seed:265,folk:8,nodes:[[0,0,0],[0,0,6]],links:[[1],[0]]};populate(legacy);assert.ok(legacy.people.filter(x=>x.species!=='automaton').every(q=>JOBS.includes(q.job)));
Object.assign(G,{zone:'city',flags:{won:true},heat:0,joined:false});const random=Math.random;try{Math.random=()=>0;assert.equal(lineFor(legacy.people[0]),LINES.won[0]);}finally{Math.random=random;}
const {missions}=await import('../js/missions.js'),{ui}=await import('../js/ui.js');const originalChoose=ui.choose;let dialogue=null;ui.choose=q=>{dialogue=q;};
try{for(const [zone,place,occupation] of profileCases){Object.assign(G,{zone,flags:localFlags,heat:0,joined:false,witness:null});const q={name:'Test courier',species:'human',job:occupation,place,line:'Local introduction'},profile=localCrowdProfile(zone,place,localFlags),balance=G.credits;missions.crowdTalk(q);assert.equal(dialogue.text,'Local introduction');assert.equal(dialogue.opts.find(o=>o.t==='Got any work?').off,false);dialogue.opts.find(o=>o.t==='Got any work?').f();assert.equal(dialogue.text,profile.work,'actual work dialogue leads to existing native contacts');missions.crowdTalk(q);dialogue.opts.find(o=>o.t==='What is the talk?').f();assert.ok(profile.lines.includes(dialogue.text),'actual rumour callback uses local lines');assert.equal(G.credits,balance,'informational conversation neither creates work nor pays');}}finally{ui.choose=originalChoose;}
console.log('Actual local crowd occupations and conversations, local completed-choice context, Veyra legacy pool and unchanged profile state.');
