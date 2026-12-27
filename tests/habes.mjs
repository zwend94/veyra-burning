import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,THREE}=await import('../js/core.js');
const {HZONE,HORBIT,POINTS,DISTRICTS,ROADS,CHOICES,HABES_MODELS,act,cleanHabes,height}=await import('../js/habes-data.js');
const {groundAt,solid,moveBody,zoneRoot}=await import('../js/world.js');
const {surfaceFor,orbitFor,orbitJump,registerOrbit,planetTransit,savedPlace}=await import('../js/universe.js');
const {merchant}=await import('../js/merchants.js');
const {ui}=await import('../js/ui.js');
const {buyResidence,owned,homes,registerResidence}=await import('../js/safehouse.js');
const {rpgLoad,rpgSave,XP}=await import('../js/rpg.js');
const {journalLoad,journalSave,unlocked}=await import('../js/journal.js');
const {HABES_LANDMARKS}=await import('../js/habes-landmarks.js');
const {upgrade}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
const {createHabesDressing}=await import('../js/habes.js');
const {createAssetLibrary}=await import('../js/asset-library.js');
const {value,nudge,knownContacts}=await import('../js/relations.js');
const {civicAction,cleanCivic,dispatchView,SETTLEMENTS}=await import('../js/habes-civic.js');
const {settleHabesGarden}=await import('../js/habes-leisure.js');
const {newGarden,gardenMove}=await import('../js/zenith-games.js');
const {dayKey}=await import('../js/contracts.js');
registerOrbit({zone:'space'});const p=surfaceFor(HZONE),o=orbitFor(HORBIT),handles=[];
assert.equal(orbitJump('space',p).zone,HORBIT);assert.equal(planetTransit(HZONE,p,'depart').zone,HORBIT);
Object.assign(G,{zone:HZONE,mode:'foot',flags:{},credits:10000,player:{alive:true,pos:V3(),hp:10,maxHp:100,focus:5,focusMax:60},places:p.regions(),handles,vehicles:[],ents:[]});rpgLoad();
let opts=[],line='',saves=0;
ui.choose=q=>{opts=q.opts;line=q.text;};ui.banner=ui.toast=()=>{};
G.api={save(){saves++;},radio(){},shop(){},dockedAt:()=>G.docked,interact(d){const h={...d,remove(){handles.splice(handles.indexOf(h),1);}};handles.push(h);return h;},removeEnts(){}};
p.load();p.load();
const count=handles.length;
assert.equal(G.places.length,5);assert.ok(G.places.every(q=>q.people.length>0));
for(const r of ROADS)for(let j=1;j<r.length;j++){
 const [x,z]=r[j-1],[X,Z]=r[j],len=Math.hypot(X-x,Z-z);
 for(let t=0;t<=1;t+=1/Math.ceil(len)){const a=x+(X-x)*t,b=z+(Z-z)*t,y=height(a,b);
 assert.equal(y,0,'flat connected public bypass');assert.equal(solid(a,y+1,b,2.8,.8).length,0,`runabout clearance ${a},${b}`);}
}
for(const q of G.places) {for(const a of [q.pads[0],q.spots.spawn]){assert.equal(groundAt(a.x,a.y+2,a.z),a.y);assert.equal(solid(a.x,a.y+1,a.z,.32,.8).length,0,`${q.id} landing and spawn clearance`);}}
for(const [k,[x,z]] of Object.entries(POINTS))assert.equal(solid(x,height(x,z)+1,z,.32,.8).length,0,`${k} interaction clearance`);
for(const [x,a,b] of [[-35,-35,-47],[-409,-252,-261],[409,254,244],[369,-331,-341],[-326,335,324]]){
 const walker={p:V3(x,0,a),v:V3(0,0,-2.5),w:.32,h:1.75,ground:true};
 for(let i=0;i<Math.ceil((a-b)/2.5*60);i++){walker.v.set(0,0,-2.5);moveBody(walker,1/60);}
 assert.ok(Math.abs(walker.p.z-b)<.12,'walked through actual open room doorway '+x);
}
for(let z=95;z>=-51;z-=1){assert.equal(groundAt(0,1,z),0);assert.equal(solid(0,1,z,.32,.8).length,0,'palace central avenue');}
function click(label,choice){const h=handles.find(h=>h.label===label);assert.ok(h,label);G.player.pos.copy(h.pos);opts=[];h.f();if(choice!==undefined){const q=opts[choice];assert.ok(q?.f,label+' choice');q.f();}}
// Existing accessible landmarks: walk the real surface collision from
// each district's public ground, including the passenger room's door.
const discoveryPaths=[
 [[-385,-245],[-385,-277]],
 [[385,260],[385,276],[361,276],[361,249],[366,249],[366,240],[359,240]],
 [[345,-325],[345,-346]]
];
const originalRpg=rpgSave(),originalJournal=journalSave(),originalFlags=JSON.parse(JSON.stringify(G.flags)),originalCredits=G.credits;
const walkTo=(body,[x,z])=>{
 for(let n=0;n<3000;n++){
  const delta=V3(x-body.p.x,0,z-body.p.z),d=delta.length();if(d<.1)return;
  body.v.copy(delta.setLength(Math.min(2.5,d*60)));moveBody(body,1/60);
 }
 assert.fail('blocked discovery path to '+x+','+z);
};
for(const [i,d] of HABES_LANDMARKS.entries()){
 const [x,z]=d.point,h=handles.find(h=>h.label===d.label);assert.ok(h,d.label);
 assert.equal(solid(x,height(x,z)+1,z,.36,.8).length,0,d.label+' clear');
 const [start,...route]=discoveryPaths[i],body={p:V3(start[0],height(...start),start[1]),v:V3(),w:.32,h:1.75,ground:true};
 for(const target of route)walkTo(body,target);
 G.player.pos.copy(body.p);assert.ok(G.player.pos.distanceTo(h.pos)<.2);
 const xp=rpgSave().xp;G.zone='city';h.f();assert.equal(unlocked(d.id),false);
 G.zone=HZONE;G.player.alive=false;h.f();assert.equal(unlocked(d.id),false);
 G.player.alive=true;G.player.pos.x+=50;h.f();assert.equal(unlocked(d.id),false);
 G.player.pos.copy(body.p);h.f();assert.ok(unlocked(d.id));assert.equal(rpgSave().xp,xp+XP.discovery);
 const saved=JSON.parse(JSON.stringify({journal:journalSave(),rpg:rpgSave()}));
 journalLoad(saved.journal);rpgLoad(saved.rpg);h.f();assert.equal(rpgSave().xp,xp+XP.discovery);
 for(const choice of Object.keys(CHOICES)){
  G.flags.habes={step:7,evidence:15,choice};h.f();assert.ok(line.endsWith(d.after[choice]));
  assert.equal(rpgSave().xp,xp+XP.discovery);assert.equal(G.flags.habes.choice,choice);
 }
 G.flags=JSON.parse(JSON.stringify(originalFlags));
}
assert.equal(G.credits,originalCredits);assert.equal(journalSave().codex.filter(id=>HABES_LANDMARKS.some(d=>d.id===id)).length,3);
rpgLoad(originalRpg);journalLoad(originalJournal);G.flags=originalFlags;
console.log('Three accessible Habes cultural discoveries: physical approach, one-time XP, persisted journal, three outcome callbacks; no credits or campaign alterations.');
click('Talk to Regent Mirren Ashvale',0);click('The succession register',0);click('The public witness',0);
assert.equal(G.flags.habes.step,2);click('Talk to Regent Mirren Ashvale',0);
click('Aulren maintenance account',0);click('Tessivar passenger manifest',0);click('Talk to Regent Mirren Ashvale',0);click('Talk to Archivist Sena Rell',0);const before=G.credits;click('Talk to Regent Mirren Ashvale',0);
assert.equal(G.flags.habes.step,7);assert.equal(G.flags.habes.choice,'audit');assert.equal(value('habes-dara'),34);assert.equal(G.credits,before+1800);assert.equal(act(G.flags.habes,'close'),null);
click('Talk to Archivist Sena Rell',0);click('Read the Silverfall receipt',0);click('Talk to Archivist Sena Rell',0);assert.equal(G.flags.habes.review,3);
// The optional mediation follows all three physical interiors, leaves the
// Crown ending intact and supports a separate independent-player liaison path.
click('Public council clerk',0);
click('Read Aulren’s steward agreement',0);click('Read Tessivar’s passenger petition',0);click('Read the waterfall trust receipt',0);
assert.equal(G.flags.habes.civic.mediation.papers,7);click('Public council clerk',1);const mFunds=G.credits;click('Public council clerk',0);assert.equal(G.credits,mFunds+650);
assert.equal(G.flags.habes.civic.mediation.stage,4);assert.equal(G.flags.habes.civic.mediation.resolution,'pool');assert.equal(G.flags.habes.choice,'audit');
assert.equal(value('habes-vey'),25);assert.equal(value('habes-neris'),25);click('Talk to Dara Vos — Quiet Isle',1);assert.equal(G.flags.habes.civic.liaison,'independent');
// Optional reception uses existing envoys, both liaison paths and a durable account.
const beforeReception=JSON.parse(JSON.stringify(G.flags));
const scenes=[];G.api.cinematic={register:q=>{scenes.push(q);return true;},play:()=>true,seen:()=>false};G.api.playerPos=()=>G.player.pos;
for(const [liaison,decision,option] of [['guide','open',0],['independent','separate',1]]){
 G.flags=JSON.parse(JSON.stringify(beforeReception));G.flags.habes.civic.liaison=liaison;
 const balances=[G.credits,value('habes-dara'),value('habes-vey'),value('habes-neris')];
 click('Talk to Dara Vos — Quiet Isle',0);assert.equal(p.campaign.objective().title,'The Open Invitation');
 assert.equal(p.campaign.marker().label,'Hear Envoy Vey Arlan');
 click('Talk to Envoy Vey Arlan',0);assert.equal(p.campaign.marker().label,'Hear Envoy Neris Venn');
 click('Talk to Envoy Neris Venn',0);assert.equal(p.campaign.marker().label,'Return to Dara at Quiet Isle');
 click('Talk to Dara Vos — Quiet Isle');const choose=opts[option].f;
 G.player.pos.set(99999,0,99999);choose();assert.equal(G.flags.habes.civic.reception.choice,null);
 click('Talk to Dara Vos — Quiet Isle',option);choose();
 assert.equal(G.flags.habes.civic.reception.choice,decision);
 assert.equal(G.flags.habes.choice,'audit');assert.equal(G.flags.habes.civic.mediation.resolution,'pool');
 assert.equal(p.campaign.objective(),null);
 assert.deepEqual([G.credits,value('habes-dara'),value('habes-vey'),value('habes-neris')],[balances[0],balances[1]+(option?5:12),balances[2]+(option?10:5),balances[3]+(option?5:10)]);
 G.flags=JSON.parse(JSON.stringify(G.flags));click('Talk to Dara Vos — Quiet Isle');assert.match(line,option?/Separate audiences/:/public gallery/);
 const view=opts.find(o=>o.t.startsWith('View story scene:'));assert.ok(view);const sceneCount=scenes.length, sceneFlags=JSON.stringify(G.flags),sceneCredits=G.credits;
 G.player.pos.set(99999,0,99999);view.f();await Promise.resolve();assert.equal(scenes.length,sceneCount);
 click('Talk to Dara Vos — Quiet Isle');opts.find(o=>o.t.startsWith('View story scene:')).f();await Promise.resolve();assert.equal(scenes.length,sceneCount+1);assert.equal(scenes.at(-1).id,'habes.reception.'+decision);assert.equal(scenes.at(-1).beats.length,3);assert.equal(JSON.stringify(G.flags),sceneFlags);assert.equal(G.credits,sceneCredits);
 click('Talk to Envoy Vey Arlan');assert.match(line,option?/publish its register/:/unpatroned guests/);
 click('Talk to Envoy Neris Venn');assert.match(line,option?/passenger list/:/never seen the gallery/);
}
assert.equal(cleanCivic({reception:{accepted:true,heard:3,choice:'open'}}).reception.choice,null);
const courierFunds=G.credits;click('Charter courier office',0);click('Aulren service desk',0);click('Tessivar passenger docket',0);click('Charter courier office',0);
assert.equal(G.credits,courierFunds+160);assert.equal(G.flags.habes.civic.dispatch.day,dayKey());assert.equal(G.flags.habes.civic.dispatch.stage,4);
click('Charter courier office');assert.equal(G.credits,courierFunds+160);
assert.ok(merchant('habes-quiet-isle-salon'));
const table=newGarden();for(const i of [1,0,2,3,5,4,6,7,9,8,10,11,13,12,14,15])assert.ok(gardenMove(table,i));assert.ok(table.done&&table.score[0]>table.score[1]);const leisureFunds=G.credits;assert.ok(settleHabesGarden(table));assert.equal(settleHabesGarden(table),false);assert.equal(G.credits,leisureFunds+60);
for(const decision of Object.keys(SETTLEMENTS)){let c={};for(const [a,b] of [['accept'],['paper',0],['paper',1],['paper',2],['resolve',decision],['close'],['liaison','guide']]){c=civicAction(c,a,b,99);assert.ok(c,a);}
 assert.equal(c.mediation.stage,4);assert.equal(c.mediation.resolution,decision);assert.equal(c.liaison,'guide');
}
let day={};for(const a of ['dispatch-accept','dispatch-aulren','dispatch-tessivar','dispatch-return']){day=civicAction(day,a,null,99);assert.ok(day,a);}
assert.equal(civicAction(day,'dispatch-return',null,99),null);assert.equal(civicAction(day,'dispatch-accept',null,98),null);assert.equal(dispatchView(day.dispatch,100).stage,0);
assert.equal(civicAction(day,'dispatch-accept',null,100).dispatch.stage,1);
assert.equal(cleanCivic({mediation:{stage:4,papers:0,resolution:'pool'}}).mediation.stage,1);
click('Visit Glassmere garden residence');assert.match(opts[0].t,/1400/);
const money=G.credits;assert.ok(buyResidence('habes-glassmere-residence'));assert.equal(G.credits,money-1400);assert.ok(owned('habes-glassmere-residence'));assert.equal(buyResidence('habes-glassmere-residence'),false);
assert.ok(buyResidence('habes-silverfall-suite'));assert.ok(buyResidence('habes-tessivar-berth'));G.credits+=5000;assert.ok(buyResidence('zenith'));assert.ok(buyResidence('sump'));assert.ok(homes().own.includes('zenith')&&homes().own.includes('sump'));assert.equal(registerResidence({id:'zenith',name:'duplicate',zone:'space',price:1,blurb:'x'}),false);
G.credits+=7000;
click('Glassmere transport office',0);assert.ok(G.flags.habes.ground['glassmere-car']);assert.equal(G.vehicles.length,1);
assert.ok(merchant('habes-glassmere-stores'));assert.ok(saves>=10);
const copied=upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(G.flags)),last:'glassmere',lastZone:HZONE,owned:['kestrel']},VEH);assert.equal(cleanHabes(copied.flags.habes).choice,'audit');assert.equal(cleanHabes(copied.flags.habes).civic.mediation.resolution,'pool');assert.equal(cleanHabes(copied.flags.habes).civic.dispatch.stage,4);assert.equal(cleanHabes(copied.flags.habes).civic.reception.choice,'separate');
nudge('tamsin',12,'fixture-veyra-contact');const roster=knownContacts();
assert.ok(roster.some(c=>c.world==='Habes'&&c.name==='Dara Vos'&&c.value===value('habes-dara')));
assert.ok(roster.some(c=>c.world==='Veyra'&&c.name==='Tamsin'));
const savedRoster=knownContacts(upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(G.flags)),owned:['kestrel']},VEH).flags);
assert.deepEqual(savedRoster,roster);
p.unload();assert.equal(handles.length,0);assert.equal(zoneRoot(HZONE).children.length,0);p.load();assert.equal(handles.length,count+1);p.unload();
G.zone=HORBIT;assert.deepEqual(knownContacts(),roster);G.places=[];o.init();o.init();assert.equal(G.places.length,2);const station=G.places[0];assert.equal(savedPlace(G.places,station.id,HORBIT),station);assert.equal(groundAt(station.pads[0].x,station.y+1,station.pads[0].z),station.y);o.load();o.load();assert.equal(handles.length,5);
const desk=handles.find(h=>h.label==='Passenger witness desk'),clock=handles.find(h=>h.label==='Read passenger clock');assert.ok(desk&&clock);
G.docked=station.id;G.player.pos.copy(desk.pos);const funds=G.credits;desk.f();assert.equal(G.credits,funds);
G.mode='fly';G.veh={zone:HORBIT,D:{space:true},pos:clock.pos.clone(),vel:V3(60,0,0)};clock.f();assert.equal(G.flags.orbitalOps?.[HORBIT]?.['passenger-clock'],undefined);
G.veh.vel.set(0,0,0);clock.f();assert.equal(G.flags.orbitalOps[HORBIT]['passenger-clock'],4);G.mode='foot';G.player.pos.copy(desk.pos);desk.f();desk.f();assert.equal(G.credits,funds+350);
const manifest=handles.find(h=>h.label==='Read the Amber Sill passenger manifest'),transfer=handles.find(h=>h.label==='Marrowlight diplomatic register'),yacht=G.places[1];
for(const h of [manifest,transfer]){assert.equal(groundAt(h.pos.x,h.pos.y+2,h.pos.z),h.pos.y);assert.equal(solid(h.pos.x,h.pos.y+1,h.pos.z,.32,.8).length,0);}
const copyFunds=G.credits;G.player.pos.copy(transfer.pos);transfer.f();assert.equal(G.credits,copyFunds);
G.docked=yacht.id;G.player.pos.copy(manifest.pos);manifest.f();assert.equal(G.flags.orbitalOps[HORBIT]['amber-sill-manifest'],4);
G.docked=station.id;G.player.pos.copy(transfer.pos);transfer.f();transfer.f();assert.equal(G.credits,copyFunds+290);
o.unload();assert.equal(handles.length,0);
for(const choice of Object.keys(CHOICES)){let s={};for(const [action,arg] of [['accept'],['read',0],['read',1],['hearing'],['read',2],['read',3],['compact'],['choice',choice],['close']])s=act(s,action,arg);assert.equal(s.step,7);assert.equal(s.choice,choice);}
assert.equal(cleanHabes({step:7,evidence:0,choice:'audit'}).step,1);
// Strict decode real integrated catalog leases and verify late/fallback cleanup.
const lib=createAssetLibrary({root:new URL('../',import.meta.url),fetcher:async url=>{const b=await readFile(new URL(url));return new Response(b,{status:200});},budget:{bytes:8*1024*1024,triangles:150000}});
const root=new THREE.Group(),fallbacks=new Map(HABES_MODELS.map(m=>[m.id,new THREE.Group()]));let acquired=[],released=[];
const dressing=createHabesDressing(root,async id=>{const l=await lib.get(id);acquired.push(id);const release=l.release;return {...l,release(){release();released.push(id);}};},fallbacks);
for(const m of HABES_MODELS){dressing.update(V3(...m.at));for(let i=0;i<80&&!acquired.includes(m.id);i++)await new Promise(r=>setTimeout(r,10));assert.ok(acquired.includes(m.id),m.id);assert.equal(fallbacks.get(m.id).visible,false);}
dressing.dispose();await new Promise(r=>setTimeout(r,20));assert.equal(root.children.length,0);assert.equal(acquired.length,released.length);assert.ok([...fallbacks.values()].every(f=>f.visible));
const lateRoot=new THREE.Group(),late=createHabesDressing(lateRoot,id=>lib.get(id));late.update(V3(...HABES_MODELS[0].at));late.dispose();await new Promise(r=>setTimeout(r,20));assert.equal(lateRoot.children.length,0);
const shell=await import('../js/habes-scene.js');const geom=shell.buildHabesScene();let draws=0,tris=0;geom.group.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});assert.ok(draws<=25&&tris<=100000);console.log(JSON.stringify({habesShellDraws:draws,habesShellTriangles:tris,colliders:geom.boxes.length}));geom.dispose();
console.log('Habes: playable terrain/clearance, normal dialogue handles, all three campaign endings, commerce registration, residence, runabout, save, orbital docking and disposal pass');
