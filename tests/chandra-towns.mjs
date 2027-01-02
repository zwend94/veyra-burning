import fs from 'node:fs';
// Chandra's working towns: catalogue records, day rules, every door and walk
// against the built collision, and each service played through its real handle.
// node tests/chandra-towns.mjs
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(_t,k)=>k===Symbol.toPrimitive?()=>'' : any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{fetch:async url=>new Response(await readFile(url)),document:any(),addEventListener:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,V3,THREE}=await import('../js/core.js');
const D=await import('../js/chandra-towns-data.js');
const {height,SITES,ZONE,VENUES}=await import('../js/chandra-data.js');
const {SPOTS,spotXZ}=await import('../js/chandra-seven-data.js');
const {WILD_SITES}=await import('../js/chandra-wilds-data.js');
const {NORTHERN_SITES}=await import('../js/chandra-northern-data.js');
await import('../js/chandra.js');
const {merchant}=await import('../js/merchants.js');
const {CODEX,unlocked}=await import('../js/journal.js');
const {ownedResidenceDirectory,residenceIds}=await import('../js/safehouse.js');
const {buildChandraScene}=await import('../js/chandra-scene.js');
const {createSevenScene}=await import('../js/chandra-seven-scene.js');
const {createTownsScene,NOTICES}=await import('../js/chandra-towns-scene.js');
const {createChandraTowns,LAMP_BOX}=await import('../js/chandra-towns.js');
const {ui}=await import('../js/ui.js');
const {createSaves}=await import('../js/saves.js');
const {rpgLoad,rpgSave,addItem,itemCount}=await import('../js/rpg.js');
const {listing}=await import('../js/commerce.js');

// ---------------------------------------------------------------- records at boot
for(const id of Object.values(D.SHOP)){const m=merchant(id);assert.ok(m&&m.zone===ZONE&&m.stock.length>=4,id);}
assert.ok(residenceIds().includes(D.GARRET));
for(const m of D.MARKS)assert.ok(CODEX['chandra-mark-'+m.id],m.id);
console.log('ok    five shops, the study rooms and nine marks are registered before the surface mounts');

// ---------------------------------------------------------------- rules
for(const junk of [null,7,[],{post:{parcels:['press','press','table'],done:9},harvest:{active:'yes',picked:999},marks:-1,docket:'x'}]){
  const s=D.cleanTowns(junk);assert.equal(s.post.parcels,null);assert.equal(s.harvest.picked,0);assert.equal(s.marks,0);assert.equal(s.docket,0);assert.deepEqual(D.cleanTowns(s),s,'cleaning is stable');
}
for(let day=0;day<40;day++)for(let run=0;run<4;run++){const p=D.parcelsFor(day,run);assert.equal(new Set(p).size,3);assert.ok(p.every(D.drop));}
let s=D.postAccept({},100);assert.ok(s&&!D.postAccept(s,100),'one round at a time');
assert.equal(D.postDeliver(s,'nowhere',100),null);
let pay=0;for(const id of s.post.parcels){const r=D.postDeliver(s,id,100);assert.equal(D.postDeliver(r.next,id,100),null,'a parcel is delivered once');pay+=r.pay;s=r.next;}
assert.equal(pay,D.PARCEL_PAY*3+D.ROUND_BONUS);assert.equal(s.post.parcels,null);
const again=D.postAccept(s,100),first=D.postDeliver(again,again.post.parcels[0],100);assert.ok(first.pay<D.PARCEL_PAY/2,'later rounds the same day pay little');
assert.equal(D.postDeliver(D.postAccept(s,101),D.postAccept(s,101).post.parcels[0],101).pay,D.PARCEL_PAY,'a new day pays in full');
// An unstarted round may be returned, but cancelling after a paid delivery
// must not repeatedly restore the first-round rate or lose its saved history.
for(const count of [1,2]){let round=D.postAccept({},4);const ids=[...round.post.parcels];for(const id of ids.slice(0,count)){const r=D.postDeliver(round,id,4);assert.equal(r.pay,D.PARCEL_PAY);round=r.next;}
 const abandoned=D.postAbandon(round);assert.equal(abandoned.post.runs,1);assert.equal(abandoned.post.parcels,null);
 const reopened=D.postAccept(D.cleanTowns(JSON.parse(JSON.stringify(abandoned))),4);assert.equal(D.postDeliver(reopened,reopened.post.parcels[0],4).pay,Math.round(D.PARCEL_PAY*.3),'partial cancellation retains reduced daily pay');
 const tomorrow=D.postAccept(abandoned,5);assert.equal(D.postDeliver(tomorrow,tomorrow.post.parcels[0],5).pay,D.PARCEL_PAY,'next day restores full pay');}
const unpaid=D.postAbandon(D.postAccept({},4));assert.equal(unpaid.post.runs,0,'no paid work, no rate consumed');
const newDay=D.postDeliver(D.postAccept({},4),D.postAccept({},4).post.parcels[0],5).next;assert.equal(D.postAbandon(newDay).post.day,5);assert.equal(D.postAbandon(newDay).post.runs,1,'paid after midnight consumes the new day rate');
const fullDamaged=D.cleanTowns({post:{day:4,runs:0,parcels:['press','boathouse','sevenbridge'],done:7}});assert.equal(fullDamaged.post.parcels,null);assert.equal(fullDamaged.post.runs,1,'damaged completed round cannot restore first-round pay');

assert.equal(D.harvestPick({},0),null);let h=D.harvestAccept({},5);assert.equal(D.harvestHandIn(h,5),null);
for(let i=0;i<D.BEDS.length;i++){h=D.harvestPick(h,i);assert.equal(D.harvestPick(h,i),null);}
const hand=D.harvestHandIn(h,5);assert.equal(hand.pay,D.HARVEST_PAY);assert.equal(D.harvestAccept(hand.next,5),null,'once a day');assert.ok(D.harvestAccept(hand.next,6));
let l=D.lampsAccept({},5),paid=0;for(let i=0;i<D.LAMPS.length;i++){const r=D.lampTrim(l,i,5);paid+=r.pay;l=r.next;}assert.equal(D.LAMPS.length,7);assert.equal(paid,D.LAMP_PAY);assert.equal(D.lampsAccept(l,5),null);
let m={},bonus=0;for(let i=0;i<D.MARKS.length;i++){const r=D.readMark(m,i);bonus+=r.pay;m=r.next;assert.equal(D.readMark(m,i),null);}assert.equal(bonus,D.MARK_REWARD);
assert.ok(D.daily({},'supper',3)&&!D.daily(D.daily({},'supper',3),'supper',3)&&!D.daily({},'credits',3));
assert.deepEqual([0,.25,.5,.75].map(D.hourOf),[12,18,0,6]);assert.deepEqual([7,12,15,20,23,3].map(D.phaseAt),['morning','midday','afternoon','evening','night','night']);
console.log('ok    parcel, harvest, lamp, mark and once-a-day rules pay once and survive junk');

// ---------------------------------------------------------------- built ground
const base=buildChandraScene(),root=new THREE.Group(),towns=createTownsScene(root);
assert.deepEqual(towns.mounted,[]);
const geometries=o=>{let n=0,t=0;o.traverse(q=>{if(q.isMesh){n++;t+=(q.geometry.index?.count??q.geometry.attributes.position.count)/3;}});return [n,Math.round(t)];};
const sizes={};
for(const [town,q] of Object.entries(D.TOWNS)){towns.update(...q.centre);assert.ok(towns.has(town),town);
  const g=root.children.find(c=>c.name==='Chandra town '+town);sizes[town]=geometries(g);}
for(const [town,[draws,tris]] of Object.entries(sizes))assert.ok(draws<=4&&tris<40000,town+' '+draws+' draws '+tris+' triangles');
const seven=createSevenScene(new THREE.Group());seven.complete();
// Everything at once, so a walk is judged against every neighbour.
const solid=[...base.boxes,...seven.boxes()];
for(const [town,q] of Object.entries(D.TOWNS)){towns.update(...q.centre);solid.push(...towns.boxes());}
for(const at of [...D.MARKS.map(q=>q.at),D.drop('sevenbridge').at,D.drop('watershed').at]){towns.update(...at);solid.push(...towns.boxes());}
const hit=(x,z,r=.4)=>{const y=height(x,z);return solid.find(b=>x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r&&y+1.7>b.y0&&y+.35<b.y1);};
const clear=(a,b,what,r=.4)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.3));for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n,w=hit(x,z,r);assert.ok(!w,`${what} blocked at ${x.toFixed(1)},${z.toFixed(1)} by ${w&&[w.x0,w.x1,w.z0,w.z1].map(v=>v.toFixed(1))}`);}};
for(const b of D.BUILDINGS){
  assert.ok(D.local(b,0,0).every(Number.isFinite));
  clear(D.doorstep(b.id),D.inside(b.id),b.id+' doorway and middle',.6);clear(D.inside(b.id),D.counterFront(b.id),b.id+' to counter',.45);
  if(D.KEEPERS[b.id])assert.ok(!hit(...D.keeperSpot(b.id),.3),b.id+' keeper stands clear');
}
for(const [town,g] of Object.entries(D.WALKS)){
  for(const [a,b] of g.edges)clear(g.nodes[a],g.nodes[b],`${town} walk ${a}-${b}`);
  for(const q of D.RESIDENTS.filter(q=>q.town===town))for(const [,phase] of D.PHASES){assert.ok(g.nodes[q[phase].node],q.id+' '+phase);for(const [,other] of D.PHASES)assert.ok(D.route(town,q[phase].node,q[other].node),q.id+' can walk '+phase+' to '+other);}
}
// Every outdoor piece stands on open ground, with room to stand beside it.
const fixed=[...base.boxes,...seven.boxes()];
const open_=(at,what)=>{const y=height(...at),w=fixed.find(b=>at[0]>b.x0-1.6&&at[0]<b.x1+1.6&&at[1]>b.z0-1.6&&at[1]<b.z1+1.6&&y+4>b.y0&&y+.2<b.y1);assert.ok(!w,`${what} at ${at.map(v=>v.toFixed(0))} crowds ${w&&[w.x0,w.x1,w.y0,w.y1,w.z0,w.z1].map(v=>v.toFixed(1))}`);};
for(const q of D.MARKS)open_(q.at,'mark '+q.id);
for(const id of ['sevenbridge','watershed'])open_(D.drop(id).at,'box '+id);
open_(LAMP_BOX,'lamp log');for(const q of D.BEDS)open_(q,'bed');for(const q of Object.values(NOTICES))open_(q,'notice');
// The older civic contacts and field sites keep a clear approach.
for(const [k,at] of Object.entries(SITES))assert.ok(!hit(...at),'civic site '+k);
for(const [k,at] of Object.entries(WILD_SITES))assert.ok(!hit(...at),'western site '+k);
for(const [,x,z,,d] of VENUES)clear([x,z+d/2+2],[x,z+d/2-5],'hall frontage '+x+','+z,.6);
console.log('ok    doors, counters, walks and older contacts are clear of collision',JSON.stringify(sizes));

// ---------------------------------------------------------------- played through its handles
let pos=V3(),shopped=null,saves=0,handles=[],menu=null,healed=0;const store=new Map(),ls={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
G.flags={};G.credits=1000;G.zone=ZONE;G.mode='foot';G.quality=2;G.player={alive:true,pos};rpgLoad();
G.places.push({zone:ZONE,id:'chandra-orchard',name:'Orchard Rise'});
ui.choose=q=>{menu=q;};ui.toast=noop;ui.banner=noop;
G.api={save(){saves++;},shop(id){shopped=id;},heal(){healed++;},playerPos:()=>pos.clone(),interact(o){const q={...o,pos:V3().copy(o.pos),remove(){handles.splice(handles.indexOf(q),1);}};handles.push(q);return q;}};
const live=createChandraTowns(new THREE.Group());
const go=at=>{pos.set(at[0],height(...at),at[1]);G.player.pos.copy(pos);live.update(.3);};
const use=(at,label)=>{go(at);const q=handles.filter(q=>q.zone===ZONE&&q.pos.distanceTo(pos)<q.r).sort((a,b)=>a.pos.distanceTo(pos)-b.pos.distanceTo(pos))[0];assert.ok(q,'a handle at '+at+' for '+label);assert.match(q.label,label);menu=null;q.f();return menu;};
const pick=text=>{const o=menu.opts.find(o=>text.test(o.t));assert.ok(o,'option '+text+' in '+menu.opts.map(o=>o.t));assert.ok(!o.off,'enabled '+o.t);menu=null;o.f?.();return menu;};
const towns_=()=>D.cleanTowns(G.flags.chandraTowns);
// Every fixed handle has its own floor: nothing older answers from the same spot.
const older=[...Object.values(SITES),...Object.keys(SPOTS).map(spotXZ),...Object.values(WILD_SITES)];
for(const q of handles)for(const at of older)assert.ok(Math.hypot(q.pos.x-at[0],q.pos.z-at[1])>2.4,`${q.label} at ${q.pos.x.toFixed(0)},${q.pos.z.toFixed(0)} crowds an older handle`);
for(const id of Object.keys(D.SHOP)){use(D.counterFront(id),/Talk to/);pick(/^Browse/);assert.equal(shopped,D.SHOP[id]);assert.ok(listing(D.SHOP[id]).length>=4,id+" "+JSON.stringify(listing(D.SHOP[id]).map(r=>r.id)));}
use(D.counterFront('dispensary'),/Odile/);pick(/public dressing/);assert.equal(healed,1);use(D.counterFront('dispensary'),/Odile/);assert.ok(menu.opts.find(o=>/dressing/.test(o.t)).off);
let before=G.credits;use(D.counterFront('post'),/Ilan/);pick(/parcel round/);assert.ok(towns_().post.parcels);assert.equal(live.objective().title,'Votive Post');
// Concurrent objectives: an errand takes the shared tracker only beside a stop.
go([0,-300]);assert.equal(live.objective(true),null,'a far errand leaves the tracker to the civic campaign');assert.equal(live.marker(true),null);assert.equal(live.objective().title,'Votive Post','and is still there when the campaign has nothing to say');
for(const id of towns_().post.parcels){const d=D.drop(id);go(d.at);assert.equal(live.objective(true).title,'Votive Post');assert.ok(live.marker(true).text!==null&&live.marker(true).pos.distanceTo(V3(d.at[0],height(...d.at),d.at[1]))<.1,'the nearest stop is marked: '+id);}
{const rt=fs.readFileSync(new URL('../js/chandra-runtime.js',import.meta.url),'utf8');for(const [name,first] of [['objective','towns.objective(true)||campaign.objective()'],['marker','towns.marker(true)||campaign.marker()']])assert.ok(rt.includes(first),name+' order in the mounted runtime');}
// The marker is exactly on the next undelivered stop, never on a finished one.
const at3=([x,z])=>V3(x,height(x,z),z),round=[...towns_().post.parcels];
for(const [i,id] of round.entries()){go(D.drop(id).at);assert.ok(live.marker().pos.distanceTo(at3(D.drop(id).at))<.01,'next parcel marked: '+id);use(D.drop(id).at,/Deliver/);
  const rest=round.slice(i+1);if(rest.length){go([0,-300]);const m=live.marker().pos;assert.ok(rest.some(r=>m.distanceTo(at3(D.drop(r).at))<.01),'then an undelivered one');assert.ok(!round.slice(0,i+1).some(r=>m.distanceTo(at3(D.drop(r).at))<.01));}}
assert.equal(G.credits-before,D.PARCEL_PAY*3+D.ROUND_BONUS);assert.equal(towns_().post.parcels,null);assert.equal(live.objective(),null);
// Actual counter and delivery handles: partial paid work cannot be discarded
// to collect the full first-round rate again, and abandoning saves the ledger.
{const kept=structuredClone(G.flags.chandraTowns),cash=G.credits;G.flags.chandraTowns={...towns_(),post:D.cleanTowns({}).post};
 use(D.counterFront('post'),/Ilan/);pick(/parcel round/);use(D.drop(towns_().post.parcels[0]).at,/Deliver/);assert.equal(G.credits-cash,D.PARCEL_PAY);
 const priorSaves=saves;use(D.counterFront('post'),/Ilan/);pick(/Set the round aside/);assert.equal(towns_().post.runs,1);assert.ok(saves>priorSaves);
 use(D.counterFront('post'),/Ilan/);pick(/parcel round/);use(D.drop(towns_().post.parcels[0]).at,/Deliver/);assert.equal(G.credits-cash,D.PARCEL_PAY+Math.round(D.PARCEL_PAY*.3));
 G.flags.chandraTowns=kept;G.credits=cash;}

before=G.credits;use(D.counterFront('press'),/Hollis/);pick(/pick the raised beds/);
go([0,-300]);assert.equal(live.objective(true),null,'the harvest leaves a far tracker alone');assert.equal(live.objective().title,'Orchard harvest');
for(const [x,z] of D.BEDS){assert.ok(!hit(x-2.2,z,.3),'bed approach');use([x-2.2,z],/Pick/);}
use(D.counterFront('press'),/Hollis/);pick(/Hand in/);assert.equal(G.credits-before,D.HARVEST_PAY);assert.equal(itemCount('sunfruit'),2);
// Several errands at once: whichever stop is underfoot takes the tracker.
{const kept=structuredClone(G.flags.chandraTowns),bed=D.BEDS[0];
  G.flags.chandraTowns={...towns_(),post:{day:1,runs:0,parcels:['press','boathouse','sevenbridge'],done:1},harvest:{day:0,active:true,picked:0},lamps:{day:0,active:true,lit:0}};
  go(bed);assert.equal(live.objective(true).title,'Orchard harvest','a delivered round does not hide the bed underfoot');assert.ok(live.marker(true).pos.distanceTo(V3(bed[0],height(...bed),bed[1]))<.01);
  go(D.LAMPS[3].at);assert.equal(live.objective(true).title,'The lamp round');go(D.drop('boathouse').at);assert.equal(live.objective(true).title,'Votive Post');
  go([0,-300]);assert.equal(live.objective(true),null);assert.ok(live.objective());
  // A damaged record that claims a finished round or lamp walk is still open.
  G.flags.chandraTowns={post:{day:1,runs:0,parcels:['press','boathouse','sevenbridge'],done:7},lamps:{day:0,active:true,lit:D.ALL_LAMPS}};
  assert.equal(D.cleanTowns(G.flags.chandraTowns).post.parcels,null);assert.equal(D.cleanTowns(G.flags.chandraTowns).lamps.active,false);
  assert.equal(live.objective(),null);assert.equal(live.marker(),null);live.update(.3);assert.ok(D.postAccept(G.flags.chandraTowns,2),'and a new round can be taken');
  G.flags.chandraTowns=kept;}
{
 const lampJournal=await import('../js/journal.js'),lampSaves=await import('../js/saves.js'),items=await import('../js/inventory.js');
 const lampDiskStore=new Map(),lampDisk=lampSaves.createSaves({ls:{getItem:k=>lampDiskStore.get(k)??null,setItem:(k,v)=>lampDiskStore.set(k,v)},ships:{kestrel:1}});
 const saveOriginal=G.api.save,read=()=>lampSaves.unstow(lampDisk.read(1),items.CAP,e=>items.def(e?.id)?.kind!=='quest');
 G.api.save=()=>{saveOriginal();assert.ok(lampDisk.write(1,lampSaves.stow({v:2,story:1,ship:'kestrel',owned:['kestrel'],flags:G.flags,credits:G.credits,rpgx:{rpg:rpgSave(),journal:lampJournal.journalSave()}})));};
 try{
  before=G.credits;const startXP=rpgSave().xp,initial=JSON.stringify(towns_()),priorSaves=saves;
  use(LAMP_BOX,/lamp warden/);assert.ok(D.LAMPS.every(b=>menu.text.includes(b.name)));
  pick(/Read the keeper’s note/);assert.match(menu.text,/after the last tram/);assert.ok(menu.text.includes(D.LAMP_PAY+' credits'));pick(/Return to the lamp log/);
  assert.equal(JSON.stringify(towns_()),initial);assert.equal(G.credits,before);assert.equal(saves,priorSaves);
  pick(/Sign on/);go([0,-300]);assert.equal(live.objective(true),null,'the lamp round leaves a far tracker alone');assert.equal(live.objective().title,'The lamp round');
  // Start at a different bridge: the existing bitset, not a prescribed
  // order, controls the log and the save.
  const order=[3,0,6,2,1,4,5],first=D.LAMPS[order[0]];
  go(first.at);assert.match(live.objective(true).text,new RegExp(first.name));
  use(first.at,/Trim/);use(LAMP_BOX,/lamp warden/);
  assert.match(menu.text,/1 of 7 bridge standards/);
  assert.ok(menu.text.split('Still to visit: ')[0].includes(first.name));const outstanding=menu.text.split('Still to visit: ')[1];
  assert.ok(!outstanding.includes(first.name));for(const i of order.slice(1))assert.ok(outstanding.includes(D.LAMPS[i].name));
  assert.equal(G.credits,before);const active=read();assert.equal(active.flags.chandraTowns.lamps.lit,1<<order[0]);
  // Restore the Format-2 subrecord into the same mounted native fixture.
  G.flags.chandraTowns=active.flags.chandraTowns;
  use(LAMP_BOX,/lamp warden/);assert.match(menu.text,/1 of 7 bridge standards/);assert.ok(menu.text.includes(first.name));
  for(const i of order.slice(1))use(D.LAMPS[i].at,/Trim/);
  assert.equal(G.credits-before,D.LAMP_PAY);assert.equal(rpgSave().xp-startXP,70);
  // Read the exact last write, without triggering any new save/checkpoint.
  const finished=read(),entry=finished.rpgx.journal.log.find(e=>e.text.includes('public crossing maintenance log'));
  assert.ok(entry&&D.LAMPS.every(b=>entry.text.includes(b.name)),'earned lamp journal exists in immediate saved slot');
  assert.equal(finished.credits,before+D.LAMP_PAY);assert.equal(finished.flags.chandraTowns.lamps.active,false);
  G.flags.chandraTowns=finished.flags.chandraTowns;
  use(LAMP_BOX,/lamp warden/);assert.match(menu.text,/payment has already been issued/);assert.ok(!menu.opts.some(o=>/Sign on/.test(o.t)));
  pick(/Read the keeper’s note/);pick(/Return to the lamp log/);assert.equal(G.credits,before+D.LAMP_PAY);assert.equal(rpgSave().xp-startXP,70);
  assert.equal(live.objective(),null);
  console.log('Sevenbridge lamp narrative: read-only note, actual named bitset, saved partial resumption, exact immediate journal and one existing payment');
 }finally{G.api.save=saveOriginal;}
}
before=G.credits;use([60.2,-28.2],/docket/);const {docketFor}=D,{dayKey}=await import('../js/contracts.js');for(const [,key] of docketFor(dayKey()))pick(new RegExp('^'+D.REGISTERS[key].split(':')[0]));
assert.equal(G.credits-before,D.DOCKET_PAY*3);assert.ok(use([60.2,-28.2],/docket/).text.includes('filed'));
use([-60.2,32.6],/seminar/);const [,answers,correct]=D.seminarFor(dayKey());pick(new RegExp(answers[correct].slice(0,12)));assert.equal(towns_().seminar,dayKey());
const board=use([-60.2,-31.2],/price board/).text[0];assert.match(board,/: \d+ cr at /);console.log(board.split('\n').slice(2).join(' | '));
assert.ok(addItem('steam_bun',2));use(D.counterFront('table'),/Sefa/);pick(/Share a steam bun/);assert.equal(itemCount('steam_bun'),1);use(D.counterFront('table'),/Sefa/);assert.ok(menu.opts.find(o=>/Share/.test(o.t)).off);
before=G.credits;D.MARKS.forEach((q,i)=>{assert.ok(!hit(q.at[0],q.at[1]+1.2,.3),'mark approach '+q.id);use([q.at[0],q.at[1]+1.2],/brass mark/);assert.ok(unlocked('chandra-mark-'+q.id));});
assert.equal(G.credits-before,D.MARK_REWARD);use([D.MARKS[0].at[0],D.MARKS[0].at[1]+1.2],/brass mark/);assert.equal(G.credits-before,D.MARK_REWARD,'no second reward');
const noticeState = () => structuredClone({ flags: G.flags, credits: G.credits, saves });
const beforeNotices = noticeState();
for (const [town, stops] of Object.entries({ votive: ['table', 'post'], orchard: ['press', 'seeds', 'students'] })) {
  const [x, z] = NOTICES[town], from = [x, z + 1.3];
  assert.match(use(from, /notice board/).text, town === 'votive' ? /COMMON TABLE/ : /SEED LIBRARY/);
  const stale = menu.opts[0].f;
  use(from, /notice board/);
  const previous = G.waypoint;
  stale();
  assert.equal(G.waypoint, previous, 'reopening invalidates the old notice');
  const distant = menu.opts[0].f;
  go([x + 10, z]);
  distant();
  assert.equal(G.waypoint, previous, 'walking away invalidates directions');
  for (const [i, id] of stops.entries()) {
    use(from, /notice board/).opts[i].f();
    const destination = at3(id === 'students' ? D.doorstep(id) : D.counterFront(id));
    assert.deepEqual(G.waypoint, { zone: ZONE, pos: destination, label: D.building(id).name, precision: 3 });
    assert.ok(handles.some(q => q.zone === ZONE && q.pos.distanceTo(destination) < .01));
  }
}
assert.deepEqual(noticeState(), beforeNotices, 'directions neither start the advertised activity nor save');
G.credits=5000;use(D.doorstep('students'),/study rooms/);const timer=globalThis.setTimeout;globalThis.setTimeout=noop;pick(/Buy it/);globalThis.setTimeout=timer;assert.equal(G.credits,3400,'charged once');assert.ok(ownedResidenceDirectory().some(r=>r.id===D.GARRET));
console.log('ok    five shops, clinic, parcels, harvest, lamps, docket, seminar, prices, supper, marks, notices and the study rooms play through');

// ---------------------------------------------------------------- townspeople
const at=(t)=>{live.light({t});for(let i=0;i<1200;i++)live.update(.25);};
go([36,40]);live.light({t:.875});const aveline=live.cast.find(r=>r.q.id==='aveline');
for(const t of [.875,0,.125,.3,.5]){at(t);for(const row of live.cast)if(!row.q.keeper){const want=D.WALKS[row.q.town].nodes[row.q[D.phaseAt(D.hourOf(t))].node];
  assert.ok(Math.hypot(row.g.position.x-want[0],row.g.position.z-want[1])<.6,`${row.q.id} reached the ${D.phaseAt(D.hourOf(t))} errand`);assert.ok(row.handle.pos.distanceTo(row.g.position)<1e-6);}}
assert.ok(live.cast.filter(r=>r.g.visible).length<=6);G.quality=0;live.update(.3);assert.ok(live.cast.filter(r=>r.g.visible).length<=3,'Low draws fewer rigs');G.quality=2;
console.log('ok    townspeople walk each hour\u2019s errand on their own graph; Low shows at most three rigs');

// ---------------------------------------------------------------- saves and release
const {VEH}=await import('../js/ships.js'),{stow,unstow}=await import('../js/saves.js'),{journalSave}=await import('../js/journal.js'),{def}=await import('../js/inventory.js'),{CAP}=await import('../js/rpg.js');
const disk=createSaves({ls,ships:VEH});assert.ok(disk.write(1,stow({v:2,story:1,flags:G.flags,credits:G.credits,owned:['kestrel'],rpgx:{rpg:rpgSave(),journal:journalSave()}})));
const back=unstow(createSaves({ls,ships:VEH}).read(1),CAP,e=>def(e?.id)?.kind!=='quest');assert.deepEqual(back.flags.chandraTowns,towns_(),'towns survive a save and Continue');
const stale=handles.find(q=>/Ilan/.test(q.label)),held=G.flags;G.flags={};menu=null;go(D.counterFront('post'));stale.f();assert.equal(menu,null,'a handle from another save answers nothing');G.flags=held;
live.dispose();assert.equal(handles.length,0);towns.dispose();seven.dispose();base.dispose();assert.equal(root.children.length,0);
towns.update(0,0);towns.update(5000,5000);assert.deepEqual(towns.mounted,[],'released beyond range');towns.dispose();
console.log('PASS  Chandra towns');
