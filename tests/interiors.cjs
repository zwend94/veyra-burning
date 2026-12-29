// Interiors (js/interiors.js, js/interiorlife.js): in through a street door, the bar, the cards, the band, a shop counter,
// an apartment behind a safehouse door, and the garrison cleared room by room, all through input. Written, not yet run.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB; window.I = await import('/js/interiors.js'); window.Life = await import('/js/interiorlife.js'); window.S = await import('/js/safehouse.js'); const pilot = await PILOT; pilot.T.careful = true; // no health refill: fights are survived by dash, distance and medkits
    G.story = 99; VB.missions.start(); G.joined = true; G.credits = 5000;
    const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
    const run = s => { for (let i = 0; i < s * 30; i++) { if (!G.frozen) VB.step(1 / 30); } };
    const V = a => ({ x: a[0], y: a[1], z: a[2] });
    window.H = { run, prompt, V,
      async use(at, re, max = 90) {
        await pilot.walk(() => at, () => re.test(prompt()) && Math.hypot(P.pos.x - at.x, P.pos.z - at.z) < 4, max);
        if (!re.test(prompt())) return false; B.key('KeyW', false); B.tap('KeyE'); run(.1); await wait(250); run(.2); return true;
      },
      // options appear only after the speech is typed out, which needs animation frames: press Next to the end first
      async click(re) {
        for (let i = 0; i < 12; i++) {
          await wait(250);
          const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await wait(250); run(.2); return true; }
          const n = document.querySelector('.talk button.next'); if (!n || !n.offsetParent) return false; n.click();
        }
        return false;
      },
      // the speech has to be paged to its end before the options show
      async page() { for (let i = 0; i < 12; i++) { await wait(150); const n = document.querySelector('.talk button.next'); if (!n || !n.offsetParent) return; n.click(); } },
      async out() { for (let i = 0; i < 8 && (VB.ui.isOpen() || document.querySelector('.sheet')); i++) { B.tap('Escape'); await wait(250); run(.1); } },
      // walk to a room's street door from its district's arrival spot, go in, wait for the fade
      async into(id, re) { const r = I.roomList().find(q => q.id === id); VB.spawnAt(r.home); run(.3); const ok = await H.use(V(r.door.front), re); await wait(900); run(.3); return ok && G.api.placeAt(P.pos)?.id === id; },
      at: () => G.api.placeAt(P.pos)?.id,
    };
  });

  // campaign rooms (counterhall, quietannex) are added by their own stories and tested there
  const world = await p.evaluate(() => I.roomList().filter(r => r.kind !== 'campaign').map(r => ({ id: r.id, door: !!r.door, place: !!VB.G.api.place(r.id) })));
  p.ok(world.length === 11 && world.every(r => r.door && r.place), `eleven rooms, each a place with a door ${JSON.stringify(world.filter(r => !r.door || !r.place))}`);

  // a cantina: the street door, rain outside and none in, lamps by day, the bar, the band, the cards, the way out
  const bar = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; VB.env.force = 1; VB.env.t = 0;
    o.in = await H.into('hawser', /Go into The Slack Hawser/); H.run(1);
    o.indoors = I.indoors()?.id; o.rain = VB.scene.children.some(c => c.isLineSegments && c.visible); o.lamps = []; VB.scene.traverse(l => { if (l.isPointLight) o.lamps.push(Math.round(l.intensity)); });
    const r = I.roomById('hawser'), s = id => r.uses.find(u => (typeof u.label === 'function' ? u.label() : u.label).includes(id)).pos;
    const c0 = G.credits; o.talk = await H.use(s('Ilse'), /Talk to Ilse/); o.drink = await H.click(/Hawser chowder/); o.paid = c0 - G.credits; await H.out();
    const c1 = G.credits; o.tip = await H.use(s('drummer'), /Tip the drummer/); o.tipped = c1 - G.credits;
    o.cards = await H.use(s('Undertow'), /Undertow with Captain Brell/); await new Promise(r => setTimeout(r, 400)); o.table = document.querySelector('.sheeted')?.getAttribute('aria-label') === 'Undertow'; await H.out();
    o.walkers = r.people.filter(a => !a.in).length; VB.draw(); o.draws = VB.renderer.info.render.calls;
    o.exit = await H.use(r.spots.exit, /Out to The Anchorage/); await new Promise(r => setTimeout(r, 900)); H.run(.3); o.back = H.at(); o.after = !!I.indoors();
    VB.env.force = null; return o;
  });
  p.ok(bar.in && bar.indoors === 'hawser', `in through the street door ${JSON.stringify(bar)}`); p.ok(!bar.rain && bar.lamps.some(n => n > 20), 'no rain indoors, lamps lit at noon');
  p.ok(bar.talk && bar.drink && bar.paid === 26 && bar.tip && bar.tipped === 5, 'the bar and the band take credits'); p.ok(bar.cards && bar.table, `the card table opens Undertow (a .sheeted sheet titled Undertow) ${bar.table}`);
  p.ok(bar.walkers >= 4 && bar.draws < 210, 'standing patrons, and within the phone draw budget'); p.ok(bar.exit && bar.back === 'anchorage' && !bar.after, 'the way out leads back to the Anchorage street');
  await p.shot('interior-hawser');

  for (const [id, re] of [['kettles', /Go into Seven Kettles/], ['drip', /Go into The Drip/]]) {
    const r = await p.evaluate(async ([id, re]) => { const ok = await H.into(id, new RegExp(re)); H.run(.5); return { ok, at: H.at() }; }, [id, re.source]);
    p.ok(r.ok, `${id}: in through its door ${JSON.stringify(r)}`); await p.shot('interior-' + id);
  }

  // a shop counter inside opens the same seller's shop as the street
  const shop = await p.evaluate(async () => {
    const o = {}; o.in = await H.into('gristshed', /Go into Grist's Back Shed/); const r = I.roomById('gristshed');
    o.counter = await H.use(r.uses[0].pos, /Grist's counter/); o.name = document.querySelector('.talk h2')?.innerText; await H.page(); o.scrap = /Sell scrap/.test(document.body.innerText); await H.out(); return o;
  });
  p.ok(shop.in && shop.counter && /Grist/.test(shop.name || '') && shop.scrap, `the back shed's counter is Grist's shop ${JSON.stringify(shop)}`);
  await p.shot('interior-gristshed');

  // an apartment: the owned safehouse door leads in, the bed opens the room page
  const home = await p.evaluate(async () => {
    const { G } = VB, o = {}; S.homes().own.push('sump'); VB.spawnAt('sump'); H.run(.3);
    const d = S.doorList().find(q => q.id === 'sump'); o.door = await H.use(H.V(d.front), /Go into the Boiler Loft/); await new Promise(r => setTimeout(r, 900)); H.run(.3); o.at = H.at();
    const r = I.roomById('home_sump'); o.bed = await H.use(r.uses.find(u => /bed/.test(u.label)).pos, /Lie down/); await new Promise(r => setTimeout(r, 300)); o.sheet = /Sleep until morning/.test(document.body.innerText); await H.out();
    o.stash = await H.use(r.uses.find(u => /stash/.test(u.label)).pos, /Open the stash/); await new Promise(r => setTimeout(r, 300)); o.stashPage = /Stash/.test(document.body.innerText); await H.out(); return o;
  });
  p.ok(home.door && home.at === 'home_sump' && home.bed && home.sheet && home.stash && home.stashPage, `the Boiler Loft: in by its door, the bed and the stash open their pages ${JSON.stringify(home)}`);
  await p.shot('interior-home');

  // the garrison: a fight at the door, squads as each room is entered, the roster, and the Ward's barracks post with it
  const fort = await p.evaluate(async () => {
    const { G, P } = VB, o = {}, r = I.roomById('garrison'), pilot = await PILOT;
    const cut = async () => { await pilot.walk(() => P.pos, () => !G.ents.some(e => e.fort && e.alive && e.hull > 0), 90); };
    VB.spawnAt('ward'); H.run(.3); o.door = await H.use(H.V(I.roomList().find(q => q.id === 'garrison').door.front), /Force the door/); o.go = await H.click(/Go in/); await new Promise(r => setTimeout(r, 900)); H.run(1);
    o.at = H.at(); o.hall = Life.fortState(); o.hostile = G.ents.filter(e => e.fort && e.alive).every(e => e.angry);
    for (const z of r.def.zones) { const c = { x: r.x + (z.r[0] + z.r[1]) / 2, y: r.y, z: r.z + (z.r[2] + z.r[3]) / 2 }; await pilot.walk(() => c, () => Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 3, 60); await cut(); }
    o.woke = Life.fortState(); o.label = Life.rosterLabel(); o.roster = await H.use(r.uses.find(u => typeof u.label === 'function').pos, /Wipe the duty roster/);
    o.cleared = Life.cleared(r); o.post = !!(G.flags.posts?.ward & 4); return o;
  });
  p.ok(fort.door && fort.go && fort.at === 'garrison' && fort.hall?.foes === 2 && fort.hostile, `forcing the door starts a fight ${JSON.stringify(fort)}`);
  p.ok(fort.woke?.woke.length === 5 && fort.roster && fort.cleared && fort.post, 'every room fought through, the roster wiped, the Ward barracks post taken');
  p.ok(await p.evaluate(() => VB.P.alive && !VB.G.journal?.stats.deaths), 'the player lived through the garrison without a health refill');
  await p.shot('interior-garrison');
}).catch(e => { console.log(e); process.exit(1); });
