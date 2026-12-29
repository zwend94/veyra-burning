// Historical controlled lifecycle fixture: dialogues, branching, damage/reload/ending.
// Positions and health are explicit test setup; not ordinary full-combat acceptance.
const low=process.argv.includes('low');
require('./lib.cjs').run(async p => {
  const boot = () => p.evaluate(async () => { window.WRIT_POS=(await import('/js/open-muster.js')).POS; window.W = {
    wait: ms => new Promise(r => setTimeout(r, ms)), run(s) { for (let i = 0; i < s * 30; i++) { const P = VB.G.player; P.hp = P.maxHp; if (VB.G.veh) VB.G.veh.hull = VB.G.veh.hullMax; if (!VB.G.frozen) VB.step(1 / 30); } },
    async click(re) { for (let i = 0; i < 20; i++) { const b = [...document.querySelectorAll('.talk button.opt')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await W.wait(120); W.run(.1); return b.innerText.replace(/\s+/g, ' '); } const next = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent), all = [...document.querySelectorAll('.talk button.opt')].filter(b => b.offsetParent); (next || (all.length === 1 && all[0]))?.click?.(); await W.wait(100); } return null; },
    // read a conversation to its end
    async read() { for (let i = 0; i < 20; i++) { const all = [...document.querySelectorAll('.talk button.opt')].filter(b => b.offsetParent), next = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent); const b = next || (all.length === 1 && all[0]); if (!b) return; b.click(); await W.wait(120); W.run(.1); } },
    use(re) { const h = VB.G.handles.find(h => re.test(typeof h.label === 'function' ? h.label() : h.label || '') && h.zone === VB.G.zone); if (h) h.f(); return !!h; },
    near(re, d = 2) { const h = VB.G.handles.find(h => re.test(typeof h.label === 'function' ? h.label() : h.label || '')); if (h) { const P = VB.G.player; P.body.p.set(h.pos.x, h.pos.y - .5, h.pos.z + d); P.body.v.set(0, 0, 0); P.pos.copy(P.body.p); P.pos.y += 1.1; } return !!h; },
    obj: () => { const q = VB.missions.jobObjective(); return q && `${q.title}: ${q.text}${q.sub ? ' [' + q.sub + ']' : ''}`; },
    m: () => VB.G.flags.road.muster || {} }; });
  await boot();
  await p.evaluate(low=>{window.MUSTER_LOW=low},low);
  const start = await p.evaluate(async () => {
    const { G, missions } = VB, o = {}; if(window.MUSTER_LOW)G.quality=0; G.story = 2; G.joined = true; G.credits = 3000; G.flags.road = { heard: 1, way: 'fee', got: 1, kept: 'room', end: 'well' }; VB.spawnAt('glass'); missions.start(); W.run(48);
    o.heard = !!W.m().heard; missions.talkTo('ngozi'); await W.wait(200); o.ask = await W.click(/warship/); o.go = await W.click(/deal with it/); W.run(1); o.obj = W.obj();
    VB.spawnAt('halden'); W.run(.2); VB.enter(G.vehicles.find(v => v.type === G.ship)); VB.setZone('space'); W.run(.2);
    G.veh.pos.set(WRIT_POS.lane[0], WRIT_POS.lane[1]+90, WRIT_POS.lane[2]+550); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; G.veh.q.identity(); W.run(2); await W.wait(200); o.writ = !!G.places.find(q => q.id === 'writ'); return o;
  });
  p.ok(start.heard && start.ask && start.go && /warship/.test(start.obj) && start.writ, `the Court closes the lane and the ship is there ${JSON.stringify(start)}`);
  await p.shot('muster-writ');
  const table = await p.evaluate(async () => {
    const { G, missions } = VB, o = {}; await W.read(); W.run(.5); o.gather = W.obj();
    missions.talkTo('varro'); await W.wait(200); o.v = await W.click(/About the Writ/); o.v2 = await W.click(/gladly|first claim/); await W.wait(150); await W.read();
    missions.talkTo('hale'); await W.wait(200); o.h = await W.click(/About the Writ/); o.h2 = await W.click(/gladly/); await W.wait(150); await W.read();
    VB.spawnAt('ashwater'); await W.wait(600); W.run(1); o.near = W.near(/Roun about/); W.run(.3); o.d = W.use(/Roun about/); await W.wait(200); o.d2 = await W.click(/gladly/); await W.wait(150); await W.read(); o.ans = W.m().ans;
    VB.spawnAt('cinder'); await W.wait(600); W.run(1); o.zone = G.zone; o.t = W.near(/call the muster/, 2.6); W.run(.3); o.table = W.use(/call the muster/); W.run(.3); o.obj = W.obj();
    W.run(1.5); await W.wait(200); return o;
  });
  p.ok(table.ans?.varro === 'yes' && table.ans.hale === 'yes' && table.ans.hadda === 'yes' && table.table && /Sit down/.test(table.obj), `three answered and the table is called ${JSON.stringify(table)}`);
  await p.shot('muster-table');
  const up = await p.evaluate(async () => {
    const { G, missions } = VB, o = {}; o.tell = await W.click(/Tell her/); W.run(1); o.ready = !!W.m().ready; o.done = !missions.jobTitle();
    missions.talkTo('ngozi'); await W.wait(200); o.bridge = await W.click(/Go up against/); o.go = await W.click(/Go now/); W.run(.5); o.obj = W.obj();
    VB.spawnAt('halden'); W.run(.2); VB.enter(G.vehicles.find(v => v.type === G.ship)); VB.setZone('space'); W.run(.2);
    G.veh.pos.set(WRIT_POS.lane[0], WRIT_POS.lane[1]+70, WRIT_POS.lane[2]+950); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; G.veh.q.identity(); W.run(4);
    o.ships = G.ents.filter(e => e.alive && e.kind === 'ship').length; o.subs = G.ents.filter(e => e.alive && e.capId === 'writ').map(e => e.name); o.fight = W.obj(); return o;
  });
  p.ok(up.ready && up.done && up.go && up.ships <= 14 && up.subs.length === 1 && /screen/.test(up.fight), `the fight is on, with her guns switched off ${JSON.stringify(up)}`);
  await p.shot('muster-battle');
  const broke = await p.evaluate(async () => {
    const { G } = VB, o = {}; const foes = () => G.ents.filter(e => e.alive && e.kind === 'ship' && /^Writ /.test(e.name));
    for (let i = 0; i < 40 && foes().length; i++) { for (const e of foes()) e.hit(200, G.player); W.run(.2); }
    const d = G.ents.find(e => e.capId === 'writ' && e.type === 'gen'); o.drive = !!d; for (let i = 0; i < 20 && d.alive; i++) { d.hit(40, G.player); W.run(.1); }
    W.run(1); o.broken = !!W.m().broken; o.obj = W.obj(); G.api.save(); return o;
  });
  p.ok(broke.drive && broke.broken && /bay/.test(broke.obj), `the drive goes and she is open to board ${JSON.stringify(broke)}`);
  if(!broke.drive||!broke.broken||!/bay/.test(broke.obj))throw new Error('Writ completion was not earned; stop before dependent recovery fixtures');
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); await boot();await p.evaluate(low=>{if(low)VB.G.quality=0},low);
  const in_ = await p.evaluate(async () => {
    const { G } = VB, o = {}; W.run(.5); o.obj = W.obj(); o.broken = !!W.m().broken; G.flags.crew = { who: 'deke' };
    // This lifecycle case uses declared position fixtures. Put the on-foot
    // player at a real public orbital berth, not city coordinates in space
    // (which triggers ordinary orbital fall/recovery during these frames).
    VB.spawnAt('cinder','space'); W.run(1.5); await W.wait(1500); W.run(1); o.publicBerth=G.zone==='space'&&G.mode==='foot'&&G.api.dockedAt()==='cinder'; o.writ = !!G.places.find(q => q.id === 'writ');
    if(!o.publicBerth||!o.writ)return o;
    VB.spawnAt('writ', 'space'); await W.wait(600); W.run(2); o.docked = G.api.dockedAt(); o.troops = G.ents.filter(e => e.alive && e.kind === 'troop').map(e => e.name); o.obj2 = W.obj(); return o;
  });
  p.ok(/bay/.test(in_.obj) && in_.broken && in_.publicBerth && in_.writ && in_.docked === 'writ' && in_.troops?.includes('Captain Orrin') && in_.troops.length <= 8, `a reload keeps the job, and the deck is manned ${JSON.stringify(in_)}`);
  if(!/bay/.test(in_.obj)||!in_.broken||!in_.publicBerth||!in_.writ||in_.docked!=='writ'||!in_.troops?.includes('Captain Orrin'))throw new Error('Writ recovery did not establish the next checkpoint; stop before dependent dialogue fixtures');
  await p.shot('muster-bay');
  const fight = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; o.lock = W.near(/water lock/, 1.5); W.run(.3); o.through = W.use(/water lock/); W.run(.6); await W.wait(200);
    const c = G.ents.find(e => e.name === 'Captain Orrin'),pl = G.places.find(q=>q.id==='writ'),{deck}=await import('/js/open-muster.js');
    o.shortcutDistance=P.pos.distanceTo(c.pos);
    // Historical controlled positional fixture: the intended water lock leads
    // to the far side of the cabin, NOT directly within her 17m parley radius.
    // Use the previously verified unobstructed actual native cabin floor.
    const contact=deck(pl,0,-92);P.body.p.set(contact.x,contact.y,contact.z);P.body.v.set(0,0,0);P.pos.set(contact.x,contact.y+1.1,contact.z);W.run(.6);await W.wait(200);
    o.approached=G.api.dockedAt()==='writ'&&P.pos.distanceTo(c.pos)<17;
    o.dialog=document.querySelector('.talk')?.getAttribute('aria-label');
    o.draw = await W.click(/Draw/); W.run(.5); o.y = [P.pos.x, P.pos.y, P.pos.z].map(Math.round); o.c = [c.pos.x, c.pos.y, c.pos.z].map(Math.round);
    P.camYaw = Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z); W.run(2); o.hp = G.player.hp; return o;
  });
  p.ok(fight.lock&&fight.through&&fight.shortcutDistance>17&&fight.approached&&fight.dialog==='Captain Orrin'&&!!fight.draw,`declared cabin fixture follows the real water lock and reaches the authored captain dialogue ${JSON.stringify(fight)}`);
  if(!fight.approached||!fight.draw)throw new Error('Writ controlled cabin fixture failed before the authored choice');
  await p.shot('muster-boarding');
  const won = await p.evaluate(async () => {
    const { G } = VB, c = G.ents.find(e => e.name === 'Captain Orrin'), o = {};
    for (let i = 0; i < 40 && !W.m().taken; i++) { c.hit(40, G.player); W.run(.2); }
    o.taken = !!W.m().taken; o.alive = c.alive && c.hull > 0; W.run(2); o.obj = W.obj(); o.near = W.near(/Decide about/, 2.2); W.run(.4); await W.wait(200); return o;
  });
  p.ok(fight.draw && won.taken && won.alive && /Decide/.test(won.obj), `beaten, not killed ${JSON.stringify({ fight, won })}`);
  const end = await p.evaluate(async () => {
    const { G, missions } = VB, o = { was: G.credits }; o.pick = await W.click(/holds/); W.run(2.5); await W.wait(200); o.first = document.querySelector('.talk')?.innerText.slice(0, 120); await W.read(); W.run(1);
    o.title = missions.jobTitle(); o.m = W.m(); o.got = G.credits - o.was; o.mod = G.mods.includes('deflector'); W.run(1); o.aboard = G.api.dockedAt(); G.api.save(); return o;
  });
  p.ok(end.pick && !end.title && end.m.end === 'holds' && end.got >= 1500 && end.mod && end.aboard === 'writ', `the holds are opened, paid once, and the deck is still there ${JSON.stringify(end)}`);
  await p.shot('muster-after');
}).catch(e => { console.log(e); process.exit(1); });
