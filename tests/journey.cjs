// The connected errand, start to finish through input: talk to Odessa, buy supplies, paint the ship, fly to the Tether Spire, climb into orbit,
// clear and light the buoy, go home, be paid, and find it all still there after a reload. One reload also happens half way.
const path = require('path'), secs = +process.argv[2] || 400; // each flight may take secs x 400 or 500 ms of real time; 1500 s of game time is the limit that judges
require('./lib.cjs').run(async p => {
  const pilot = () => p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  const helpers = () => p.evaluate(() => {
    B.mk = () => VB.missions.markers().find(m => m.kind === 'job'); B.obj = () => { const q = VB.missions.jobObjective(); return q ? q.text + (q.sub ? ' [' + q.sub + ']' : '') : 'No errand'; };
    const wait = ms => new Promise(r => setTimeout(r, ms)), run = s => { for (let i = 0; i < s * 30; i++) if (!VB.G.frozen) VB.step(1 / 30); }, prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
    window.H = { wait, run, prompt,
      async to(at, re) { const q = await PILOT; await q.walk(() => at, () => re.test(prompt()), 90); if (!re.test(prompt())) return false; for (const k of ['KeyW', 'ShiftLeft']) B.key(k, false); B.tap('KeyE'); run(.1); await wait(250); return true; },
      async click(re) { for (let i = 0; i < 12; i++) { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await wait(220); if (!VB.G.frozen) run(.1); return true; } const n = document.querySelector('.talk button.next'); if (n?.offsetParent) n.click(); await wait(80); } return false; },   // speech is typed out by animation frames, which are off here: press Next
      async out() { for (let i = 0; i < 14 && VB.ui.isOpen(); i++) { const l = [...document.querySelectorAll('button')].find(b => b.offsetParent && /^\W*\d?\W*Leave/.test(b.innerText)); l ? l.click() : B.tap('KeyE'); await wait(220); run(.1); } } };
  });
  await p.evaluate(() => { const { G } = VB; G.story = 99; G.flags.flown = 1; G.credits = 600; VB.spawnAt('halden'); VB.missions.start(); }); await pilot(); await helpers();

  const start = await p.evaluate(async () => { const o = { cr: VB.G.credits }; o.met = await H.to(VB.G.npcs.odessa.pos, /Odessa/); o.asked = await H.click(/gone dark/); for (let i = 0; i < 8 && !VB.missions.jobTitle(); i++) { B.tap('KeyE'); await H.wait(230); H.run(.1); } o.title = VB.missions.jobTitle(); o.advance = VB.G.credits - o.cr; return o; });
  p.ok(start.title === 'A Light for the Long Way' && start.advance === 350, `Odessa gives the errand ${JSON.stringify(start)}`);
  const kit = await p.evaluate(async () => { const o = { was: B.obj() }; await H.out(); o.met = await H.to(VB.G.npcs.odessa.pos, /Odessa/); o.gear = await H.click(/Browse wares/); await H.wait(400); o.cr = VB.G.credits; document.querySelector('.sheeted [data-k="row-repair_kit"]')?.click(); await H.wait(150); const buy = document.querySelector('.sheeted [data-k="do-buy"]'); o.buy = !!buy; buy?.click(); await H.wait(150); document.querySelector('.sheeted [data-k="close"]')?.click(); await H.wait(300); H.run(.2); await H.out(); H.run(.5); o.paid = o.cr - VB.G.credits; o.now = B.obj(); return o; });
  p.ok(kit.buy && kit.paid > 0 && kit.paid < 200 && /hangar/i.test(kit.now), `supplies bought from her shop ${JSON.stringify(kit)}`);
  const ship = await p.evaluate(async () => {
    const { G } = VB, o = { was: JSON.stringify(G.fleet) }; o.open = await H.to(B.mk().pos, /hangar/i); o.sheet = !!document.querySelector('.sheeted'); o.page = await H.click(/^Paint/); await H.wait(200);
    const sw = [...document.querySelectorAll('.sheeted button.scheme')].filter(b => b.offsetParent && b.getAttribute('aria-pressed') === 'false' && !b.disabled); o.schemes = sw.length; sw[2]?.click(); await H.wait(150); o.apply = await H.click(/^Apply/); o.painted = JSON.stringify(G.fleet) !== o.was; document.querySelector('.sheeted [data-k="close"]')?.click(); await H.wait(300); H.run(.5); o.now = B.obj(); o.frozen = G.frozen; return o;
  });
  p.ok(ship.painted && /Tether Spire/.test(ship.now) && !ship.frozen, `the ship is painted and the hangar step ends ${JSON.stringify(ship)}`); await p.shot('journey-ready');

  const play = (over, ms) => p.evaluate(async ([over, ms]) => (await PILOT).play(0, ms, 1500, new Function('return ' + over)), [over, ms]);
  const tell = r => { for (const l of r.log) console.log(`  ${String(l.s).padStart(4)}s  ${l.step}  (hp ${l.hp}, deaths ${l.deaths})`); if (!r.done) console.log('STOPPED AT', JSON.stringify(r.now), JSON.stringify((r.stalls || []).slice(-3))); return r.done; };
  p.ok(tell(await play('VB.G.flags.trip?.at >= 3', secs * 400)), 'flown to the Tether Spire and Vane spoken to'); await p.shot('journey-spire');

  // half way: a reload keeps the step, the lamp and the paint
  const mid = await p.evaluate(() => { VB.G.api.save(); return { at: VB.G.flags.trip?.at, fleet: JSON.stringify(VB.G.fleet) }; }); const reload = async () => { await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); };
  await reload(); const bot = path.join(__dirname, 'bot.js'); if (!(await p.evaluate(() => !!window.B))) await p.addScriptTag({ path: bot }); await pilot(); await helpers();
  const after = await p.evaluate(async () => { const R = await import('/js/rpg.js'); H.run(.3); return { at: VB.G.flags.trip?.at, fleet: JSON.stringify(VB.G.fleet), lamp: R.itemCount('beacon_lamp'), title: VB.missions.jobTitle() }; });
  p.ok(after.at === mid.at && after.fleet === mid.fleet && after.lamp === 1 && !!after.title, `a reload half way keeps the errand ${JSON.stringify(after)}`);

  p.ok(tell(await play('VB.G.flags.trip?.lit === 1', secs * 500)), 'through the atmosphere, scrappers beaten, buoy lit'); await p.evaluate(() => { for (let i = 0; i < 20; i++) VB.step(1 / 30); VB.draw(); }); await p.shot('journey-buoy');
  const cr = await p.evaluate(() => VB.G.credits); p.ok(tell(await play('VB.G.flags.trip?.done === 1', secs * 500)), 'home to Halden and Odessa');
  const end = await p.evaluate(async cr => { const R = await import('/js/rpg.js'); await H.wait(200); return { paid: VB.G.credits - cr, title: VB.missions.jobTitle(), lamp: R.itemCount('beacon_lamp'), xp: R.rpgState().xp, level: R.rpgState().level, credits: VB.G.credits, zone: VB.G.zone }; }, cr);
  p.ok(end.paid >= 1100 && !end.title && !end.lamp && end.zone === 'city', `paid, and the errand is over ${JSON.stringify(end)}`); await p.shot('journey-home');
  await p.evaluate(() => VB.G.api.save()); await reload();
  const last = await p.evaluate(async () => { const R = await import('/js/rpg.js'), J = await import('/js/journey.js'); return { trip: VB.G.flags.trip, credits: VB.G.credits, xp: R.rpgState().xp, level: R.rpgState().level, lit: J.lit(), again: J.open(), fleet: JSON.stringify(VB.G.fleet) }; });
  p.ok(last.trip?.done === 1 && last.credits === end.credits && last.xp === end.xp && last.level === end.level && last.lit && !last.again && last.fleet === mid.fleet, `everything persists after the last reload ${JSON.stringify(last)}`);
}).catch(e => { console.log(e); process.exit(1); });
