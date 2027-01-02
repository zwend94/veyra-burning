// The five side quests of quests.js, one per run, played through input: node tests/quests.cjs heist|rescue|investigation|escort|rivalry
const QUESTS = {
  heist: { at: 'deeps', giver: 'lusk', ask: 'assessor', got: 'sold|burned', want: 'burned', prices: ['ngozi', 'trader', 'moth', 'vessa', 'lusk', 'cobb'].map(t => [t, '*', .9]) },
  rescue: { at: 'deeps', giver: 'ferrin', ask: 'look worried', want: 'den', prices: [['lusk', '*', 1.2]] },
  investigation: { at: 'canopy', giver: 'marsh', ask: 'wrong with the clinic', want: 'exposed', prices: [['ngozi', 'medgel', .8]] },
  escort: { at: 'glass', giver: 'ngozi', ask: 'long face', want: 'hungry', prices: [['moth', 'saltroot', .8], ['vessa', 'saltroot', .8]] },
  rivalry: { at: 'canopy', giver: 'jinx', ask: 'best runs', want: 'partner', prices: [['cobb', 'lumen', .85]] },
};
const name = process.argv[2] || 'heist', covered = process.argv.includes('--covered'), phone = process.argv.includes('--phone');
const Q = covered && name==='investigation' ? {...QUESTS.investigation,want:'covered',prices:[['ngozi','medgel',1.15]]} : QUESTS[name];
if (!Q) { console.log('which quest? ' + Object.keys(QUESTS).join(' | ')); process.exit(1); }

require('./lib.cjs').run(async p => {
  if(phone) await p.addScriptTag({path:require('path').join(__dirname,'touchbot.js')});
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async at => {
    const { G, P } = VB, pilot = await PILOT; pilot.T.careful = true; const { lineClear } = await import('/js/world.js'), V = P.pos.constructor;
    G.story = 99; VB.missions.start(); G.joined = true; G.credits = 500; for (const k of ['met_blade', 'met_hush']) G.flags[k] = 1; VB.spawnAt(at);
    const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '', flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const run = s => { for (let i = 0; i < s * 30; i++) { if (!G.frozen) VB.step(1 / 30); } };
    const mark = () => VB.missions.markers().find(m => m.kind === 'job');
    const free = () => { for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyC', 'Space', 'ShiftLeft']) B.key(k, false); B.mouse(0, false); };
    window.H = { run, prompt, mark, free, fares:[],
      // walk to a surface point until the prompt matches, then press E
      async use(at, re, max = 90) {
        await pilot.walk(() => at, () => re.test(prompt()) && Math.hypot(P.pos.x - at.x, P.pos.z - at.z) < 4, max);
        if (!re.test(prompt())) return false; B.key('KeyW', false); B.tap('KeyE'); run(.1); await wait(250); run(.2); return true;
      },
      // the same, at wherever the job's marker points; another district is reached by sky-taxi from the map, as a player would
      async go(re, max) { const m = mark(); if (!m) return false; const there = G.api.placeAt(m.pos); if (there && G.mode === 'foot' && G.api.placeAt(P.pos) !== there) { const before=G.credits,from=G.api.placeAt(P.pos)?.id??null,travelled=await pilot.travel(there.name); run(.5); H.fares.push({from,to:there.id,travelled,debit:before-G.credits,arrived:G.api.placeAt(P.pos)?.id??null}); } return H.use({ x: m.pos.x, y: m.pos.y, z: m.pos.z }, re, max); },
      // options stay hidden until the speech is paged to its end (no typing animation in tests)
      async click(re) {
        await wait(250); for (let i = 0; i < 12; i++) { const n = [...document.querySelectorAll('button.next')].find(b => b.offsetParent); if (!n) break; n.click(); await wait(60); }
        const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && re.test((b.querySelector('.tx') || b).textContent)); if (!b) return false; b.click(); await wait(250); run(.2); return true; },
      async optionLabels() {
        await wait(250);
        for (let i=0;i<12;i++) { const n=[...document.querySelectorAll('button.next')].find(b=>b.offsetParent); if(!n)break; n.click(); await wait(60); }
        return [...document.querySelectorAll('.talk .opts button')].filter(b=>b.offsetParent&&!b.disabled).map(b=>(b.querySelector('.tx')||b).textContent.trim());
      },
      async talkOut() { for (let i = 0; i < 12 && VB.ui.isOpen(); i++) { B.tap('KeyE'); await wait(250); run(.1); } },
      npc: id => { const n = G.npcs[id]; return { x: n.pos.x, y: n.pos.y, z: n.pos.z }; },
      async job(id, ask) { if (!(await H.use(H.npc(id), new RegExp('Talk to.*' + id, 'i')))) return 'no prompt'; if (!(await H.click(ask))) return 'no offer'; if (!(await H.click(/Take the job/))) return 'not taken'; run(.5); return VB.missions.jobTitle(); },
      async board() {
        const v = G.vehicles.find(v => v.owned && v.zone === G.zone); if (!v) return false;
        await pilot.walk(() => ({ x: v.pos.x, y: v.pos.y - v.D.rest, z: v.pos.z }), () => /Board/.test(prompt()), 90);
        free(); B.tap('KeyE'); run(1); return G.mode === 'fly';
      },
      // fly until `over`: shoot the nearest pirate, or else stay with the marker
      async flight(over, max = 300) {
        for (let t = 0, i = 0; t < max && !over(); t += .1, i++) {
          const v = G.veh; if (!v || !P.alive) break; if (VB.ui.isOpen()) await H.talkOut();
          const fwd = new V(0, 0, -1).applyQuaternion(v.q), e = G.ents.filter(e => e.alive && e.kind === 'ship' && e.faction === 'pirate').sort((a, b) => a.pos.distanceTo(v.pos) - b.pos.distanceTo(v.pos))[0];
          const to = (e?.pos || mark()?.pos)?.clone(); if (!to) break;
          const D = to.distanceTo(v.pos); if (e?.vel) to.addScaledVector(e.vel.clone().sub(v.vel), D / 950);
          if (v.pos.y < 540 && flat(v.pos, to) > 60) to.y = Math.max(to.y, v.pos.y + 200); // clear the roofs first
          B.flyTo(to, D < 140 ? .3 : D < 220 ? .5 : .9); B.key('ShiftLeft', D > 700);
          B.mouse(0, !!e && D < 1100 && !v.over && fwd.dot(e.pos.clone().sub(v.pos).normalize()) > .975 && lineClear(v.pos, e.pos));
          run(.1); if (!(i % 20)) await wait(0);
        }
        free(); return !!over();
      },
      async land(id, max = 240) {
        const pl = G.places.find(q => q.id === id), c = pl.pos;
        for (let t = 0, i = 0; t < max && G.mode === 'fly'; t += .1, i++) {
          const v = G.veh, pads = pl.pads.map(q => new V(q.x ?? q[0], q.y ?? q[1], q.z ?? q[2])).sort((a, b) => flat(a, c) - flat(b, c)), at = pads[0], hz = flat(v.pos, at), up = v.pos.y - at.y;
          if (/Land|Set down/.test(prompt()) && hz < 60 && v.vel.length() < 40) { free(); B.tap('KeyE'); run(4); await wait(50); continue; }
          const to = at.clone(); if (hz > 500) to.y = up > hz * .6 ? at.y + 200 : Math.max(at.y + 160, Math.min(v.pos.y + 200, 620)); else to.y += hz < 120 ? 24 : 60;
          if (hz < 24 && up < 260) { B.key('KeyW', false); B.key('ShiftLeft', false); B.key('KeyS', true); B.key('KeyC', true); }
          else { B.key('KeyC', false); B.key('KeyS', false); const L = v.pos.distanceTo(to); B.flyTo(to, L < 60 ? .07 : L < 350 ? .16 : L < 900 ? .5 : .9); B.key('ShiftLeft', L > 1500); }
          run(.1); if (!(i % 20)) await wait(0);
        }
        free(); run(1); return G.mode === 'foot';
      },
    };
  }, Q.at);

  const title = await p.go(({ giver, ask }) => H.job(giver, new RegExp(ask, 'i')), Q);
  p.ok(title && !/^no/.test(title), `${Q.giver} offers the job and it is taken (${title})`);
  const investigationPay=name==='investigation'?await p.go(async covered=>{const {G}=VB,F=await import('/js/factions.js'),reward=Math.round((320+1400*.08)*(1+Math.min(G.rep,60)/100)/5)*5;return {before:G.credits,due:reward+(covered?Math.round(reward*.6):0)+(!F.members().length?F.jobBonus(reward):0)+(G.flags.tip?Math.round(reward*.05):0)}} ,covered):null;

  const PLAY = {
    heist: async () => {
      const a = await H.go(/Peer into/) && await H.click(/Cut the lamps/);
      const cords = [await H.go(/lamp cord/), await H.go(/lamp cord/)]; H.run(.5);
      const lift = await H.go(/strongroom/i), put = await H.go(/Set down the ledgers/), chose = await H.click(/Burn them/); await H.talkOut();
      return { a, cords, lift, put, chose };
    },
    rescue: async () => {
      const rap = await H.go(/Rap on/); await H.talkOut();
      const chalk = await H.go(/chalk board/), chose = await H.click(/west cock/); await H.talkOut();
      const hauled = [await H.go(/Haul open/), await H.go(/Haul open/)]; H.run(.5);
      const told = await H.go(/Report to Ferrin/); await H.talkOut();
      return { rap, chalk, chose, hauled, told };
    },
    investigation: async covered => {
      const asked = [];
      for (let i = 0; i < 3; i++) { asked.push(await H.go(/Question/)); await H.talkOut(); H.run(.3); }
      const crate = await H.go(/crate/); await H.talkOut();
      const named = await H.go(/Name the culprit/) && await H.click(/It was Anse/); await H.talkOut();
      const fate = await H.go(/fate/), beforeTurn=VB.G.credits;
      const chose = await H.click(covered?/Cover it up, for a fee/:/Tell the whole ward/); await H.talkOut(); H.run(1);
      return { asked, crate, named, fate, chose,beforeTurn,afterTurn:VB.G.credits,fares:H.fares.slice() };
    },
    escort: async () => {
      const boarded = await H.board(), arrived = await H.flight(() => /Set down at Halden/.test(VB.missions.jobObjective()?.text || '') || !VB.missions.jobTitle(), 400);
      const landed = await H.land('halden'), told = await H.go(/unloaders/), chose = await H.click(/soup line/); await H.talkOut();
      return { boarded, arrived, landed, told, chose };
    },
    rivalry: async () => {
      const text = () => VB.missions.jobObjective()?.text || '';
      const boarded = await H.board(), tagged = await H.flight(() => /settled/.test(text()), 240);
      const beaten = await H.flight(() => /Set down/.test(text()) || !VB.missions.jobTitle(), 300);
      const landed = await H.land('glass'), where = VB.G.api.placeAt(H.mark()?.pos || VB.P.pos)?.id, met = await H.go(/Face Vantry/), chose = await H.click(/split the runs/); await H.talkOut();
      return { boarded, tagged, beaten, landed, where, met, chose };
    },
  };
  const played = await p.go(PLAY[name],name==='investigation'?covered:undefined);
  if (name === 'rivalry') p.ok(played.where === 'glass', `Vantry is met where the player was told to set down (${played.where})`);
  if (name === 'escort' || name === 'rivalry') await p.go(() => ({ obj: VB.missions.jobObjective(), mode: VB.G.mode, hull: VB.G.veh?.hull }));

  const end = await p.go(n => { H.run(1); VB.G.api.save(); return { left: VB.missions.jobTitle(), flag: VB.G.flags.quests?.[n], prices: JSON.stringify(VB.G.flags.econ?.lasting || {}), saved: JSON.parse(localStorage.getItem('veyra-burning-2-slot1') || '{}').flags?.quests?.[n] }; }, name);
  p.ok(!end.left && end.flag === Q.want, `every step is played and the choice recorded ${JSON.stringify(played)}`);
  p.ok(end.saved === Q.want, 'the save remembers it');
  const gift = { heist: 'founding_coin', rescue: 'mag_boots', investigation: 'saint_coil', escort: 'cargo_net', rivalry: 'leapers' }[name];
  const got = await p.go(async id => { const R = await import('/js/rpg.js'); return R.itemCount(id) + R.rpgState().inventory.filter(i => i.id === id).length; }, gift);
  p.ok(got === 1, `the job leaves its keepsake, once: ${got} ${gift}`);
  const moved = Object.values(JSON.parse(end.prices)).map(x => `${x.who} ${x.good} ${x.mul}`).sort().join(', '), due = Q.prices.map(x => x.join(' ')).sort().join(', '); p.ok(moved === due, `the choice moves exactly its prices for good (${moved})`);
  // both flying quests end a district away from their giver, so go back to ask: by sky-taxi, since this helper's flying is not under test
  const home = { escort: 'glass', rivalry: 'canopy' }[name];
  if (home) p.ok(await p.go(async id => { const pilot = await PILOT; await pilot.travel(VB.G.api.place(id).name); H.run(1); return VB.G.mode === 'foot' && VB.G.api.placeAt(VB.P.pos)?.id === id; }, home), `went back to ${home}`);
  const again = await p.go(async ({ giver, ask, want, name }) => {
    if (VB.G.mode !== 'foot' || !(await H.use(H.npc(giver), new RegExp('Talk to.*' + giver, 'i')))) return { talked: false };
    const {OFFER,AFTER}=await import('/js/quest-lines.js');
    const labels=await H.optionLabels(), offer=OFFER['quest_'+name][1], after=AFTER[name][2][want][0];
    const credits=VB.G.credits, flag=VB.G.flags.quests?.[name];
    // Earned recap cinematics can use the quest title and contain the same
    // token as the initial offer. Inspect actual visible exact options;
    // do not click a legitimate recap as if it were an offer.
    const offered=labels.includes(offer), outcome=labels.includes(after);
    const recap=labels.find(label=>label.startsWith('View story scene:')&&new RegExp(ask,'i').test(label))||null;
    await H.click(/^Leave$/);
    return {talked:true,offered,outcome,recap,labels,running:VB.missions.jobTitle(),unchanged:credits===VB.G.credits&&flag===VB.G.flags.quests?.[name]};
  }, {...Q,name});
  p.ok(again.talked && !again.offered && again.outcome && !again.running && again.unchanged, 'the giver remembers the outcome and does not offer or pay it again');
  if(name==='heist') p.ok(!!again.recap,'earned assessor story scene remains available without replaying the quest');
  p.ok(await p.evaluate(() => VB.P.alive && !VB.G.journal?.stats.deaths), 'the player lived through it without a health refill');
  if(name==='investigation'){
    const completed=await p.go(()=>({credits:VB.G.credits,used:B.used??null,blocked:B.blocked??null}));
    const paid=played.afterTurn-played.beforeTurn,fares=played.fares.reduce((n,f)=>n+f.debit,0);
    p.ok(played.fate&&played.chose&&paid===investigationPay.due,'exact existing investigation payout immediately around actual choice: '+JSON.stringify({paid,beforeTurn:played.beforeTurn,afterTurn:played.afterTurn,due:investigationPay.due}));
    p.ok(played.fares.every(f=>f.travelled&&f.debit===40&&f.arrived===f.to),'each ordinary map taxi charged its existing exact 40-credit fare: '+JSON.stringify(played.fares));
    p.ok(played.beforeTurn===investigationPay.before-fares&&completed.credits===investigationPay.before+investigationPay.due-fares,'whole-route net ledger reconciles all actual travel charges plus one exact payout: '+JSON.stringify({actual:completed.credits-investigationPay.before,fares,...investigationPay}));
    if(phone)p.ok(completed.used?.stick>0&&completed.used?.act>0,'coarse touch stick and Use were exercised: '+JSON.stringify(completed.used));
    await p.shot('quest-investigation-'+Q.want+(phone?'-touch':'-desktop'));
    await p.evaluate(()=>VB.G.api.save());await p.reload();
    await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
    await p.getByRole('button',{name:'Continue',exact:true}).waitFor({timeout:15000});
    if(phone)await p.getByRole('button',{name:'Continue',exact:true}).tap();else await p.getByRole('button',{name:'Continue',exact:true}).click();
    await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:15000});await p.sim(.4);
    const restored=await p.go(async()=>{const R=await import('/js/rpg.js'),j=VB.missions.journal();return {credits:VB.G.credits,flag:VB.G.flags.quests?.investigation,prices:JSON.stringify(VB.G.flags.econ?.lasting||{}),gift:R.itemCount('saint_coil')+R.rpgState().inventory.filter(i=>i.id==='saint_coil').length,offered:j.available.some(x=>x.id==='offer:quest_investigation'),completed:j.completed.some(x=>x.id==='done:quest_investigation'),running:VB.missions.jobKind()}});
    p.ok(restored.credits===completed.credits&&restored.flag===Q.want&&restored.prices===end.prices&&restored.gift===1&&!restored.offered&&restored.completed&&!restored.running,'ordinary Continue preserves exact reward, one keepsake, selected outcome and market consequences; job remains finished');
  }else await p.shot('quest-' + name);
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e => { console.log(e); process.exit(1); });
