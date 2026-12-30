// Five kinds of repeatable work and what each leaves behind. node tests/local-work.mjs
import assert from 'node:assert/strict';
import { imp, doc } from './node-dom.mjs';
const { G } = await imp('core.js'), R = await imp('rpg.js'), Rel = await imp('relations.js'), C = await imp('commerce.js'), M = await imp('merchants.js');
for (const f of ['concord-rows', 'drain-road', 'kharuun', 'elyndra', 'chandra', 'habes']) await imp(`${f}.js`);
const W = await imp('local-work.js'), B = await imp('bonds.js'); B.keepBack();
const {regionalWorkLine: ambient,regionalWorkGreeting,localCrowdProfile}=await imp('planetary-crowd.js');
const fresh = () => { G.flags = { econ: { clock: 9000 }, rel: {} }; G.credits = 1000; G.zone = 'city'; G.rpg = null; R.rpgState().bag.length = 0; };
G.api = { repair() {}, lowerHeat: () => true };
const D = 20800, hook = id => C.priceHooks.reduce((f, h) => f * (h(M.merchant(id)) || 1), 1);

// ---- every counter and contact named is real
for (const k in W.TOWNS) { for (const id of W.TOWNS[k][1]) assert.ok(M.merchant(id), id); assert.ok(Rel.PEOPLE.includes(W.TOWNS[k][2]), W.TOWNS[k][2]); }
for (const h in W.HOUSES) assert.ok(M.merchant(W.HOUSES[h][1]));
for (const id of ['tamsin', 'hadda', 'elyndra-sere', 'elyndra-tessa', 'chandra-mara', 'chandra-essa', 'habes-dara', 'habes-mirren']) assert.ok(Rel.PEOPLE.includes(id), id);

// ---- Veyra: the round
fresh(); let r = W.newRound('rows-tally'); assert.ok(!W.drop(r, 'rows-paper', D).ok, 'doors go in order');
const run = secs => { const q = W.newRound(); W.tickRound(q, secs); let o; for (const s of W.STOPS) o = W.drop(q, s, D); assert.ok(!W.drop(q, 'rows-tally', D).ok); return o; };
assert.equal(W.newRound('rows-paper').left[0], 'rows-paper');
let o = run(70); assert.equal(o.tier, 'Gold'); assert.equal(o.paid, 160); assert.ok(o.best && o.full); assert.equal(W.goodwill('rows-lamp'), 2); assert.match(ambient('city','rows-lamp',G.flags),/Concord round/); assert.equal(ambient('city','halden',G.flags),null);
o = run(100); assert.equal(o.tier, 'Silver'); assert.ok(!o.best); o = run(900); assert.equal(o.tier, 'Late'); assert.equal(o.paid, 40);
o = run(70); assert.ok(!o.full); assert.equal(o.paid, 64, 'a fourth round that day pays less'); assert.equal(W.goodwill('rows-lamp'), 5, 'and earns no more goodwill');
assert.equal(hook('s_rows_lamp'), .98); G.flags.work.round.will['rows-lamp'] = 99; assert.equal(W.goodwill('rows-lamp'), W.GOODWILL); assert.equal(hook('s_rows_lamp'), .95);

// Real authored board handles and player interaction selection, not a test-only
// round cancellation API. Review/Continue/Cancel neither writes saves nor
// changes earned state, and a stale dialogue cannot cancel a later round.
{
  fresh();
  const { ui } = await imp('ui.js'), { P, interaction } = await imp('player.js'),
    Rows = await imp('concord-rows.js'), Surface = await imp('surface-network.js'), Board = await imp('work-boards.js');
  Object.assign(G,{ mode:'foot',last:'rows-tally',zone:'city',handles:[],npcs:{},vehicles:[],places:Rows.buildConcordRows() });
  P.alive=true; let dialog=null,saves=0;
  const oldChoose=ui.choose,oldToast=ui.toast,oldBanner=ui.banner;
  ui.choose=d=>{dialog=d;};ui.toast=ui.banner=()=>{};
  G.api={ ...G.api,busy:()=>false,save:()=>{saves++;} };
  Surface.ensureSurfaceRoads(); Board.buildWork('city');
  const board=id=>Board.sites.find(q=>q.kind==='stop'&&q.id===id), approach=id=>{
    const s=board(id);assert.ok(s,'native Concord post '+id);P.pos.copy(s.handle.pos);P.body.p.copy(s.pos);return s;
  };
  const action=title=>{const it=interaction();assert.ok(it?.t?.startsWith(title),'visible interaction '+JSON.stringify(it?.t));it.f();};
  const choose=title=>{const opt=dialog?.opts.find(q=>q.t===title);assert.ok(opt,title);opt.f?.();};
  approach(W.STOPS[0]); Board.updateWork(.1,P.pos);
  const before=JSON.stringify({credits:G.credits,flags:G.flags,rpg:R.rpgState()});
  action('Take the Concord round');
  Board.updateWork(.1,P.pos);const active=Board.roundNow();
  assert.equal(active.hits,1);assert.equal(active.left[0],W.STOPS[1]);
  assert.equal(Board.workMarkers()[0].label.startsWith(G.places.find(p=>p.id===W.STOPS[1]).name),true);
  action('Review the Concord round');assert.match(dialog.text,/1 of 5 delivered/);assert.match(dialog.text,/Elapsed: 0:00/);
  const stale=dialog.opts.find(q=>q.t==='Cancel round').f;
  choose('Continue round');assert.equal(Board.roundNow(),active);assert.equal(active.hits,1);
  assert.equal(JSON.stringify({credits:G.credits,flags:G.flags,rpg:R.rpgState()}),before);assert.equal(saves,0);
  action('Review the Concord round');choose('Cancel round');assert.equal(Board.roundNow(),null);assert.equal(Board.workMarkers().length,0);
  assert.equal(JSON.stringify({credits:G.credits,flags:G.flags,rpg:R.rpgState()}),before);assert.equal(saves,0);
  action('Take the Concord round');const restarted=Board.roundNow();assert.notEqual(restarted,active);stale();assert.equal(Board.roundNow(),restarted);
  for(const id of W.STOPS){approach(id);Board.updateWork(.1,P.pos);}
  assert.equal(Board.roundNow(),null);assert.equal(G.credits,1160);assert.equal(W.work('round').n,1);assert.equal(W.goodwill(W.STOPS[0]),2);assert.equal(saves,1);
  // Actual Format-2 slots exercise the flags replacement done by Continue.
  // An unfinished timed round isn't serialized, so a loaded slot must not
  // inherit its progress, marker, clock, payment or cancellation callback.
  const {createSaves,stow,unstow}=await imp('saves.js'),J=await imp('journal.js');
  const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},slots=createSaves({ls,ships:{kestrel:1}});
  const snap=()=>stow({v:2,story:1,last:'rows-tally',lastZone:'city',flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
  let slot=1;const reload=n=>{const s=unstow(createSaves({ls,ships:{kestrel:1}}).read(n),R.CAP,e=>R.def(e?.id)?.kind!=='quest');slot=n;G.flags=s.flags;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);J.journalLoad(s.rpgx.journal);return s;};
  G.api.save=()=>{saves++;assert.ok(slots.write(slot,snap()));};
  assert.ok(slots.write(1,snap()));assert.ok(slots.write(2,{...snap(),credits:2500}));
  approach(W.STOPS[0]);action('Take the Concord round');Board.updateWork(.1,P.pos);
  assert.equal(Board.roundNow().hits,1);action('Review the Concord round');
  const preContinue=dialog.opts.find(q=>q.t==='Cancel round').f;
  reload(1);approach(W.STOPS[1]);Board.updateWork(.1,P.pos);
  assert.equal(Board.roundNow(),null,'same-city Continue must not carry the unfinished round');
  assert.equal(Board.workMarkers().length,0);assert.equal(G.credits,1160);assert.equal(saves,1);assert.equal(W.goodwill(W.STOPS[0]),2);
  approach(W.STOPS[0]);action('Take the Concord round');Board.updateWork(.1,P.pos);
  const newRound=Board.roundNow();preContinue();assert.equal(Board.roundNow(),newRound);
  action('Review the Concord round');const oldSlotCancel=dialog.opts.find(q=>q.t==='Cancel round').f;
  reload(2);approach(W.STOPS[1]);assert.equal(Board.workMarkers().length,0,'no marker belonging to a prior slot before the next frame');
  for(const id of W.STOPS.slice(1)){approach(id);Board.updateWork(.1,P.pos);}
  assert.equal(Board.roundNow(),null);assert.equal(G.credits,2500);assert.equal(saves,1);assert.equal(W.work('round').n,1);
  approach(W.STOPS[0]);action('Take the Concord round');const slotRound=Board.roundNow();oldSlotCancel();assert.equal(Board.roundNow(),slotRound);
  for(const id of W.STOPS){approach(id);Board.updateWork(.1,P.pos);}
  assert.equal(Board.roundNow(),null);assert.equal(G.credits,2660);assert.equal(W.work('round').n,2);assert.equal(W.goodwill(W.STOPS[0]),4);assert.equal(saves,2);
  const paidSlot=reload(2);assert.equal(paidSlot.credits,2660);assert.equal(paidSlot.flags.work.round.n,2);assert.equal(reload(1).credits,1160);
  G.zone='space';Board.updateWork(.1,P.pos);assert.equal(Board.sites.filter(q=>q.zone==='city').length,0);
  // A tank's gauge has a material of its own; leaving the world releases it.
  G.zone='kharuun';G.places.push(...Object.keys(W.TOWNS).map((id,i)=>({id,zone:'kharuun',spots:{spawn:P.pos.clone().set(i*90,0,0)}})));const {setFloor}=await imp('world.js');setFloor('kharuun',()=>0);Board.buildWork('kharuun');const gauges=Board.sites.filter(q=>q.kind==='tank').map(q=>q.live.material);let released=0;
  assert.ok(gauges.length);for(const m of gauges)m.addEventListener('dispose',()=>released++);
  Board.updateWork(.1,P.pos);G.zone='space';Board.updateWork(.1,P.pos);assert.equal(released,gauges.length);
  Surface.releaseSurfaceRoads();ui.choose=oldChoose;ui.toast=oldToast;ui.banner=oldBanner;
  console.log('Concord real board interaction: progress, review, continue, cancel, restart, same-slot Continue and cross-slot isolation; exact subsequent payout, goodwill and Format 2 persistence');
}

// ---- Kharuun: water goes missing on the way and in the tank
fresh(); assert.equal(W.load(), 0); assert.ok(!W.pour('glass', 10).ok); assert.ok(W.fill().ok); assert.ok(!W.fill().ok, 'full is full'); assert.equal(W.load(), 100);
G.flags.econ.clock += 80; assert.equal(W.load(), 90, 'it evaporates'); o = W.pour('redscar', 40); assert.equal(o.litres, 40); assert.equal(o.paid, 11 * 3 + 29); assert.equal(W.load(), 50); assert.equal(Math.round(W.tank('redscar')), 74); assert.match(ambient('kharuun','redscar',G.flags),/enough for now/); assert.equal(ambient('kharuun','glass',G.flags),null);
assert.equal(W.pour('redscar', 1e9).litres, 26, 'no more than the tank holds'); assert.equal(hook('redscar_supply'), .94);
G.flags.econ.clock += 75 * 85; assert.ok(W.tank('redscar') < 20, 'and runs down again'); assert.match(ambient('kharuun','redscar',G.flags),/dry again/); assert.equal(hook('redscar_supply'), 1.08); assert.equal(W.load(), 0);
W.fill(); const was = Rel.value('redscar_witness'); W.pour('redscar', 30); assert.ok(Rel.value('redscar_witness') > was, 'water for a dry town is remembered');
let made = 0; for (let i = 0; i < 40; i++) { W.fill(); G.flags.econ.clock += 60; for (const k in W.TOWNS) { const q = W.pour(k, 25); if (q.ok) made += q.paid; } } assert.ok(made < 1500, `forty loads in as many minutes is not a mint (${made})`);
for (const n of [NaN, -5, Infinity, 'x']) { W.fill(); const c = G.credits; const q = W.pour('glass', n); assert.ok(!q.ok || q.litres > 0); assert.ok(Number.isFinite(G.credits) && G.credits >= c); }

// ---- Elyndra: every sign has one answer; days, not clicks, grow a bed
fresh(); const signs = new Set();
for (let d = D; d < D + 60; d++) for (const i in W.BEDS) { signs.add(W.reading(+i, d)[1]); if (W.bed(+i).grow >= W.RIPE) assert.ok(W.harvest(+i).ok); const q = W.tend(+i, W.reading(+i, d)[1], d); assert.ok(q.ok && q.good); assert.ok(!W.tend(+i, 'leave', d).ok, 'once a day'); R.rpgState().bag.length = 0; }
assert.equal(signs.size, W.SIGNS.length, 'every reading turns up'); assert.ok(!W.tend(0, 'leave', D).ok, 'a clock set back tends nothing twice');
assert.equal(new Set(W.SIGNS.map(s => s[1])).size, 5); for (const s of W.SIGNS) assert.ok(W.TREAT[s[1]]);
fresh(); for (let d = D; d < D + 9; d++) for (const i in W.BEDS) W.tend(+i, W.reading(+i, d)[1] === 'feed' ? 'pick' : 'feed', d); assert.equal(W.reefHealth(), 0); assert.match(ambient('elyndra','shattered-coast',G.flags),/bare/); assert.equal(ambient('elyndra','crownwater',G.flags),null); assert.equal(hook('shattered-coast-stores'), 1.05, 'a neglected coast is dear'); assert.ok(!W.harvest(0).ok);

// Real reef bed and native UI: the visible reading is a decision contract.
// Midnight or a different Format-2 slot cannot silently change the question.
{
  fresh();
  const {P,interaction}=await imp('player.js'), {ui}=await imp('ui.js'),
    {surfaceFor,orbitFor,registerOrbit,prepareZone}=await imp('universe.js'),Board=await imp('work-boards.js'),
    J=await imp('journal.js'),{createSaves,stow,unstow}=await imp('saves.js');
  J.journalLoad();if(!orbitFor('space'))registerOrbit({zone:'space'});
  const p=surfaceFor('elyndra'),oldApi=G.api,oldPlayer=G.player,oldToast=ui.toast,oldBanner=ui.banner,now=Date.now;
  Object.assign(G,{zone:'elyndra',mode:'foot',places:p.regions(),handles:[],npcs:{},vehicles:[],ents:[]});P.alive=true;G.player=P;
  const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},slots=createSaves({ls,ships:{kestrel:1}});
  const snapshot=()=>stow({v:2,story:1,flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
  const reload=n=>{const s=unstow(createSaves({ls,ships:{kestrel:1}}).read(n),R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=s.flags;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);J.journalLoad(s.rpgx.journal);return s;};
  const state=()=>JSON.stringify({flags:G.flags,credits:G.credits,rpg:R.rpgSave(),journal:J.journalSave()});
  let activeSlot=1,saves=0;ui.toast=ui.banner=()=>{};
  G.api={interact(o){const h={...o,remove(){G.handles=G.handles.filter(q=>q!==h);}};G.handles.push(h);return h;},playerPos:()=>P.pos,
    save(){saves++;assert.ok(slots.write(activeSlot,snapshot()));},busy:()=>false,removeEnts(){},dockedAt:()=>null,shop(){},radio(){},heal(){}};
  let day=D;while(W.reading(0,day)[1]===W.reading(0,day+1)[1])day++;
  const find=k=>doc.uiRoot.all().find(q=>q.dataset.k===k),action=d=>find('act-'+W.reading(0,d)[1]);
  try{
    await prepareZone('elyndra');p.load();Board.updateWork(.5,P.pos);const site=Board.sites.find(q=>q.kind==='bed'&&q.id===0);assert.ok(site,'native North bed');
    P.pos.copy(site.handle.pos);P.body.p.copy(site.pos);Date.now=()=>day*864e5+86399900;
    const it=interaction();assert.match(it?.t,/North bed/i);it.f();
    const old=action(day);assert.ok(old);assert.ok(doc.uiRoot.textContent.includes(W.reading(0,day)[0]));
    const before=state();assert.ok(slots.write(2,snapshot()));Date.now=()=>(day+1)*864e5+100;old.click();
    assert.equal(state(),before,'the answer to yesterday’s visible reading is not graded against today’s reading');
    assert.equal(saves,0);assert.ok(doc.uiRoot.textContent.includes(W.reading(0,day+1)[0]));
    const stale=action(day+1);activeSlot=2;reload(2);const other=state();stale.click();
    assert.equal(state(),other,'the previous save slot cannot tend this bed');assert.equal(saves,0);
    const correct=action(day+1);correct.click();assert.equal(G.credits,1035);assert.equal(R.rpgState().xp,15);
    assert.deepEqual(W.bed(0),{grow:2,day:day+1});assert.equal(saves,1);
    const actual=reload(2);assert.equal(actual.credits,1035);assert.equal(actual.flags.work.reef.beds[0].day,day+1);assert.equal(actual.rpgx.rpg.xp,15);
    const after=state();correct.click();old.click();assert.equal(state(),after);assert.equal(saves,1);
    find('close')?.click();
    // Natural repeat visits over three more days bring the bed to harvest.
    for(let d=day+2;d<=day+4;d++){
      Date.now=()=>d*864e5+100;const next=interaction();assert.match(next?.t,/North bed/i);next.f();
      const right=action(d);assert.ok(right);right.click();
      if(d<day+4)find('close').click();
    }
    assert.equal(W.bed(0).grow,W.RIPE);assert.equal(R.rpgState().xp,60);
    const oldHarvest=find('cut');assert.ok(oldHarvest);assert.ok(slots.write(1,snapshot()));
    activeSlot=1;reload(1);const uncut=state(),priorSaves=saves;oldHarvest.click();
    assert.equal(state(),uncut,'a harvest request from another slot cannot consume the ready bed');assert.equal(saves,priorSaves);
    const harvest=find('cut');assert.ok(harvest);harvest.click();
    assert.equal(W.bed(0).grow,2);assert.equal(G.credits,1260);assert.equal(R.rpgState().xp,100);
    assert.equal(R.itemCount('botanicals'),2);assert.equal(R.itemCount('knit_gel'),1);assert.equal(saves,priorSaves+1);
    const persisted=reload(1);assert.equal(persisted.flags.work.reef.beds[0].grow,2);
    const cut=state();harvest.click();oldHarvest.click();assert.equal(state(),cut,'repeat callbacks do not award a second harvest');assert.equal(saves,priorSaves+1);
    find('close').click();
  }finally{Date.now=now;G.zone='space';Board.updateWork(0,P.pos);p.unload();ui.toast=oldToast;ui.banner=oldBanner;G.api=oldApi;G.player=oldPlayer;}
  console.log('Reef tending: actual North bed interaction, visible UTC rollover/day decision, slot isolation, single rewards, XP, natural repeat visits and harvest, Format 2 persistence');
}

// ---- Chandra: one account settles each case, and either side can be right
for (const [title, , claims, say] of W.CASES) { assert.equal(say.filter(s => s[3] === 2).length, 1, title); assert.equal(claims.length, 2); assert.ok(say.some(s => s[2] !== say.find(q => q[3] === 2)[2]), title + ' has something to weigh'); }
fresh(); const sides = [0, 0], loud = [0, 0], titles = new Set();
for (let d = D; d < D + 200; d++) { const c = W.petitionOf(d), v = W.verdictOf(c); sides[v]++; titles.add(c.title); loud[+(c.say.filter(s => s[2] === v).length > 1)]++; assert.deepEqual(W.petitionOf(d), c); }
assert.ok(Math.min(...sides) > 60, `neither button is the answer (${sides})`); assert.equal(titles.size, W.CASES.length); assert.ok(loud[0] > loud[1], 'and counting heads is not the answer');
o = W.rule(W.verdictOf(W.petitionOf(D)), D); assert.ok(o.good && o.trust === 2 && o.key[3] === 2); assert.ok(!W.rule(0, D).ok && !W.rule(0, D - 1).ok); assert.ok(!W.rule(3, D + 1).ok);
for (let d = D + 1; d < D + 12; d++) W.rule(1 - W.verdictOf(W.petitionOf(d)), d); assert.equal(W.trust(), -W.TRUST); assert.match(ambient('chandra','chandra-votive',G.flags),/objections/); assert.equal(hook('chandra-ceramics'), 1.05);

// Native physical petition stand and actual DOM claims: a displayed ruling
// must never be applied to a different UTC day or a loaded save slot.
{
  fresh();
  const { P, interaction } = await imp('player.js'), { ui } = await imp('ui.js'),
    { surfaceFor, orbitFor, registerOrbit, prepareZone } = await imp('universe.js'), Board = await imp('work-boards.js'),
    J = await imp('journal.js'), {createSaves,stow,unstow} = await imp('saves.js');
  J.journalLoad(); if(!orbitFor('space'))registerOrbit({zone:'space'});
  const p=surfaceFor('chandra'), oldApi=G.api, oldPlayer=G.player, oldToast=ui.toast, oldBanner=ui.banner, now=Date.now;
  Object.assign(G,{zone:'chandra',mode:'foot',places:p.regions(),handles:[],npcs:{},vehicles:[],ents:[]});P.alive=true;G.player=P;
  const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}, slots=createSaves({ls,ships:{kestrel:1}});
  const snapshot=()=>stow({v:2,story:1,flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
  const reload=n=>{const s=unstow(createSaves({ls,ships:{kestrel:1}}).read(n),R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=s.flags;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);J.journalLoad(s.rpgx.journal);return s;};
  let activeSlot=1,saves=0;ui.toast=ui.banner=()=>{};
  G.api={interact(o){const h={...o,remove(){G.handles=G.handles.filter(q=>q!==h);}};G.handles.push(h);return h;},playerPos:()=>P.pos,
    save(){saves++;assert.ok(slots.write(activeSlot,snapshot()));},busy:()=>false,removeEnts(){},dockedAt:()=>null,shop(){},radio(){},heal(){}};
  let day=D;while(W.verdictOf(W.petitionOf(day))===W.verdictOf(W.petitionOf(day+1)))day++;
  const old=W.petitionOf(day), next=W.petitionOf(day+1), claim=c=>doc.uiRoot.all().find(q=>q.dataset.k==='rule-'+W.verdictOf(c));
  const state=()=>JSON.stringify({credits:G.credits,flags:G.flags,rpg:R.rpgSave(),journal:J.journalSave()});
  try {
    await prepareZone('chandra');p.load();Board.buildWork('chandra');const site=Board.sites.find(q=>q.kind==='stand');assert.ok(site);P.pos.copy(site.handle.pos);P.body.p.copy(site.pos);
    Date.now=()=>day*864e5+86399900;
    const it=interaction();assert.match(it?.t,/petition/i);it.f();
    const oldClaim=claim(old);assert.equal(oldClaim.textContent,old.claims[W.verdictOf(old)]);assert.ok(doc.uiRoot.textContent.includes(old.title));
    const before=state();assert.ok(slots.write(2,snapshot()));
    Date.now=()=> (day+1)*864e5+100;oldClaim.click();
    assert.equal(state(),before,'midnight does not hear or pay the hidden new petition');assert.equal(saves,0);
    assert.ok(doc.uiRoot.textContent.includes(next.title));assert.match(doc.uiRoot.textContent,/Review the current statements/);
    const slotClaim=claim(next);activeSlot=2;reload(2);const other=state();slotClaim.click();
    assert.equal(state(),other,'a callback from another loaded slot is inert');assert.equal(saves,0);
    const right=claim(next);assert.equal(right.textContent,next.claims[W.verdictOf(next)]);right.click();
    assert.equal(G.credits,1130);assert.equal(W.trust(),2);assert.equal(W.heard(),day+1);assert.equal(R.rpgState().xp,40);assert.equal(saves,1);
    assert.equal(J.journalSave().log.filter(q=>q.text===`Ruled on ${next.title.toLowerCase()} at the Votive court.`).length,1);
    const actual=reload(2);assert.equal(actual.credits,1130);assert.equal(actual.flags.work.petition.trust,2);assert.equal(actual.flags.work.petition.day,day+1);assert.equal(actual.rpgx.rpg.xp,40);
    const after=state();right.click();oldClaim.click();assert.equal(state(),after);assert.equal(saves,1,'stale or duplicate choices cannot pay or save again');
    doc.uiRoot.all().find(q=>q.dataset.k==='close')?.click();
  }finally{Date.now=now;G.zone='space';Board.updateWork(0,P.pos);p.unload();ui.toast=oldToast;ui.banner=oldBanner;G.api=oldApi;G.player=oldPlayer;}
  console.log('Open Petition: actual native board and claims, UTC rollover, loaded-slot isolation, correct payment, trust and XP, journal and Format 2 persistence, stale duplicate guard');
}

// ---- Habes: the day's order matters
fresh(); const stock = (h, d) => { const T = ['steam_bun', 'dock_stout', 'medkit', 'coag_spray', 'circuit', 'liner_brass', 'yard_patch', 'boost_charge', 'night_coffee']; const k = T.find(id => W.fits(id, W.wants(d)[h][0])); assert.ok(k, `something for ${W.wants(d)[h][0]}`); R.addItem(k, 1); return k; };
for (let d = D; d < D + 80; d++) { const w = W.wants(d); assert.notEqual(w.aulren[0], w.tessivar[0]); }
let id = stock('aulren', D); o = W.present('aulren', id, D); assert.ok(o.ok && !o.seal); assert.equal(R.itemCount(id), 0); assert.ok(!W.present('aulren', stock('aulren', D), D).ok, 'one gift a house a day');
o = W.present('tessivar', stock('tessivar', D), D); assert.ok(o.seal, 'both in a day, evenly, earns the seal'); assert.equal(W.balance(), 1); assert.match(ambient('habes','glassmere',G.flags),/balanced season/);
let seals = 0, always = 0; for (let d = D + 1; d < D + 13; d++) { R.rpgState().bag.length = 0; const order = d % 2 ? ['tessivar', 'aulren'] : ['aulren', 'tessivar']; for (const h of order) if (W.present(h, stock(h, d), d).seal) seals++; }
fresh(); for (let d = D; d < D + 5; d++) { R.rpgState().bag.length = 0; for (const h of ['aulren', 'tessivar']) if (W.present(h, stock(h, d), d).seal) always++; }
assert.ok(seals >= 11 && always <= 2, `taking turns works and habit does not (${seals}, ${always})`);
fresh(); for (let d = D; d < D + 6; d++) { R.rpgState().bag.length = 0; W.present('aulren', stock('aulren', d), d); } assert.equal(hook('habes-quiet-isle-salon'), .95); assert.equal(hook('habes-quay-stores'), 1.05, 'the house passed over charges for it');

// ---- old and damaged saves
for (const v of [undefined, null, 5, [], 'x', { round: 3, water: { tanks: 7, load: 'a', at: null }, reef: { beds: { 0: { grow: 'x', day: {} } } }, petition: { day: NaN, trust: 1e9 }, court: { aulren: 'q', given: 3 }, told: 1 }]) {
  fresh(); G.flags.work = v; assert.doesNotThrow(() => { for (const w of W.WORK) { const t = w.say(); assert.ok(t.length > 5 && !/undefined|NaN/.test(t), t); } W.fill(); W.pour('reach', 5); W.tend(0, 'leave', D); W.rule(0, D); W.present('aulren', 'steam_bun', D); W.told().round = 1; for (const m of ['s_rows_tally', 'glass_supply', 'shattered-coast-stores', 'chandra-ceramics', 'habes-quay-stores', 'habes-glassmere-stores']) assert.ok(hook(m) > .9 && hook(m) < 1.1); }, JSON.stringify(v));
  assert.doesNotThrow(() => JSON.stringify(G.flags.work));
}

// The dialogue reads the earned state without causing commerce/reward/save
// side effects. Existing campaign aftermath and frightened lines remain.
fresh(); const unchanged=JSON.stringify(G.flags);for(const [z,p] of [['city','rows-tally'],['kharuun','redscar'],['elyndra','shattered-coast'],['chandra','chandra-votive'],['habes','glassmere']])assert.equal(ambient(z,p,G.flags),null);assert.equal(JSON.stringify(G.flags),unchanged);
const snapshot={work:{petition:{day:20800,trust:8,right:4}},chandra:{step:9,reform:'review'}};
const raw=JSON.stringify(snapshot),earned=ambient('chandra','chandra-votive',snapshot);
assert.match(earned,/earned confidence/);assert.ok(localCrowdProfile('chandra','chandra-votive',snapshot).lines.includes(earned));assert.ok(localCrowdProfile('chandra','chandra-votive',snapshot).lines.some(l=>l.includes('review date')));
assert.ok(!localCrowdProfile('chandra','chandra-votive',snapshot,true).lines.includes(earned));assert.ok(localCrowdProfile('chandra','chandra-votive',snapshot,true).lines.every(l=>/space|safe|settle/.test(l)));
const people=['Ari','Bettan','Caro','Dara','Eli','Finn'].map(name=>({name,place:'chandra-votive'}));const greetings=people.map(p=>regionalWorkGreeting(p,'chandra',snapshot));assert.ok(greetings.includes(earned)&&greetings.includes(null));assert.deepEqual(people.map(p=>regionalWorkGreeting(p,'chandra',snapshot)),greetings);assert.equal(JSON.stringify(snapshot),raw);
for(const damaged of [null,5,[],{work:[]},{work:{petition:{day:0,trust:100,right:'x'}}},{work:{round:{will:{'rows-tally':-12}}}}]){assert.equal(ambient('chandra','chandra-votive',damaged),null);assert.equal(ambient('city','rows-tally',damaged),null);}
assert.equal(ambient('city','glass', {work:{water:{tanks:{glass:{v:100,at:0}}}},econ:{clock:1}}),null,'same place ID on the wrong world cannot leak dialogue');
console.log('ambient work: five-world state, decay, damaged saves, no mutation, stable variety and story/emergency lines preserved');

// ---- best friends and best standing everywhere must not make a money pump
fresh(); G.credits = 1e6; for (const b of B.BONDS) G.flags.rel[b.id] = { v: 100, seen: {} };
W.work('round'); for (const s of W.STOPS) G.flags.work.round.will[s] = 12; for (const k in W.TOWNS) W.work('water').tanks[k] = { v: 100, at: 9000 }; W.BEDS.forEach((_, i) => { W.work('reef').beds[i] = { grow: 5, day: 1 }; }); W.work('petition').trust = 12; W.work('court').aulren = W.work('court').tessivar = 12;
let seen = 0; const top = {};
for (const m of M.merchants()) for (const e of C.listing(m.id)) if (['use', 'part', 'valuable'].includes(e.kind) && R.def(e.id)) { seen++; top[e.id] = Math.min(top[e.id] ?? Infinity, e.price); }
for (const k in top) { R.rpgState().bag.length = 0; R.addItem(k, 1); for (const m of M.merchants()) { const q = C.offers(m.id).find(x => x.id === k); if (q) assert.ok(q.price <= top[k], `${k}: bought at ${top[k]}, sold to ${m.id} at ${q.price}`); } }
assert.ok(seen > 100, `looked at ${seen} prices`);
console.log(`local work: ${W.CASES.length} petitions, ${made} cr from forty water loads, ${seen} prices checked for resale`);
process.exit(0);
