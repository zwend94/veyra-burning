import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true,construct:()=>any()});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),localStorage:{getItem:()=>null,setItem:noop}});
const {G,THREE,V3}=await import('../js/core.js'),{buildCapital}=await import('../js/capitals.js'),{createAssetLibrary}=await import('../js/asset-library.js'),{placeAssets,placedBoxes,collisionOf}=await import('../js/asset-places.js'),{createCinderCrew,cinderCrewRows,CINDER_CREW,BEARING_OPTIONS,bearingRecord}=await import('../js/cinder-crew.js');
const root=new URL('../',import.meta.url),fetcher=async url=>{const f=await readFile(new URL(url.pathname.slice(1),root));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};};
const lib=createAssetLibrary({fetcher,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}}),list=await lib.listing(),parent=new THREE.Group();
const b=buildCapital('station'),pos=V3(400,300,-1400),p={id:'cinder',y:pos.y+b.dock.floorY,cap:{pos,dock:b.dock}};
const rows=cinderCrewRows(p),ship=rows[0],manifest=list.find(x=>x.id===ship.id);
assert.equal(rows.length,3);assert.ok(rows.every(r=>list.some(x=>x.id===r.id)));
const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0&&a.z0<b.z1&&a.z1>b.z0;
const solid=placedBoxes(collisionOf(manifest),[ship.at[0],ship.y,ship.at[1]],ship.turn)[0];
const boxes=b.boxes.map(q=>({...q,x0:q.x0+pos.x,x1:q.x1+pos.x,y0:q.y0+pos.y,y1:q.y1+pos.y,z0:q.z0+pos.z,z1:q.z1+pos.z}));
assert.ok(!boxes.some(q=>overlap(q,solid)),'native freighter bounds clear dock geometry');
for(const [x,y,z]of b.dock.pads){
 const pad={x0:pos.x+x-10,x1:pos.x+x+10,y0:p.y,y1:p.y+25,z0:pos.z+z-10,z1:pos.z+z+10};
 assert.ok(!overlap(pad,solid),'all three established landing circles are clear');
}
for(const row of rows.slice(1)){
 const r={x0:row.at[0]-.8,x1:row.at[0]+.8,y0:row.y,y1:row.y+2,z0:row.at[1]-.8,z1:row.at[1]+.8};
 assert.ok(!boxes.some(q=>overlap(q,r))&&!overlap(r,solid),'actor prompt on walkable floor outside ship');
 assert.ok(Math.hypot(row.at[0]-ship.at[0],row.at[1]-ship.at[1])<15,'actor belongs to service recess');
}
const stats=rows.map(r=>list.find(x=>x.id===r.id));
assert.ok(stats.reduce((n,a)=>n+a.draws,0)<=13&&stats.reduce((n,a)=>n+a.triangles,0)<7500&&stats.reduce((n,a)=>n+a.bytes,0)<224*1024);
let foot=true,lastChoice=null,handles=[],providers=new Set(),quality=0,playerPos=V3();
const encounter=createCinderCrew({getPlace:()=>p,parent:()=>parent,place:opt=>placeAssets({...opt,provide:(z,f)=>{providers.add(f);return()=>providers.delete(f)},acquire:lib.get,manifest:lib.listing,quality:()=>quality}),interact:h=>{const h2={...h,remove(){handles=handles.filter(x=>x!==h2)}};handles.push(h2);return h2;},onFoot:()=>foot,choose:c=>lastChoice=c,playerPos:()=>playerPos});
encounter.load();encounter.load();assert.equal(handles.length,2);assert.equal(providers.size,1);assert.equal(encounter.mounted.mounted,0);
const eye=V3(ship.at[0]+7,ship.y+1.5,ship.at[1]);encounter.update(.016,eye);assert.equal(await encounter.mounted.ready,3);
encounter.update(.033,eye);assert.deepEqual(handles.map(h=>h.zone),['space','space']);
assert.deepEqual(encounter.mounted.group.children.map(o=>o.userData.placementId).sort(),rows.map(r=>r.id).sort());
// Check the actual three simultaneously visible native leases, not merely
// the canonical entries in the registry. Both dialogue actors stay present
// at every tier, while optional freighter detail shares the original cap.
const tierStats=[];
for(const q of [0,1,2,3,0]){
 quality=q;encounter.update(.033,eye);assert.equal(await encounter.mounted.ready,3);encounter.update(.033,eye);
 const mounted=encounter.mounted.group.children;assert.equal(mounted.length,3);assert.ok(mounted.every(o=>o.visible));
 assert.deepEqual(handles.map(h=>h.zone),['space','space'],'both named interactions remain available');
 const shipMesh=mounted.find(o=>o.userData.placementId===ship.id),expected=ship.id+(q===0?'':q===1?'-medium':'-high');assert.equal(shipMesh?.userData.assetVariantId,expected);
 let draws=0,triangles=0;for(const node of mounted)node.traverseVisible(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 const bytes=lib.usage().bytes;
 assert.ok(draws<=13&&triangles<7500&&bytes<224*1024,'original simultaneous Cinder cap q'+q+' '+JSON.stringify({draws,triangles,bytes}));
 tierStats.push({draws,triangles,bytes});
}
assert.ok(tierStats[0].triangles<tierStats[1].triangles&&tierStats[1].triangles<tierStats[2].triangles);assert.deepEqual(tierStats[0],tierStats[4]);assert.deepEqual(tierStats[2],tierStats[3],'Ultra retains all three approved native profiles');
console.log('Cinder simultaneous native quality tiers',JSON.stringify({low:tierStats[0],medium:tierStats[1],high:tierStats[2],ultra:tierStats[3]}));
for(const [i,h] of handles.entries()){
 h.f();assert.equal(lastChoice.name,CINDER_CREW[i].name);assert.deepEqual(lastChoice.opts.map(o=>o.t),[...CINDER_CREW[i].topics.map(t=>t[0]),...(i===0?[BEARING_OPTIONS.start]:[]),'Leave']);
 lastChoice.opts[0].f();assert.equal(lastChoice.text,CINDER_CREW[i].topics[0][1]);assert.deepEqual(lastChoice.opts.at(-1),{t:'Leave'});
}
// The actual existing First Watch trail and Format 2 slots drive the
// civilian pilot's earned narrative context. His topic remains read-only.
const F=await import('../js/first-watch.js'),R=await import('../js/rpg.js'),{ui}=await import('../js/ui.js'),{audio}=await import('../js/audio.js'),{createSaves,stow}=await import('../js/saves.js');
let dock='cinder',manifestChoice,writes=0;ui.choose=o=>{manifestChoice=o;};ui.toast=noop;audio.sfx=noop;
const pilot=handles.find(h=>h.label==='Talk to Ilan Oss'),topic=()=>lastChoice.opts.find(o=>/Lift Nine passenger record/.test(o.t));
let lastTopic=null;
for(const [publicCopy,credits] of [[true,120],[false,260]]) {
 const disk=new Map(),ls={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
 let slots=createSaves({ls,ships:{kestrel:1}});
 Object.assign(G,{zone:'space',mode:'foot',player:{alive:true},flags:{},credits:0,story:1,cargo:{},mods:[],fleet:{},ship:'kestrel',api:{dockedAt:()=>dock,save(){writes++;assert.ok(slots.write(1,stow({v:2,flags:G.flags,story:G.story,credits:G.credits,rpg:R.rpgSave()})));}}});
 R.rpgLoad(undefined);
 const restore=()=>{slots=createSaves({ls,ships:{kestrel:1}});const s=slots.read(1);G.flags=s.flags;G.credits=s.credits;G.rpg=s.rpg;};
 pilot.f();assert.equal(topic(),undefined,'no unearned trail hint');
 const priorWrites=writes;
 dock='halden';F.fountainSlip();manifestChoice.opts[0].f(); dock='cinder';pilot.f();assert.ok(topic(),'earned passenger record topic');
 let old=topic().f;old();assert.match(lastChoice.text,/Zenith.*visitor directory/i);assert.equal(writes,priorWrites+1,'guidance is read-only');
 restore();pilot.f();const shown=lastChoice;old();assert.equal(lastChoice,shown,'old slot callback cannot replace restored dialogue');
 dock='zenith';F.census(300);dock='cinder';pilot.f();topic().f();assert.match(lastChoice.text,/Sallow.*Cinder Dock/i);assert.equal(G.credits,0);
 F.manifestOptions('bar')[0].f();manifestChoice.opts[publicCopy?0:1].f();assert.equal(G.credits,credits);
 restore();pilot.f();topic().f();assert.match(lastChoice.text,publicCopy?/public.*names.*private/i:/only copy.*families/i);
 assert.equal(G.flags.watchPublic,publicCopy);assert.equal(G.credits,credits);assert.equal(writes,priorWrites+3,'only the original three trail actions save');
 lastTopic=topic().f;
}
console.log('Cinder crew: earned Lift Nine guidance follows actual prior actions and both Format 2 outcomes, no fresh payouts');
// Separate voluntary local consent from the read-only original topics and
// already-earned Lift Nine trail. Exercise both outcomes using the real handles
// and Format-2 write/read/Continue path, with a fresh flags object each time.
const Rel=await import('../js/relations.js'),J=await import('../js/journal.js');
const mechanic=handles.find(h=>h.label==='Talk to Sefna Arel');
const visit=h=>{playerPos.copy(h.pos);h.f();};
const option=key=>lastChoice.opts.find(o=>o.t===BEARING_OPTIONS[key]);
let oldBearing=null;
for(const policy of ['check','hold']){
 const disk=new Map(),ls={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
 let slots=createSaves({ls,ships:{kestrel:1}}),saved=0;
 const prior={watchSlip:true,watchChart:true,granted:{watchManifest:true},watchPublic:policy==='check',unrelated:{retained:true}};
 Object.assign(G,{zone:'space',mode:'foot',player:{alive:true},flags:structuredClone(prior),credits:1234,story:99,cargo:{},mods:[],fleet:{},ship:'kestrel',crossing:false,prologueActive:false,api:{dockedAt:()=>dock,save(){
  saved++;assert.ok(slots.write(1,stow({v:2,flags:G.flags,story:G.story,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}})));
 }}});
 R.rpgLoad(undefined);J.journalLoad(undefined);
 assert.ok(slots.write(1,stow({v:2,flags:G.flags,story:G.story,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}})));
 const reload=()=>{const before=G.flags;slots=createSaves({ls,ships:{kestrel:1}});const s=slots.read(1);G.flags=s.flags;G.credits=s.credits;G.story=s.story;R.rpgLoad(s.rpgx?.rpg);J.journalLoad(s.rpgx?.journal);assert.notEqual(G.flags,before,'Continue has a new save-session object');};
 const snapshot=()=>JSON.stringify({flags:G.flags,credits:G.credits,story:G.story,journal:J.journalSave(),saved});
 const passive=snapshot();visit(mechanic);lastChoice.opts[0].f();visit(pilot);assert.ok(topic(),'already-earned Lift Nine remains available');topic().f();assert.equal(snapshot(),passive,'original conversations and passenger-record guidance remain read-only');
 assert.deepEqual(bearingRecord(),{step:0,choice:null});visit(mechanic);
 const start=option('start').f;
 playerPos.x+=12;start();assert.equal(snapshot(),passive,'distant option cannot establish consent');
 playerPos.copy(mechanic.pos);foot=false;start();assert.equal(snapshot(),passive,'off-deck option cannot establish consent');foot=true;
 G.player.alive=false;start();assert.equal(snapshot(),passive,'dead player cannot establish consent');G.player.alive=true;
 G.crossing=true;start();assert.equal(snapshot(),passive,'crossing cannot establish consent');G.crossing=false;
 reload();visit(mechanic);const shown=lastChoice,initial=snapshot();start();assert.equal(snapshot(),initial,'same-location Continue refuses obsolete initial callback');assert.equal(lastChoice,shown);
 option('start').f();assert.equal(bearingRecord().step,1);assert.equal(saved,1);assert.ok(Rel.knownContacts().some(c=>c.id==='sefna-arel'&&c.name==='Sefna Arel'));
 visit(mechanic);assert.equal(option('check'),undefined,'cannot settle before listening to pilot');
 visit(pilot);const hear=option('hear').f;reload();visit(pilot);const afterStart=snapshot();hear();assert.equal(snapshot(),afterStart,'same-location Continue refuses obsolete listening callback');
 option('hear').f();assert.equal(bearingRecord().step,2);assert.equal(saved,2);assert.ok(Rel.knownContacts().some(c=>c.id==='ilan-oss'&&c.name==='Ilan Oss'));
 visit(mechanic);const decision=option(policy).f;
 playerPos.copy(pilot.pos);const afterHear=snapshot();decision();assert.equal(snapshot(),afterHear,'proximity to the other actor cannot choose terms');
 visit(mechanic);reload();visit(mechanic);const restored=snapshot();decision();assert.equal(snapshot(),restored,'same-location Continue refuses obsolete final choice');
 option(policy).f();assert.deepEqual(bearingRecord(),{step:3,choice:policy});
 assert.equal(Rel.value('sefna-arel'),policy==='check'?9:13);assert.equal(Rel.value('ilan-oss'),policy==='check'?13:9);
 assert.ok(J.unlocked('cinder-bearing-'+policy));assert.ok(!J.unlocked('cinder-bearing-'+(policy==='check'?'hold':'check')));
 assert.equal(J.journalSave().log.length,1);assert.equal(saved,3);assert.equal(G.credits,1234);assert.equal(G.story,99);
 for(const [k,value] of Object.entries(prior))assert.deepEqual(G.flags[k],value,'unrelated prior state '+k+' retained');
 const completed=snapshot();decision();assert.equal(snapshot(),completed,'obsolete final choice cannot duplicate relationship or Codex');
 reload();visit(mechanic);assert.equal(option('start'),undefined);assert.equal(option('check'),undefined);assert.equal(option('hold'),undefined);
 assert.match(lastChoice.text,policy==='check'?/conditional/:/did not take a slot/);visit(pilot);assert.ok(topic(),'earned passenger record retained after optional outcome');
 assert.deepEqual(bearingRecord(),{step:3,choice:policy});assert.equal(saved,3);assert.equal(J.journalSave().log.length,1);assert.ok(J.unlocked('cinder-bearing-'+policy));
 oldBearing=decision;
}
console.log('Cinder Bearing Held: both voluntary terms, actual Format-2 slot write/read recovery, same-location stale callbacks, proximity/flight/death/crossing guards, read-only original/earned dialogue, no currency/story or duplicate relationship/Codex');
foot=false;encounter.update(.016,eye);const closed=lastChoice;lastTopic();oldBearing();assert.equal(lastChoice,closed,'off-foot stale callback is ignored');assert.deepEqual(handles.map(h=>h.zone),['','']);assert.equal(encounter.mounted.mounted,1);
encounter.unload();encounter.unload();assert.equal(handles.length,0);assert.equal(providers.size,0);assert.equal(parent.children.length,0);assert.deepEqual(lib.usage(),{bytes:0,triangles:0,loading:0,queued:0});
console.log('Cinder crew: real GLB assets, clear floor/pads, actual prompts/dialogues, complete lifecycle; '+JSON.stringify(stats.map(a=>({id:a.id,draws:a.draws,triangles:a.triangles,bytes:a.bytes}))));
