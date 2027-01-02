// The Convergence: record cleaning, chapter order, signatories, endings and the save round trip. Node only.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const C = await imp('convergence-state.js'), T = await imp('convergence-script.js'), { stow, upgrade } = await imp('saves.js');

// Damaged or foreign records never throw and never give progress
for (const bad of [undefined, null, 5, [], 'x', { v: 2, done: C.KINDS }, { v: 1, done: 'all', picks: 4, resolution: 'charter' }]) {
  const s = C.readConvergence({ convergence: bad }); assert.deepEqual([s.done, s.picks, s.resolution], [[], {}, null]);
}
assert.deepEqual(C.cleanConvergence({ v: 1, done: ['cv_lane', 'cv_kharuun', 'cv_arrivals', 'cv_arrivals', 'x'], picks: { witness: 'bribe', route: 'joint', constructor: 1 }, resolution: 'charter' }),
  { v: 1, heard: false, done: ['cv_arrivals', 'cv_kharuun'], picks: { route: 'joint' }, resolution: null }, 'chapters without the ones before them do not count');

// Order: nothing before the tutorial, Kharuun first, three worlds in any order, then the ship
const f = {};
assert.deepEqual(C.openKinds(f, 0), []); assert.equal(C.convergenceStatus(f, 0), 'locked'); assert.equal(C.convergenceStatus(f, 1), 'available'); assert.equal(C.convergenceStatus(f, 8), 'available', 'older saves may play it too');
assert.ok(!C.finish(f, 'cv_margin')); assert.ok(C.finish(f, 'cv_arrivals')); assert.ok(!C.finish(f, 'cv_arrivals'), 'once'); assert.deepEqual(C.openKinds(f, 1), ['cv_kharuun']);
C.finish(f, 'cv_kharuun'); assert.deepEqual(C.openKinds(f, 1), ['cv_elyndra', 'cv_chandra', 'cv_habes']);
for (const k of ['cv_habes', 'cv_elyndra']) C.finish(f, k); assert.deepEqual(C.openKinds(f, 1), ['cv_chandra']); C.finish(f, 'cv_chandra'); assert.deepEqual(C.openKinds(f, 1), ['cv_margin']);
assert.ok(!C.resolve(f, 'open'), 'no ending before the end'); C.finish(f, 'cv_margin'); C.finish(f, 'cv_table'); assert.deepEqual(C.leads(f), []);
C.finish(f, 'cv_lane'); assert.ok(C.resolve(f, 'open')); assert.ok(!C.resolve(f, 'tables'), 'an ending is not given twice'); assert.equal(C.convergenceStatus(f, 1), 'complete');
assert.deepEqual(C.leads(f).map(l => l.world), ['Veyra', 'Kharuun', 'Elyndra', 'Chandra', 'Habes']);

// Every combination of choices: never a dead end, never an empty lane, and every ending can be reached
const keys = Object.keys(C.PICKS), reached = new Set(), sizes = new Set(); let count = 0;
(function walk(i, p) {
  if (i < keys.length) { for (const v of C.PICKS[keys[i]]) walk(i + 1, { ...p, [keys[i]]: v }); return; }
  count++; const e = C.eligible(p), n = C.signatories(p).length; sizes.add(n); if (n === 5) assert.ok(p.witness === 'public' && p.kharuun === 'families' && p.elyndra === 'sealed' && p.habes === 'crest', 'all five sign only for a pilot who listened on the way'); for (const r of e) reached.add(r);
  assert.ok(e.includes('open') && e.includes('tables')); const esc = C.escorts(p); assert.ok(esc.length >= 1 && esc.length <= 6); assert.ok(C.salvors(p) >= 2 && C.salvors(p) <= 4);
})(0, {});
assert.equal(count, 3 * 2 ** 12); assert.deepEqual([...reached].sort(), [...C.RESOLUTIONS].sort());
assert.ok(sizes.size >= 4, `the table can go many ways: ${[...sizes]}`);
assert.ok(C.eligible({}).length === 2 && C.escorts({}).length >= 1, 'an empty record can still finish');

// Every choice in the state has words, and every world a yes and a no
const values = list => list.map(r => r[0]);
for (const [k, d] of [['witness', T.ARRIVALS.witness], ['route', T.ARRIVALS.route], ['kharuun', T.KHARUUN.choice], ['elyndra', T.ELYNDRA.choice], ['chandra', T.CHANDRA.choice], ['varrow', T.HABES.spare], ['habes', T.HABES.choice], ['rescue', T.MARGIN.choice], ['lamp', T.MARGIN.lamp], ['sceld', T.TABLE.sceldChoice]]) assert.deepEqual(values(d[2]), C.PICKS[k], k);
for (const [k, , , list] of T.TABLE.clauses) assert.deepEqual(values(list), C.PICKS[k], k);
for (const w of C.WORLDS) assert.ok(T.TABLE.seats[w] && T.TABLE.yes[w] && T.TABLE.no[w]);
for (const r of C.RESOLUTIONS) assert.equal(T.LANE.endings[r].length, 3); for (const k of C.KINDS) assert.ok(T.TITLE[k].length === 3 && T.LOG[k]);
// No explanation of the Hush and no franchise words, except the two orders the owner allowed, and those only from the two travellers at Zenith
const franchise = /the hush (is|was|means)|hyperspace|lightsab|droid|the force|jedi|\bsith\b/i, home = structuredClone({ ...T }); home.TABLE.visitors = [];
assert.ok(!franchise.test(JSON.stringify(home))); assert.ok(!/the hush|hyperspace|lightsab|droid|the force/i.test(JSON.stringify(T.TABLE.visitors)));

// Format 2: optional, survives a round trip, a damaged table is dropped and nothing else is touched
const save = flags => upgrade(JSON.parse(JSON.stringify(stow({ v: 2, story: 3, credits: 5, flags }))), { kestrel: 1 }).flags;
assert.equal(save({ hush: 1 }).convergence, undefined); assert.deepEqual(save({ ...f, hush: 1 }).convergence, f.convergence);
const hurt = save({ convergence: 'x', hush: 1, kharuun: { step: 2 } }); assert.equal(hurt.convergence, undefined); assert.equal(hurt.hush, 1); assert.equal(hurt.kharuun.step, 2);
console.log(`ok convergence: ${count} combinations, ${reached.size} endings, signatories ${[...sizes].sort()}`);
for (const [k, l] of Object.entries(T.LETTERS)) assert.deepEqual(Object.keys(l).sort(), [...C.PICKS[k]].sort(), 'a letter for every answer to ' + k);
{ // Later campaign: automatic legacy flags are not acceptance; genuine first-marked chapter progress keeps guidance.
  const g = {}; assert.ok(!C.guides(g)); assert.ok(C.lead(g) && !C.guides(g) && !C.lead(g)); assert.ok(!C.guides(save(g)), 'legacy automatic first-only save does not interrupt the opening');
  C.hear(g); assert.ok(!C.hasProgress(g) && !C.guides(g), 'the legacy automatic radio call is not a chosen chapter');
  assert.ok(C.hasProgress(g, 'cv_arrivals') && C.guides(g, 'cv_arrivals'), 'an actual active chapter at step zero keeps legacy guidance');
  assert.ok(!C.guides(g, 'courier'), 'an unrelated job is not evidence of Convergence selection');
  const chosen = save(g); C.pick(chosen, 'witness', 'public'); assert.ok(C.guides(save(chosen)), 'a genuine recorded choice preserves old guidance');
  assert.ok(C.setAside(g, 'cv_arrivals', 4) && !C.setAside(g, 'cv_lane', 1)); assert.equal(save(g).convergence.aside.cv_arrivals, 4, 'a chapter set aside keeps its place in a save'); assert.ok(C.guides(save(g)), 'a real set-aside checkpoint preserves guidance');
  for (const k of C.KINDS) { assert.ok(C.guides(g)); C.finish(g, k); assert.ok(!g.convergence.aside?.[k], 'and loses it when finished'); } assert.ok(!C.guides(g));
  const old = { convergence: { v: 1, heard: true, done: ['cv_arrivals'], picks: {}, aside: { cv_kharuun: 'x', cv_lane: -1, other: 2 } } }; assert.ok(!C.lead(old) && !C.guides(old), 'a player already part way in is not led'); assert.equal(C.readConvergence(old).aside, undefined);
}
console.log('ok convergence: only genuine selected progress leads, locks nothing, and every decision has its letter');
{ // The conversations. A page is [who, line, reply, when]; find every list of them, wherever it is
  const plainObj = v => v && typeof v === 'object' && !Array.isArray(v), text = v => typeof v === 'string' && v.trim();
  const page = p => Array.isArray(p) && (p.length === 3 || (p.length === 4 && plainObj(p[3]))) && text(p[0]) && text(p[1]) && (text(p[2]) || (Array.isArray(p[2]) && p[2].every(r => Array.isArray(r) && r.every(text))));
  const talks = [], lists = [], walk = (v, at) => { if (!v || typeof v !== 'object') return; if (Array.isArray(v) && v.length && v.every(page)) return talks.push([at, v]);
    if (Array.isArray(v) && v.length && v.every(l => Array.isArray(l) && l.length <= 2 && text(l[0]) && (l.length === 1 || plainObj(l[1])))) return lists.push([at, v]); for (const [k, x] of Object.entries(v)) walk(x, at + '.' + k); };
  for (const [k, v] of Object.entries(T)) if (typeof v === 'object') walk(v, k);
  assert.ok(talks.length > 40, `${talks.length} conversations found`);
  const KNOWN = { ...C.PICKS, done: C.KINDS, signs: C.WORLDS, ending: C.RESOLUTIONS, hush: [true, false] };
  const check = (when, at) => { for (const [k, v] of Object.entries(when)) { if (k === 'not') { check(v, at); continue; } assert.ok(KNOWN[k], `${at}: nothing records ${k}`); for (const x of [].concat(v)) assert.ok(KNOWN[k].includes(x), `${at}: ${k} is never ${x}`); } };
  // the chapters a conversation can count on, so nobody mentions an answer that has not been given yet
  const EARLIER = { ARRIVALS: ['witness'], KHARUUN: ['witness', 'route'], ELYNDRA: ['witness', 'route', 'kharuun'], CHANDRA: ['witness', 'route', 'kharuun'], HABES: ['witness', 'route', 'kharuun'], MARGIN: ['witness', 'route', 'kharuun', 'elyndra', 'chandra', 'habes', 'varrow'], TABLE: ['witness', 'route', 'kharuun', 'elyndra', 'chandra', 'habes', 'varrow', 'rescue', 'lamp'] };
  let branches = 0; const states = [];
  (function all(i, p) { if (i === keys.length) return states.push({ picks: p, done: C.KINDS, resolution: 'open', hush: states.length % 2 > 0 }); for (const v of C.PICKS[keys[i]]) all(i + 1, { ...p, [keys[i]]: v }); })(0, {});
  for (const [at, list] of talks) {
    const met = new Set();
    for (const [, line, reply, when] of list) {
      if (when) { check(when, at); const e = EARLIER[at.split('.')[0]]; if (e && !/sohlYes/.test(at)) for (const k of Object.keys(when)) if (C.PICKS[k]) assert.ok(e.includes(k), `${at} speaks of ${k} too early`); }
      if (Array.isArray(reply)) { branches += reply.length; assert.equal(new Set(reply.map(r => r[0])).size, reply.length, `${at}: the same words twice`); assert.ok(reply.length <= 4 && !reply.some(r => /^(leave|later|not yet|adjourn|reopen|goodbye)/i.test(r[0])), `${at}: ${line.slice(0, 40)}`);
        const heard = reply.map(r => r[1]).filter(Boolean); assert.equal(new Set(heard).size, heard.length, `${at}: two replies, one answer`); }
    }
    for (const s of states) { const open = list.filter(p => C.fits(p[3], s)); assert.ok(open.length, `${at}: nothing to say`); open.forEach(p => met.add(p)); }
    for (const p of list) assert.ok(met.has(p) || p[3].done || /not/.test(Object.keys(p[3])), `${at}: never heard: ${p[1].slice(0, 50)}`);
  }
  for (const [at, list] of lists) if (/yes|no|roll|AFTER/.test(at)) assert.ok(C.said(list, states[0]) && !list.at(-1)[1], `${at} needs a last line that is always true`);
  assert.equal(C.said('x', {}), 'x'); assert.equal(C.said([['a', { witness: 'public' }], ['b']], { picks: {} }), 'b');
  console.log(`ok convergence: ${talks.length} conversations, ${branches} player replies in branches, every conditional line valid and reachable`);
}

// The chosen witness treatment follows the player to either next institution.
{
  for (const witness of C.PICKS.witness) for (const route of C.PICKS.route) {
    const flags = save({convergence:{v:1,heard:true,done:[],picks:{witness,route},resolution:null}});
    const rec = C.readConvergence(flags);
    const pages = T.ARRIVALS[route].filter(p => C.fits(p[3], rec));
    const testimony = pages.filter(p => p[3]?.witness);
    assert.equal(testimony.length,1,`${route}/${witness}: exactly one witness follow-through after reload`);
    assert.equal(testimony[0][3].witness,witness);
    assert.match(testimony[0][1],witness==='public'?/signed statement|named witness/:witness==='limited'?/sealed|seal/:/no statement|no witness/i);
    assert.match(pages.at(-1)[1],/Ashwater/i,'either institution names the next concrete lead');
  }
  for (const route of C.PICKS.route) {
    const pages=T.ARRIVALS[route].filter(p=>C.fits(p[3],{picks:{route}}));
    assert.ok(pages.length >= 3 && !pages.some(p=>p[3]?.witness),'legacy saves without witness choice retain the original investigation route');
  }
  assert.match(T.LOG.cv_arrivals,/when it was sent/,'the old recording must not claim knowledge of present survival');
  assert.match(T.LOG.cv_arrivals,/Ashwater/,'journal identifies the next lead');
  assert.match(T.LOG.cv_margin,/213.*Annick baby/,'journal records the changed roll rather than an assumed current onboard tally');
  console.log('ok convergence: both institutions honour all three saved witness treatments, legacy route remains open, journal follows only known evidence');
}

// The Act I decision is saved before the answer is dismissed. Exercise ordinary
// interaction callbacks and the actual Format 2 slot, then reopen that checkpoint.
{
  const { G, V3 } = await imp('core.js'), { createConvergence } = await imp('convergence.js');
  const { value } = await imp('relations.js'), { createSaves } = await imp('saves.js');
  for (const [key, index, expected] of [['witness', 2, [30, 15, 5]], ['route', 5, [0, 0]]]) {
    const list = T.ARRIVALS[key][2];
    if (key === 'witness') {
      for (const [id, , , response] of list) {
        assert.match(response[0][1], /public salvage bulletin/i, id + ': tender coordinates do not disclose the witness');
        assert.match(response[0][1], /emergency beacon.*Veyra orbit/i, id + ': the next objective has a concrete location');
        assert.match(response[0][1], /scrap claim|classified it as scrap/i, id + ': the player understands the immediate risk to evidence');
      }
      assert.match(T.ARRIVALS.tender[1][1], /next recorded stop after Halden was Ashwater on Kharuun/i, 'the recorder establishes the next lead without claiming current passengers are there');
    }
    for (let i = 0; i < list.length; i++) {
      const disk = new Map(), ls = { getItem: k => disk.get(k) ?? null, setItem: (k,v) => disk.set(k,v) };
      let slots = createSaves({ls, ships:{kestrel:1}}), writes = 0, pending, interact;
      G.flags = {}; G.story = 1; G.zone = 'city'; G.mode = 'foot'; G.player = {alive:true,pos:V3()}; G.credits = 250;
      G.api = { save: () => { writes++; assert.ok(slots.write(1, stow({v:2, story:1, flags:G.flags, credits:G.credits, job:{kind:'cv_arrivals',seed:7,i:index}}))); } };
      const enter = j => {
        const H = { step: (text,o) => ({text,...o,d:{},done:false}), kill:()=>({}),
          converse: (pages,on) => { pending = {text:pages[0][1],advance:on}; },
          choose: (who,sub,text,opts) => { pending={sub,text,opts}; },
          later: f => () => f?.(), uiOpen:()=>false, npcMark:()=>({pos:V3(3,0,3)}),
          off: (p,x,y,z)=>V3().copy(p).add(V3(x,y,z)) };
        const s = createConvergence(H).jobs[j.kind]().steps()[j.i];
        assert.ok(s.cp);
        s.start?.(s);
        if (key === 'witness') {
          const mounts=[];
          s.tick(s,{mount:h=>mounts.push(h),interact:h=>{interact=h;return {remove(){}};}},0);
          G.player.pos.copy(interact.pos); assert.equal(interact.label,'Talk to Wedge Antlers'); interact.f();
          mounts.forEach(h=>h.remove());
        } else { assert.equal(s.talk,'odessa'); s.onTalk(s); }
        for(let n=0; pending.sub!=='Your answer stays with this campaign' && pending.text!==list[i][3][0][1] && n<20; n++) {
          const p=pending; (p.advance || p.opts[0].f)();
        }
        return s;
      };
      const first=enter({kind:'cv_arrivals',i:index});
      assert.equal(pending.sub,'Your answer stays with this campaign');
      assert.deepEqual(pending.opts.slice(0,-1).map(o=>o.t),list.map(o=>o[1]));
      const staleChoice=pending.opts[(i+1)%list.length].f;
      pending.opts[i].f();
      assert.equal(pending.text,list[i][3][0][1]); assert.ok(!first.done);
      const staleResponse=pending.advance||pending.opts[0].f;
      assert.equal(writes,1); assert.equal(value('cv-ines'),expected[i]);
      slots=createSaves({ls,ships:{kestrel:1}});
      const record=slots.read(1); assert.equal(record.v,2); assert.equal(record.job.i,index);
      G.flags=record.flags;
      const resumed=enter(record.job);
      assert.ok(!resumed.done,'reload cannot skip the authored response');
      assert.equal(pending.text,list[i][3][0][1],key+': resume the saved aftermath, never offer alternate terms');
      assert.equal(C.readConvergence(G.flags).picks[key],list[i][0]);
      assert.equal(value('cv-ines'),expected[i]);
      const response=pending;
      staleChoice(); assert.equal(pending,response,'stale alternate cannot replace the active response');
      staleResponse(); assert.equal(pending,response,'stale response cannot replace the active answer');
      assert.ok(!first.done && !resumed.done);
      (response.advance||response.opts[0].f)();
      assert.ok(resumed.done,'reading the saved outcome completes the pending checkpoint');
      assert.equal(writes,1); assert.equal(value('cv-ines'),expected[i]); assert.equal(G.credits,250);
      assert.equal(C.readConvergence(G.flags).picks[key],list[i][0]); assert.equal(C.readConvergence(G.flags).done.length,0);
    }
  }
  console.log('ok convergence: all five Act I choices survive Format 2 response checkpoints, preserving choice, relationships and stale-callback safety');
}

// Ashwater's existing aid choice must not change after the decision was saved,
// even when the player closes the follow-up conversation and resumes the slot.
{
  const { G, V3 } = await imp('core.js'), { createConvergence } = await imp('convergence.js');
  const { value } = await imp('relations.js'), { createSaves } = await imp('saves.js');
  for (const [i, expected] of [[0,[30,12]],[1,[-10,30]]]) {
    const disk = new Map(), ls = { getItem: k => disk.get(k) ?? null, setItem: (k,v) => disk.set(k,v) };
    let slots = createSaves({ls, ships:{kestrel:1}}), writes = 0, pending, interact;
    const list = T.KHARUUN.choice[2], job = {kind:'cv_kharuun',seed:7,i:5};
    G.flags = { convergence: { v:1, done:['cv_arrivals'], picks:{route:'joint'} } };
    G.story = 1; G.zone = 'kharuun'; G.mode = 'foot'; G.player = {alive:true,pos:V3()}; G.credits = 250;
    G.api = { save: () => { writes++; assert.ok(slots.write(1,stow({v:2,story:1,flags:G.flags,credits:G.credits,job}))); } };
    const advance = () => (pending.advance || pending.opts[0].f)();
    const enter = () => {
      const H = { step:(text,o)=>({text,...o,d:{},done:false}), kill:()=>({}),
        converse:(pages,on)=>{pending={text:pages[0][1],advance:on};},
        choose:(who,sub,text,opts)=>{pending={sub,text,opts};}, later:f=>()=>f?.(),
        uiOpen:()=>false, npcMark:()=>({pos:V3(3,0,3)}), off:(p,x,y,z)=>V3().copy(p).add(V3(x,y,z)) };
      const campaign = createConvergence(H), stages = campaign.jobs.cv_kharuun().steps(), s = stages[5];
      assert.equal(stages.length,6,'existing save checkpoint count');
      assert.equal(campaign.jobs.cv_kharuun().reward,500);
      assert.equal(campaign.jobs.cv_kharuun().xp,180);
      s.start(s); s.tick(s,{mount(){},interact:h=>{interact=h;return {remove(){}};}},0);
      G.player.pos.copy(interact.pos);
      assert.equal(interact.label,'Talk to Warden Hadda Roun'); interact.f();
      for(let n=0;pending.sub!=='Your answer stays with this campaign' && pending.text!==list[i][3][0][1] && n<20;n++) advance();
      return s;
    };
    const first=enter();
    assert.equal(pending.sub,'Your answer stays with this campaign');
    const stale = pending.opts[1-i].f;
    pending.opts[i].f();
    assert.equal(pending.text,list[i][3][0][1]);
    assert.deepEqual([value('cv-jorren'),value('cv-hadda')],expected);
    assert.equal(writes,1); assert.ok(!first.done);
    const oldResponse=pending.advance||pending.opts[0].f;
    slots=createSaves({ls,ships:{kestrel:1}});
    const record=slots.read(1); assert.equal(record.v,2); assert.equal(record.job.i,5);
    G.flags=record.flags;
    const resumed=enter();
    assert.equal(pending.text,list[i][3][0][1],'already committed aid choice must resume its outcome');
    const shown=pending;
    stale(); oldResponse(); assert.equal(pending,shown);
    assert.ok(!first.done && !resumed.done);
    for(let n=0;!resumed.done&&n<20;n++) advance();
    assert.ok(resumed.done,'read the outcome and Warden’s next destination guidance');
    assert.equal(C.readConvergence(G.flags).picks.kharuun,list[i][0]);
    assert.deepEqual([value('cv-jorren'),value('cv-hadda')],expected);
    assert.deepEqual(C.readConvergence(G.flags).done,['cv_arrivals']);
    assert.equal(G.credits,250); assert.equal(writes,1);
  }
  console.log('ok convergence: both Ashwater aid choices survive immediate Format 2 restore, with stale callbacks and original rewards unchanged');
}

// New Hope aid: donate once, restore before the response, then settle either
// rescue branch and restore before its answer. Use actual runtime callbacks.
{
  const { G,V3 } = await imp('core.js'), { createConvergence } = await imp('convergence.js');
  const R = await imp('rpg.js'), { value } = await imp('relations.js'), { createSaves } = await imp('saves.js');
  const list=T.MARGIN.choice[2], job={kind:'cv_margin',seed:7,i:6};
  for(const [i,donate,stock] of [[0,true,2],[1,false,2],[1,false,0]]) {
    const disk=new Map(),ls={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
    let slots=createSaves({ls,ships:{kestrel:1}}),writes=0,pending;
    G.flags={convergence:{v:1,done:C.KINDS.slice(0,5),picks:{elyndra:'sealed'}}};
    G.rpg=null; while(R.itemCount('medkit')) R.takeItem('medkit'); if(stock)R.addItem('medkit',stock); const before=R.itemCount('medkit'), align=R.rpgState().align;
    G.story=1; G.zone='habes-orbit'; G.mode='fly'; G.player={alive:true,pos:V3()}; G.credits=250;
    G.api={save:()=>{writes++; assert.ok(slots.write(1,stow({v:2,story:1,flags:G.flags,rpg:R.rpgSave(),credits:G.credits,job})));}};
    const advance=()=> (pending.advance||pending.opts[0].f)();
    const enter=()=>{
      const H={step:(text,o)=>({text,...o,d:{},done:false}),kill:()=>({}),
        converse:(pages,on)=>{pending={text:pages[0][1],advance:on};},choose:(who,sub,text,opts)=>{pending={sub,text,opts};},later:f=>()=>f?.(),uiOpen:()=>false,npcMark:()=>({pos:V3()}),off:(p,x,y,z)=>V3().copy(p).add(V3(x,y,z))};
      const campaign=createConvergence(H), def=campaign.jobs.cv_margin(), stages=def.steps(), s=stages[6];
      assert.equal(stages.length,7); assert.equal(def.reward,700); assert.equal(def.xp,180);
      s.tick(s,{},2);
      for(let n=0;pending.sub!=='Your answer stays with this campaign' && pending.text!==list[i][3][0][1] && n<20;n++) advance();
      return s;
    };
    const restore=()=>{slots=createSaves({ls,ships:{kestrel:1}});const r=slots.read(1);assert.equal(r.job.i,6);G.flags=r.flags;G.rpg=r.rpg;};
    let step=enter(), gift=pending.opts.find(o=>o.t===T.MARGIN.medkit)?.f;
    assert.equal(!!gift,stock>0,'donation neither required nor offered with an empty pack');
    if(donate) {
      gift(); assert.equal(writes,1,'donation saved immediately before its response'); assert.equal(R.itemCount('medkit'),before-1);
      assert.equal(R.rpgState().align,align+3); assert.equal(C.readConvergence(G.flags).reliefGift,true);
      gift(); assert.equal(R.itemCount('medkit'),before-1,'same stale callback cannot consume twice');
      restore(); step=enter(); assert.ok(!pending.opts.some(o=>o.t===T.MARGIN.medkit),'donation cannot reappear after reload');
      gift(); assert.equal(R.itemCount('medkit'),before-1);
    }
    const stale=pending.opts[1-i].f; pending.opts[i].f(); assert.equal(pending.text,list[i][3][0][1]);
    assert.equal(C.readConvergence(G.flags).picks.rescue,list[i][0]); assert.equal(value('cv-brume'),30);
    const oldResponse=pending.advance||pending.opts[0].f;
    restore(); const resumed=enter(); assert.equal(pending.text,list[i][3][0][1],'continue the committed response, never reopen the choice');
    const shown=pending; stale(); gift?.(); oldResponse(); assert.equal(pending,shown); assert.ok(!step.done && !resumed.done);
    for(let n=0;!resumed.done&&n<10;n++)advance(); assert.ok(resumed.done);
    assert.equal(writes,donate?2:1); assert.equal(G.credits,250); assert.equal(value('cv-brume'),30);
    assert.equal(R.itemCount('medkit'),before-(donate?1:0)); assert.equal(R.rpgState().align,align+(donate?3:0));
    assert.deepEqual(C.readConvergence(G.flags).done,C.KINDS.slice(0,5),'no premature completion or reward');
  }
  assert.equal(C.readConvergence({convergence:{v:1,reliefGift:'true'}}).reliefGift,undefined,'bad or absent optional record is ignored');
  console.log('ok convergence: New Hope donation and both rescue choices survive Format 2 reload and stale callbacks');
}

// Zenith's finalized sitting is a real persistent decision, while tentative
// terms may still be renegotiated. Exercise the native head-of-table callback.
{
  const {G,V3}=await imp('core.js'), {createConvergence}=await imp('convergence.js'), {createSaves}=await imp('saves.js');
  const disk=new Map(),ls={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
  let slots=createSaves({ls,ships:{kestrel:1}}),writes=0,pending;
  const job={kind:'cv_table',seed:7,i:2};
  G.flags={convergence:{v:1,done:C.KINDS.slice(0,6),picks:{witness:'public',route:'hearing',kharuun:'families',elyndra:'sealed',chandra:'voices',habes:'crest',rescue:'berth'}}};
  G.story=1; G.zone='space'; G.mode='foot'; G.player={alive:true,pos:V3()}; G.credits=250;
  G.api={save:()=>{writes++; assert.ok(slots.write(1,stow({v:2,story:1,flags:G.flags,credits:G.credits,job})));}};
  const advance=()=> (pending.advance||pending.opts[0].f)();
  const until=pred=>{for(let n=0;!pred()&&n<30;n++)advance();assert.ok(pred(),'reached expected dialogue');};
  const enter=()=>{
    let interact; const mounts=[];
    const H={step:(text,o)=>({text,...o,d:{},done:false}),kill:()=>({}),
      converse:(pages,on)=>{pending={text:pages[0][1],advance:on};},choose:(who,sub,text,opts)=>{pending={sub,text,opts};},later:f=>()=>f?.(),uiOpen:()=>false,npcMark:()=>({pos:V3()}),off:(p,x,y,z)=>V3().copy(p).add(V3(x,y,z))};
    const campaign=createConvergence(H), def=campaign.jobs.cv_table(), stages=def.steps(),s=stages[2];
    assert.equal(stages.length,4); assert.equal(def.reward,500); assert.equal(def.xp,180);
    s.start(s); s.tick(s,{mount:h=>mounts.push(h),interact:h=>{if(h.label==='Open the sitting')interact=h;return {remove(){}};}},0);
    assert.ok(interact); G.player.pos.copy(interact.pos); interact.f(); mounts.forEach(h=>h.remove());
    return s;
  };
  const chooseTerms=i=>{for(const clause of T.TABLE.clauses){until(()=>pending.sub===clause[1]);pending.opts[i].f();} until(()=>/of 5 will sign/.test(pending.sub||''));};
  const step=enter(); chooseTerms(0);
  const tentative={...C.readConvergence(G.flags).picks};
  const firstClose=pending.opts.find(o=>/Close the sitting/.test(o.t)).f;
  pending.opts.find(o=>/Reopen/.test(o.t)).f(); chooseTerms(1);
  const final={...C.readConvergence(G.flags).picks}; assert.notDeepEqual(final,tentative,'all clauses can still be renegotiated before closing');
  assert.equal(writes,0); assert.equal(C.readConvergence(G.flags).tableClosed,undefined);
  const revisedPrompt=pending; firstClose(); assert.equal(pending,revisedPrompt); assert.equal(writes,0,'stale verdict from the prior round cannot close revised terms');
  const staleReopen=pending.opts.find(o=>/Reopen/.test(o.t)).f;
  const close=pending.opts.find(o=>/Close the sitting/.test(o.t)).f;
  close(); assert.equal(writes,1); assert.equal(C.readConvergence(G.flags).tableClosed,true,'save the final decision, not just the tentative clause values');
  assert.ok(!step.done,'saved before the final acknowledgment');
  const staleResponse=pending.advance||pending.opts[0].f;
  slots=createSaves({ls,ships:{kestrel:1}}); const saved=slots.read(1); assert.equal(saved.job.i,2); G.flags=saved.flags;
  const resumed=enter(); assert.ok(/Comptroller Solo/.test(pending.text), 'resume finalized terms and explicit next contact');
  assert.ok(pending.text.includes(`${C.signatories(final).length} of five signed`),'summary reflects actual recorded signatories');
  const now=pending;
  firstClose(); close(); staleReopen(); staleResponse(); assert.equal(pending,now,'stale callbacks cannot reopen or overwrite the restored sitting');
  assert.deepEqual(C.readConvergence(G.flags).picks,final); assert.equal(C.readConvergence(G.flags).tableClosed,true);
  assert.ok(!C.pick(G.flags,'passage',tentative.passage),'closed clauses cannot be overwritten through the existing record API');
  advance(); assert.ok(resumed.done); assert.ok(!step.done); assert.equal(writes,1); assert.equal(G.credits,250);
  assert.deepEqual(C.readConvergence(G.flags).done,C.KINDS.slice(0,6),'no premature campaign completion or reward');
  assert.equal(C.readConvergence({convergence:{v:1,tableClosed:true,picks:{passage:'standing'}}}).tableClosed,undefined,'malformed or premature receipt is ignored');
  console.log('ok convergence: native Zenith verdict renegotiation, finalized Format 2 restore, stale callbacks and no premature reward');
}

// The final arrival dialogue must honor whether thirty evacuees already
// disembarked at Chandra. Exercise the actual Halden contact after Format 2.
{
  const {G,V3}=await imp('core.js'), {createConvergence}=await imp('convergence.js');
  for (const rescue of ['berth','hold',undefined]) {
    G.flags=save({convergence:{v:1,done:C.KINDS.slice(0,7),picks:{witness:'public',...(rescue?{rescue}:{})}}});
    G.story=1; G.zone='city'; G.mode='foot'; G.player={alive:true,pos:V3()}; G.credits=250;
    const before=JSON.stringify(G.flags); let pending,interact;
    G.api={save:()=>assert.fail('reading passenger count cannot save an outcome')};
    const mounts=[];
    const H={step:(text,o)=>({text,...o,d:{},done:false}),kill:()=>({}),
      converse:(pages,on)=>{pending={text:pages[0][1],advance:on};},
      choose:(who,sub,text,opts)=>{pending={sub,text,opts};},later:f=>()=>f?.(),uiOpen:()=>false,
      npcMark:()=>({pos:V3()}),off:(p,x,y,z)=>V3().copy(p).add(V3(x,y,z))};
    const campaign=createConvergence(H), def=campaign.jobs.cv_lane(), stages=def.steps(), s=stages[2];
    assert.equal(stages.length,3); assert.equal(def.reward,1200); assert.equal(def.xp,400);
    s.start(s); s.tick(s,{mount:h=>mounts.push(h),interact:h=>{interact=h;return {remove(){}};}},0);
    assert.equal(interact.label,'Talk to Wedge Antlers'); G.player.pos.copy(interact.pos); interact.f();
    assert.deepEqual(pending.opts.map(o=>o.t),['How many so far?','Would you still have written that first line?']);
    pending.opts[0].f();
    if(rescue==='berth') {
      assert.match(pending.text,/hundred and sixty here/i);
      assert.match(pending.text,/thirty.*Chandra/i);
    } else assert.match(pending.text,/hundred and ninety/i);
    for(let n=0;n<5&&pending.sub!=='This is the ending of the campaign';n++)(pending.advance||pending.opts[0].f)();
    assert.equal(pending.sub,'This is the ending of the campaign');
    assert.deepEqual(pending.opts.slice(0,-1).map(o=>o.t),C.RESOLUTIONS.map(id=>T.LANE.endings[id][0]));
    assert.deepEqual(pending.opts.slice(0,-1).filter(o=>!o.off).map(o=>o.t),C.eligible(C.readConvergence(G.flags).picks).map(id=>T.LANE.endings[id][0]));
    pending.opts.at(-1).f();
    assert.equal(s.done,false); assert.equal(G.credits,250); assert.equal(JSON.stringify(G.flags),before);
    mounts.forEach(h=>h.remove());
  }
  console.log('ok convergence: Halden passenger tally reflects the saved Chandra relief choice, all endings and defer unchanged');
}

// Book I of the Long Lane: two later picks, optional; the people it introduces; and what it never says
{
  const done = [...C.KINDS], old = save({ convergence: { v: 1, heard: true, done, picks: { witness: 'public', rescue: 'hold' }, resolution: 'open' } });
  const rec = C.readConvergence(old);
  assert.deepEqual([rec.done, rec.resolution, rec.picks], [done, 'open', { witness: 'public', rescue: 'hold' }], 'a finished save without the new picks stays finished and clean');
  assert.equal(C.convergenceStatus(old, 1), 'complete'); assert.deepEqual(C.openKinds(old, 1), []);
  for (const w of C.WORLDS) assert.ok(!('lamp' in C.WANTS[w]) && !('sceld' in C.WANTS[w]), 'no signature depends on them');
  assert.ok(T.LANE.lanes.filter(p => C.fits(p[3], rec)).some(p => p[0] === 'Corrin Rael'), 'the last page has words for a save without the lamp pick');
  for (const key of ['lamp', 'sceld']) for (const v of C.PICKS[key]) {
    const flags = { convergence: { v: 1, done: C.KINDS.slice(0, key === 'lamp' ? 5 : 6), picks: {} } };
    assert.ok(C.pick(flags, key, v)); assert.equal(save(flags).convergence.picks[key], v); assert.ok(T.PICK_LOG[key][v] && T.LETTERS[key][v]);
  }
  const words = JSON.stringify(T);
  for (const who of ['Corrin Rael', 'Iva Rael', 'Marshal Oriane Sceld']) assert.ok(words.includes(who), who + ' appears');
  const once = re => (words.match(re) || []).length;
  assert.equal(once(/Marrable/g), 1); assert.equal(once(/someone has to be willing/gi), 1); assert.equal(once(/ask them first/gi), 1);
  const { readFileSync } = await import('node:fs');
  for (const src of [words, ...['convergence', 'convergence-script', 'convergence-state'].map(n => readFileSync(new URL(`../js/${n}.js`, import.meta.url), 'utf8'))]) assert.ok(!/\blull\b/i.test(src), 'the Lull is never named');
  assert.ok(!/—/.test(words), 'no em dashes');
  const long = []; (function walk(v) { if (typeof v === 'string') { if (v.length > 420) long.push(v.slice(0, 60)); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); })({ ...T });
  assert.deepEqual(long, [], 'lines are at most 420 characters');
  console.log('ok convergence: lamp and Sceld picks are optional, old finished saves stay clean, Corrin, Iva and Sceld appear, the Lull is never named');
}

// Both later picks are saved before their aftermath and are not asked twice after a reload
{
  const { G, V3 } = await imp('core.js'), { createConvergence } = await imp('convergence.js');
  const { createSaves } = await imp('saves.js'); await imp('habes.js');
  for (const [key, kind, i, list] of [['lamp', 'cv_margin', 4, T.MARGIN.lamp[2]], ['sceld', 'cv_table', 3, T.TABLE.sceldChoice[2]]]) for (const [n, [value, label, , after]] of list.entries()) {
    const disk = new Map(), ls = { getItem: k => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, v) };
    let slots = createSaves({ ls, ships: { kestrel: 1 } }), writes = 0, pending, interact;
    G.flags = { convergence: { v: 1, done: C.KINDS.slice(0, C.KINDS.indexOf(kind)), picks: {} } };
    G.story = 1; G.zone = key === 'lamp' ? 'habes-orbit' : 'space'; G.mode = key === 'lamp' ? 'fly' : 'foot'; G.veh = {}; G.skip = null; G.player = { alive: true, pos: V3() };
    G.api = { save: () => { writes++; assert.ok(slots.write(1, stow({ v: 2, story: 1, flags: G.flags, credits: 0, job: { kind, seed: 7, i } }))); }, radio() {} };
    const enter = () => {
      const H = { step: (text, o) => ({ text, ...o, d: {}, done: false }), kill: () => ({}), converse: (pages, on) => { pending = { text: pages[0][1], advance: on }; },
        choose: (who, sub, text, opts) => { pending = { sub, text, opts }; }, later: f => () => f?.(), uiOpen: () => false, npcMark: () => ({ pos: V3() }), off: (p, x, y, z) => V3().copy(p).add(V3(x, y, z)) };
      const s = createConvergence(H).jobs[kind]().steps()[i], b = { mount() {}, clear() {}, ships: () => [], interact: h => { if (h.label === 'Talk to Comptroller Solo') interact = h; return { remove() {} }; } };
      pending = null; s.start?.(s);
      if (key === 'lamp') { G.player.pos.copy(s.marker(s).pos); s.tick(s, b, 2); } else { s.tick(s, b, 0); G.player.pos.copy(interact.pos); interact.f(); }
      for (let k = 0; pending.sub !== 'Your answer stays with this campaign' && pending.text !== after[0][1] && k < 30; k++) (pending.advance || pending.opts[0].f)();
      return s;
    };
    enter(); assert.equal(pending.opts[n].t, label); pending.opts[n].f();
    assert.equal(writes, 1); assert.equal(pending.text, after[0][1]);
    slots = createSaves({ ls, ships: { kestrel: 1 } }); G.flags = slots.read(1).flags;
    const s = enter(); assert.equal(pending.text, after[0][1], key + ' is not asked twice'); assert.equal(C.readConvergence(G.flags).picks[key], value);
    for (let k = 0; !s.done && k < 30; k++) (pending.advance || pending.opts[0].f)();
    assert.ok(s.done); assert.equal(writes, 1);
  }
  console.log('ok convergence: lamp and Sceld answers survive a Format 2 reload');
}
