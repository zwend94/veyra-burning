// Exercise actual safehouse, shared inventory and Format 2 state without a GPU.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);
}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
const element=()=>({style:{},children:[],appendChild:noop,addEventListener:noop,setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop},getContext:()=>ctx});
globalThis.document={createElement:element,getElementById:element,body:element(),head:element(),addEventListener:noop};
globalThis.window=globalThis;globalThis.addEventListener=noop;globalThis.removeEventListener=noop;
globalThis.matchMedia=()=>({matches:false,addEventListener:noop});globalThis.innerWidth=1280;globalThis.innerHeight=720;
const {G}=await import('../js/core.js');
const S=await import('../js/safehouse.js'), R=await import('../js/rpg.js'), I=await import('../js/inventory.js'), {upgrade}=await import('../js/saves.js');
G.flags={};G.credits=9000;G.heat=0;
const s=R.rpgState();s.inventory=[];s.bag=[];
assert.equal(S.buyResidence('halden'),true);assert.equal(G.credits,7600);
assert.equal(S.buyResidence('halden'),false);assert.equal(G.credits,7600);
assert.equal(S.buyResidence('zenith'),true);assert.equal(G.credits,1400);
// Genuine registered properties share the same ledger; an unbought one never
// appears as owned, and displaying the portfolio cannot charge the player.
assert.ok(S.registerResidence({id:'test-regional-suite',zone:'habes',name:'Test Regional Suite',price:500,blurb:'Fixture registered through the normal property API'}));
assert.ok(S.registerResidence({id:'test-other-suite',zone:'chandra',name:'Test Other Suite',price:500,blurb:'Fixture for a property not purchased'}));
assert.equal(S.buyResidence('test-regional-suite'),true);assert.equal(G.credits,900);
const portfolioBefore=JSON.stringify({credits:G.credits,homes:S.homes()});
const portfolio=S.ownedResidenceDirectory();
assert.deepEqual(portfolio.map(q=>q.id).sort(),['halden','test-regional-suite','zenith']);
assert.equal(portfolio.find(q=>q.id==='halden').world,'Veyra');assert.equal(portfolio.find(q=>q.id==='test-regional-suite').world,'Habes');
assert.equal(portfolio.find(q=>q.id==='zenith').world,'Zenith Exchange · Veyra orbit');
assert.equal(JSON.stringify({credits:G.credits,homes:S.homes()}),portfolioBefore);

assert.equal(R.addItem('chit',7),7);assert.equal(R.addItem('lamp_key',1),1);
const coat=R.give('work_coat');assert.ok(coat);assert.equal(R.equip(coat.uid),'coat');
assert.equal(S.storeGear(coat.uid),false);
assert.equal(S.storeItem('lamp_key',1),0);
const before=JSON.stringify({bag:s.bag,homes:S.homes(),inventory:s.inventory});
for(const n of [0,-1,1.5,NaN,Infinity,'2',null,2**53]) {
  assert.equal(S.storeItem('chit',n),0);assert.equal(S.takeStored('chit',n),0);
}
assert.equal(JSON.stringify({bag:s.bag,homes:S.homes(),inventory:s.inventory}),before);
assert.equal(S.storeItem('chit',5),5);assert.equal(R.itemCount('chit'),2);
assert.equal(S.takeStored('chit',2),2);assert.equal(R.itemCount('chit'),4);
assert.equal(S.homes().bag.find(e=>e.id==='chit').n,3);
const MAX=0x7fffffff;
G.flags.homes={...S.homes(),bag:[{id:'chit',n:9998},{id:'chit',n:53},{id:'constructor',n:3},{id:'lamp_key',n:1}]};
let h=S.homes();assert.deepEqual(h.bag,[{id:'chit',n:10051}]);
const roundtrip=upgrade(JSON.parse(JSON.stringify({v:2,story:4,credits:G.credits,flags:G.flags})),{kestrel:1,heron:1});
G.flags=roundtrip.flags;h=S.homes();assert.equal(h.bag[0].n,10051,'legitimate total over prior 9999 survives actual Format-2 round trip');assert.ok(S.owned('halden')&&S.owned('zenith'));
assert.deepEqual(S.ownedResidenceDirectory(),portfolio,'property directory reads identical ownership after Format 2 restore');
const state=R.rpgState();
state.inventory=[];state.bag=[];R.addItem('chit',4);
G.flags.homes={...S.homes(),bag:[{id:'chit',n:MAX-2}]};h=S.homes();
assert.equal(S.storeItem('chit',4),2);assert.equal(R.itemCount('chit'),2);assert.equal(h.bag[0].n,MAX);
assert.equal(S.storeItem('chit',2),0);assert.equal(R.itemCount('chit'),2);
assert.equal(S.takeStored('chit',3),3);assert.equal(h.bag[0].n,MAX-3);assert.equal(R.itemCount('chit'),5);
const filler=Array.from({length:159},()=>R.rollItem('coat',1,0));
G.flags.homes={...h,gear:filler,bag:[{id:'chit',n:4}]};h=S.homes();
assert.equal(S.stashUsed(),160);R.addItem('medkit',1);
assert.equal(S.stashFits('medkit'),0);assert.equal(S.storeItem('medkit',1),0);assert.equal(R.itemCount('medkit'),1);
assert.ok(S.stashFits('chit')>0);assert.equal(S.storeItem('chit',1),1);assert.equal(S.stashUsed(),160);
state.inventory=[];state.bag=[];for(let i=0;i<I.CAP;i++) assert.ok(R.give('work_coat'));
const stored=JSON.stringify(h);
assert.equal(S.takeGear(0),false);assert.equal(S.takeStored('chit',2),0);assert.equal(JSON.stringify(h),stored,'full pack leaves stash untouched');
assert.equal(S.takeGear('0'),false);assert.equal(S.takeGear(-1),false);
state.inventory.pop();assert.equal(S.takeGear(0),true);assert.equal(S.stashUsed(),159);
console.log('PASS: property ownership and price, protected equipment/quest items, invalid transfer atomicity, Format 2 high count, total bounds, full stash and pack, legal partial transfers');

// The original surface leases remain owned by their local campaigns, not the
// newer shared registry. Purchase both through their actual native handles,
// then display them alongside shared homes from the persisted Format 2 slot.
{
  const {V3}=await import('../js/core.js'), {ui}=await import('../js/ui.js');
  const {surfaceFor,registerOrbit,orbitFor}=await import('../js/universe.js'), {createChandraCampaign}=await import('../js/chandra-campaign.js');
  const {journalSave,journalLoad}=await import('../js/journal.js'), {createSaves,stow,unstow}=await import('../js/saves.js');
  await import('../js/elyndra.js');await import('../js/chandra.js');
  if(!orbitFor('space'))registerOrbit({zone:'space'});
  const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};let slots=createSaves({ls,ships:{kestrel:1}}),dialog,saves=0;
  const handles=new Set(),pos=V3();
  G.flags={elyndra:{residence:1},chandra:{residence:'true'}};G.credits=5000;R.rpgLoad();journalLoad();
  assert.deepEqual(S.ownedResidenceDirectory(),[],'truthy malformed flags do not imply ownership');
  G.flags={};Object.assign(G,{mode:'foot',player:{alive:true,pos},handles,ents:[],vehicles:[]});
  assert.ok(S.buyResidence('halden'));const shared=JSON.stringify(S.homes().own);
  ui.choose=x=>dialog=x;ui.toast=ui.banner=()=>{};
  G.api={interact(d){const h={...d,remove(){handles.delete(h);}};handles.add(h);return h;},playerPos:()=>pos,
    save(){saves++;assert.ok(slots.write(1,stow({v:2,story:1,flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:journalSave()}})));},
    removeEnts:noop,dockedAt:()=>null,shop:noop,heal:noop,radio:noop};
  const buy=(label,option)=>{const h=[...handles].find(q=>q.label===label);assert.ok(h,label);pos.copy(h.pos);h.f();const o=dialog.opts.find(q=>q.t===option);assert.ok(o?.f,option);o.f();};
  assert.deepEqual(S.ownedResidenceDirectory().map(q=>q.id),['halden']);
  G.zone='elyndra';const ely=surfaceFor(G.zone);G.places=ely.regions();ely.load();
  buy('Crownwater residence','Lease this residence — 900 cr');assert.ok(G.flags.elyndra.residence);assert.equal(G.credits,2700);ely.unload();
  assert.deepEqual(S.ownedResidenceDirectory().map(q=>q.id).sort(),['crownwater-residence','halden']);
  G.zone='chandra';G.places=surfaceFor(G.zone).regions();const chandra=createChandraCampaign();
  buy('Visit Votive residence','Buy apartment (900)');assert.ok(G.flags.chandra.residence);assert.equal(G.credits,1800);chandra.dispose();
  slots=createSaves({ls,ships:{kestrel:1}});const saved=unstow(slots.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');
  G.flags=saved.flags;G.credits=saved.credits;R.rpgLoad(saved.rpgx.rpg);journalLoad(saved.rpgx.journal);assert.equal(G.credits,1800);
  assert.ok(G.flags.elyndra.residence&&G.flags.chandra.residence);const before=JSON.stringify(G.flags),writes=saves;
  const owned=S.ownedResidenceDirectory();assert.deepEqual(owned.map(q=>q.id),['votive-apartment','crownwater-residence','halden']);
  assert.deepEqual(owned[0],{id:'votive-apartment',name:'Votive apartment',zone:'chandra',world:'Chandra',place:'Votive Capital',price:900});
  assert.deepEqual(owned[1],{id:'crownwater-residence',name:'Crownwater residence',zone:'elyndra',world:'Elyndra',place:'Crownwater',price:900});
  assert.deepEqual(S.ownedResidenceDirectory(),owned);assert.equal(JSON.stringify(G.flags),before);assert.equal(saves,writes);
  assert.equal(JSON.stringify(S.homes().own),shared);assert.equal(S.buyResidence('votive-apartment'),false);assert.equal(S.buyResidence('crownwater-residence'),false);assert.equal(G.credits,1800);
  assert.equal(saves,writes);assert.equal(owned.length,new Set(owned.map(q=>q.id)).size);
  console.log('PASS: native Crownwater and Votive purchases survive Format 2 and appear in the read-only portfolio without duplicate ownership, charges or new purchase paths');
}
