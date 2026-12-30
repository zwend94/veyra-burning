// Mission classes in live play: Acts (blue), the Convergence (pink) through reload and travel, the map's Missions tab
// filters, waypoint and "Show on map" focus, and the journal's wider giver coverage. node tests/mission-live.cjs
// Software Chromium only; teleports stand in for flying, so this proves classification and presentation, not feel.
const COLOR = { main: '#B78AFF', act: '#60A5FA', convergence: '#F472B6', side: '#E9C46A' };
require('./lib.cjs').run(async p => {
  const settle = s => p.sim(s);
  const at = async spawn => { await p.evaluate(async s => { await VB.spawnAt(s); await new Promise(r => setTimeout(r, 300)); }, spawn); await settle(1.2); };
  const hud = () => p.evaluate(() => ({
    zone: VB.G.zone,
    groups: Object.fromEntries([...document.querySelectorAll('#hud .mt-g')].filter(g => !g.hidden).map(g => [g.dataset.mission, getComputedStyle(g).getPropertyValue('--mc').trim().toUpperCase()])),
    dots: [...document.querySelectorAll('#hud .mk:not([hidden])')].map(m => m.style.getPropertyValue('--c').trim().toLowerCase()).filter(Boolean),
    active: VB.missions.journal().active.map(a => [a.cls, a.title]),
  }));
  const boot = async () => { await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(800); await settle(.8); };

  // ---- Acts: a world's own campaign is blue in the tracker and on the diamond
  for (const [zone, spawn] of [['elyndra', 'crownwater'], ['chandra', 'chandra-votive'], ['habes', 'glassmere']]) {
    await p.evaluate(() => { VB.G.story = 1; }); await at(spawn);
    const h = await hud();
    p.ok(h.zone === zone && h.groups.act === COLOR.act && !h.groups.main, `${zone}: the world's campaign shows as a blue Acts group (${JSON.stringify(h.groups)})`);
    p.ok(h.dots.includes(COLOR.act.toLowerCase()), `${zone}: its objective diamond is blue (${h.dots})`);
  }
  await p.evaluate(() => { VB.G.story = 1; }); await at('ashwater');
  await p.evaluate(() => { Object.assign(VB.G.flags.kharuun ||= {}, { step: 1 }); }); await settle(1.5);
  const kh = await hud();
  p.ok(kh.groups.act === COLOR.act && kh.dots.includes(COLOR.act.toLowerCase()), `kharuun (step 1, The Dry Line): blue Acts group and diamond (${JSON.stringify(kh.groups)} ${kh.dots})`);
  await p.evaluate(() => { delete VB.G.flags.kharuun; });

  // ---- Convergence: offered pink, then running pink wherever the player stands, through travel and reload
  await at('halden');
  await p.evaluate(async () => { const { G, missions } = VB; G.story = 1; missions.start(G.story); for (let i = 0; i < 14 * 30; i++) VB.step(1 / 30); });
  const offers = await p.evaluate(() => VB.missions.journal().available.filter(a => a.cls === 'convergence').map(a => a.title));
  p.ok(offers.join() === 'The Ship That Arrived', `Odessa's first chapter is offered under Convergence (${offers})`);
  // ---- Map Missions tab: filters change the pins, a pin offers a waypoint, "Show on map" focuses its pin
  await p.keyboard.press('KeyM'); await settle(.3); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.map .filters button[data-tab="missions"]').click()); await settle(.1);
  const counts = {};
  for (const [i, id] of ['all', 'campaigns', 'acts', 'convergence', 'side'].entries()) {
    await p.evaluate(i => document.querySelectorAll('.map .mission-filters button')[i].click(), i);
    counts[id] = await p.evaluate(() => Number(document.querySelector('.map canvas').dataset.missions));
  }
  console.log(JSON.stringify(counts));
  p.ok(counts.all > 0 && counts.convergence > 0 && counts.side > 0, `filters show pins (${JSON.stringify(counts)})`);
  p.ok(counts.campaigns + counts.acts + counts.convergence + counts.side === counts.all, 'the four class filters partition All');
  p.ok(counts.convergence < counts.all && counts.side < counts.all, 'a class filter narrows the pins');
  const rows = await p.evaluate(() => [...document.querySelectorAll('.mission-pins button')].map(b => [b.dataset.role, b.dataset.mission]));
  p.ok(rows.length >= counts.all && rows.every(r => ['offer', 'active', 'turnin'].includes(r[0])), `every pin has a role (${rows.length} rows)`);
  await p.evaluate(() => document.querySelectorAll('.map .mission-filters button')[0].click());
  const picked = await p.evaluate(async () => { const b = [...document.querySelectorAll('.mission-pins button')].find(b => b.dataset.mission === 'convergence'); b.click(); await new Promise(r => setTimeout(r, 60)); const card = document.querySelector('.map .pick'); return { shown: !card.hidden, text: card.innerText, way: !![...card.querySelectorAll('button')].find(x => /waypoint/i.test(x.textContent)) }; });
  p.ok(picked.shown && /Ship That Arrived|Water, Signed For|Convergence/.test(picked.text) && /Location|Contact|Offered by/.test(picked.text) && picked.way, `selecting a pin shows name, status, location and a waypoint action (${picked.text.replace(/\s+/g, ' ').slice(0, 120)})`);
  const way = await p.evaluate(async () => { const b = [...document.querySelectorAll('.map .pick button')].find(x => /waypoint/i.test(x.textContent)); const label = b.textContent; b.click(); await new Promise(r => setTimeout(r, 80)); return { label, set: VB.G.waypoint && { zone: VB.G.zone === VB.G.waypoint.zone, label: VB.G.waypoint.label } }; });
  p.ok(way.set && way.set.zone && /Ship That Arrived/.test(way.set.label), `Set waypoint from a mission pin sets the waypoint (${JSON.stringify(way)})`);
  await p.evaluate(() => { VB.ui.close(); VB.G.frozen = false; });
  // "Show on map" from the pause-menu journal opens the map on that mission's pin
  await p.keyboard.press('Escape'); await settle(.2); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Missions' && b.offsetParent)?.click()); await p.waitForTimeout(400);
  const shown = await p.evaluate(async () => {
    const b = [...document.querySelectorAll('.journal-entry button')].find(b => /Show on map/.test(b.textContent)); if (!b) return null;
    const title = b.closest('.journal-entry').querySelector('h3, .title, strong')?.textContent || b.closest('.journal-entry').innerText.split('\n')[0];
    b.click(); await new Promise(r => setTimeout(r, 500)); const card = document.querySelector('.map .pick');
    return { title, open: !!document.querySelector('.map'), card: card && !card.hidden ? card.innerText : null };
  });
  p.ok(shown && shown.open && shown.card && shown.card.includes(shown.title.trim().slice(0, 12)), `Show on map opens the chart on that mission's pin (${JSON.stringify(shown)?.slice(0, 160)})`);
  await p.evaluate(() => { VB.ui.close(); VB.G.frozen = false; });

  await p.evaluate(() => { const { G, missions } = VB; G.flags.convergence = { v: 1, heard: true, done: ['cv_arrivals'], picks: {}, resolution: null }; missions.start(G.story, { job: { kind: 'cv_kharuun', seed: 3, i: 0 } }); for (let i = 0; i < 30; i++) VB.step(1 / 30); });
  await settle(.5);
  let h = await hud();
  p.ok(h.groups.convergence === COLOR.convergence && h.groups.main === COLOR.main, `running chapter: pink Convergence group beside the blue-free main group (${JSON.stringify(h.groups)})`);
  p.ok(h.dots.includes(COLOR.convergence.toLowerCase()), `running chapter: pink diamond (${h.dots})`);
  p.ok(h.active.some(a => a[0] === 'convergence'), `journal lists the running chapter as Convergence (${JSON.stringify(h.active)})`);
  await at('ashwater'); h = await hud();
  p.ok(h.zone === 'kharuun' && h.groups.convergence === COLOR.convergence && !h.groups.act, `travel to Kharuun: the roaming chapter stays pink (${JSON.stringify(h.groups)})`);
  p.ok(h.dots.includes(COLOR.convergence.toLowerCase()), `travel to Kharuun: pink diamond (${h.dots})`);
  await p.evaluate(() => VB.G.api.save()); await boot(); h = await hud();
  p.ok(h.groups.convergence === COLOR.convergence && h.dots.includes(COLOR.convergence.toLowerCase()), `after save and reload: still pink (${JSON.stringify(h.groups)} ${h.dots})`);
  await at('halden'); h = await hud();
  p.ok(h.groups.convergence === COLOR.convergence && h.groups.main === COLOR.main, `back in Halden: pink and main groups (${JSON.stringify(h.groups)})`);

  // ---- Journal reaches givers beyond the story, Convergence and the five side quests
  await p.evaluate(() => { const { G } = VB; G.joined = true; G.story = Math.max(G.story, 3); G.flags.ug = { ch: 3 }; });
  const more = await p.evaluate(() => VB.missions.journal().available.map(a => a.title));
  p.ok(more.includes('Water Under Seal') && more.includes('A Seat at the Table'), `journal lists Ngozi's Water Under Seal and the City Beneath chapter (${more})`);
  const flagsBefore = await p.evaluate(() => JSON.stringify(VB.G.flags));
  await p.evaluate(() => { for (let i = 0; i < 5; i++) VB.missions.journal(); });
  p.ok(flagsBefore === await p.evaluate(() => JSON.stringify(VB.G.flags)), 'reading the journal changes no saved flag');
  const prefsInSave = await p.evaluate(() => { VB.G.api.save(); return Object.keys(localStorage).filter(k => k.startsWith('veyra-burning')).some(k => localStorage.getItem(k).includes('mt-g') || localStorage.getItem(k).includes('vb.mission-hud')); });
  p.ok(!prefsInSave, 'display preferences are not written into save slots');
}, { w: 1280, h: 720 });
