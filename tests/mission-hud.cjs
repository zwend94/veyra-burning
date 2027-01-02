// Unified mission tracker, diamonds, map tab and journal. node tests/mission-hud.cjs [desktop|phone|phone-wide]
const mode = process.argv[2] || 'desktop';
const size = { desktop: { w: 1280, h: 720 }, phone: { w: 390, h: 844, touch: true, tap: true }, 'phone-wide': { w: 844, h: 390, touch: true, tap: true } }[mode];
const COLOR = { main: '#B78AFF', act: '#60A5FA', convergence: '#F472B6', side: '#E9C46A' };
require('./lib.cjs').run(async p => {
  await p.go(() => VB.spawnAt('halden')); await p.sim(.5);
  const rect = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, b: r.bottom }; }, sel);
  const bounds = async text => { const r = await rect('#hud .tl'); p.ok(r && r.w <= innerW() * .3 + .5 && r.h <= innerH() * .4 + .5, `${text}: tracker ${Math.round(r?.w)}x${Math.round(r?.h)} within 30% x 40% of ${size.w}x${size.h}`); };
  const innerW = () => size.w, innerH = () => size.h;
  // classification and palette
  const cls = await p.evaluate(async () => { const m = await import('/js/mission-presentation.js'); return Object.fromEntries(m.MISSION_ORDER.map(id => [id, m.missionColor(id)])); });
  for (const id in COLOR) p.ok(cls[id] === COLOR[id], `${id} colour ${cls[id]}`);
  // the campaign gives a main-class objective in the tracker
  await p.sim(.4);
  const groups = () => p.evaluate(() => [...document.querySelectorAll('#hud .mt-g')].map(g => ({ id: g.dataset.mission, hidden: g.hidden, collapsed: g.classList.contains('collapsed'), n: g.querySelector('.mt-n').textContent, color: getComputedStyle(g).getPropertyValue('--mc').trim().toUpperCase(), expanded: g.querySelector('.mt-head').getAttribute('aria-expanded') })));
  let g = await groups(); console.log(JSON.stringify(g));
  const shown = g.filter(x => !x.hidden); p.ok(shown.length >= 1, 'at least one mission category is shown for the opening mission');
  for (const x of shown) p.ok(x.color === COLOR[x.id], `${x.id} group uses ${COLOR[x.id]}`);
  await bounds('initial');
  // portrait phones: a tracker under 150 px wide shows each heading by its compact name, whole, with the count and chevron beside it
  const headings = await p.evaluate(() => [...document.querySelectorAll('#hud .mt-g:not([hidden]) .mt-head')].map(h => { const n = h.querySelector('.mt-name'), full = h.querySelector('.mt-full'), c = h.querySelector('.mt-compact'); return { shown: getComputedStyle(c).display !== 'none' ? c.textContent : getComputedStyle(full).display !== 'none' ? full.textContent : '', clipped: n.scrollWidth > n.clientWidth + 1, title: h.title, w: h.getBoundingClientRect().width, h: h.getBoundingClientRect().height }; }));
  const narrow = size.w < 500;
  p.ok(headings.length > 0 && headings.every(h => !h.clipped && h.shown && h.title), `${narrow ? 'compact' : 'full'} headings are never clipped (${JSON.stringify(headings.map(h => h.shown))})`);
  if (narrow) p.ok(headings.every(h => h.shown.length <= 5 && h.h >= 32), 'portrait phone: compact heading names and touch rows of at least 32 px');
  if (narrow) {
    // all four classes at once, as they would be with a campaign, a Convergence chapter, an act and a side job (presentation only)
    const all = await p.evaluate(() => { const gs = [...document.querySelectorAll('#hud .mt-g')], was = gs.map(g => g.hidden); gs.forEach(g => { g.hidden = false; }); const out = gs.map(g => { const n = g.querySelector('.mt-name'); return [g.dataset.mission, n.textContent, n.scrollWidth <= n.clientWidth + 1]; }); gs.forEach((g, i) => { g.hidden = was[i]; }); return out; });
    p.ok(all.every(r => r[2]), `all four compact headings fit at ${size.w} px (${JSON.stringify(all.map(r => r.slice(0, 2)))})`);
  }
  const first = shown[0].id;
  // individual collapse, by keyboard-accessible header button
  await p.evaluate(id => document.querySelector(`#hud .mt-g[data-mission="${id}"] .mt-head`).click(), first);
  g = await groups(); const a = g.find(x => x.id === first), wasCollapsed = a.collapsed;
  await p.evaluate(id => document.querySelector(`#hud .mt-g[data-mission="${id}"] .mt-head`).click(), first);
  g = await groups(); p.ok(g.find(x => x.id === first).collapsed !== wasCollapsed, 'a category header toggles only its own group');
  await bounds('after toggle');
  await p.evaluate(id => { const g = document.querySelector(`#hud .mt-g[data-mission="${id}"]`); if (g.classList.contains('collapsed')) g.querySelector('.mt-head').click(); }, first); await p.sim(.1);
  await bounds('expanded'); await p.shot(`mission-hud-${mode}-expanded`);
  const prefs = await p.evaluate(() => JSON.parse(localStorage.getItem('vb.mission-hud.v1')));
  p.ok(typeof prefs.collapsed[first] === 'boolean', 'collapse preference persisted per category');
  if (mode === 'desktop') {
    // global hide and restore (semicolon), diamonds follow, individual preference is kept
    const before = (await groups()).find(x => x.id === first).collapsed;
    const diamonds = () => p.evaluate(() => document.querySelectorAll('#hud .mk.important:not([hidden])').length);
    await p.evaluate(() => VB.step(1 / 30)); const d0 = await diamonds();
    await p.keyboard.press('Semicolon'); await p.sim(.1);
    p.ok(await p.evaluate(() => document.querySelector('#hud .mt').hidden), 'semicolon hides mission panels');
    p.ok(d0 > 0 && await diamonds() < d0, 'semicolon removes objective diamonds (' + d0 + ' before)'); const hiddenDiamonds = await diamonds();
    await p.keyboard.press('Semicolon'); await p.sim(.1);
    p.ok(!(await p.evaluate(() => document.querySelector('#hud .mt').hidden)), 'second semicolon restores panels');
    p.ok((await groups()).find(x => x.id === first).collapsed === before, 'individual collapse preference survives hide and restore');
    console.log(`diamonds: ${d0} shown, ${hiddenDiamonds} while hidden`);
  } else {
    const more = await rect('.touch-more'), mis = await rect('.touch-missions');
    p.ok(mis && more && Math.abs(mis.l + mis.w - more.l) <= 8 && mis.l < more.l, `Missions button sits immediately left of More (${Math.round(mis?.l + mis?.w)} vs ${Math.round(more?.l)})`);
    await p.evaluate(() => document.querySelector('.touch-missions').click()); await p.sim(.1);
    p.ok(await p.evaluate(() => document.querySelector('#hud .mt').hidden), 'Missions button hides mission tracking');
    await p.evaluate(() => document.querySelector('.touch-missions').click()); await p.sim(.1);
    p.ok(!(await p.evaluate(() => document.querySelector('#hud .mt').hidden)), 'Missions button restores it');
  }
  // overlap with health / radar / controls
  const over = await p.evaluate(() => { const t = document.querySelector('#hud .tl').getBoundingClientRect(), hit = [...document.querySelectorAll('#hud .bl, #hud .radar, .tb:not([hidden])')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && t.width && t.height && !(r.right <= t.left || r.left >= t.right || r.bottom <= t.top || r.top >= t.bottom); }).map(e => e.className); return hit; });
  p.ok(!over.length, `tracker overlaps no health, radar or touch control (${over.join(',') || 'none'})`);
  await p.shot?.(`mission-hud-${mode}`);
  // model, map tab, journal
  const model = await p.evaluate(() => { const m = VB.missions.journal(); return { a: m.active.length, v: m.available.length, c: m.completed.length, av: m.available.map(x => [x.cls, x.title, x.giverName]), ac: m.active.map(x => [x.cls, x.title]) }; });
  console.log(JSON.stringify(model));
  p.ok(model.a + model.v >= 1, 'journal model lists the opening mission as active or available');
  await p.keyboard.press('KeyM'); await p.sim(.3); await p.waitForTimeout(400);
  const tab = await p.evaluate(() => { const b = document.querySelector('.map .filters button[data-tab="missions"]'); if (!b) return null; b.click(); return { filters: [...document.querySelectorAll('.map .mission-filters button')].map(x => x.textContent), pins: document.querySelector('.map .chart')?.dataset.missions }; });
  p.ok(tab && tab.filters.join('|') === 'All|Campaigns|Acts|Convergence|Side Missions', `map Missions tab filters (${tab?.filters})`);
  console.log(JSON.stringify(tab));
  await p.shot?.(`mission-map-${mode}`);
  // journal: Active when something is active, Available when nothing is; filters; entry colours
  await p.evaluate(() => { VB.ui.close(); });
  const pressed = () => p.evaluate(() => [...document.querySelectorAll('.journal-views button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent));
  await p.evaluate(() => VB.ui.missions({ model: VB.missions.journal(), here: 'city' })); const firstView = await pressed(); await p.waitForTimeout(400);
  await p.evaluate(() => { document.querySelector('.journal-views button:nth-child(2)').click(); document.querySelector('.journal-filters button:nth-child(5)').click(); });
  const sideRows = await p.evaluate(() => [...document.querySelectorAll('.journal-entry')].map(e => e.dataset.mission));
  await p.evaluate(() => { VB.ui.close(); VB.ui.missions({ model: { ...VB.missions.journal(), active: [] }, here: 'city' }); });
  const jr = { first: firstView, sideRows, none: await pressed() };
  console.log(JSON.stringify(jr));
  p.ok(jr.first[0].startsWith('Active') && jr.none[0].startsWith('Available'), 'journal opens on Active, or on Available when no mission is active');
  p.ok(jr.sideRows.length > 0 && jr.sideRows.every(c => c === 'side'), 'Side Missions filter admits only side entries');
  // Staged prior-story records only; use the existing real journal renderer
  // and ordinary desktop/touch buttons. Native runner proves the actual
  // completion/reward and Format-2 transition separately.
  for (const revised of [true,false]) {
    await p.evaluate(revised=>{VB.ui.close();const {G,missions,ui}=VB;G.story=2;G.joined=true;delete G.flags.convergence;if(revised)G.flags.act1={route:1};else delete G.flags.act1;missions.start(0,{step:0});ui.missions({model:missions.journal(),here:G.zone});},revised);
    const titles=()=>p.locator('.journal-entry[data-mission="main"] .ph b').allTextContents();
    const active=revised?'The Mentor · Break Atmosphere':'Break Atmosphere';
    p.ok((await titles()).includes(active),'staged '+(revised?'revised':'legacy')+' active rendered chapter: '+active);
    const completed=p.getByRole('button',{name:/^Completed \(/});await completed.waitFor();await p.waitForTimeout(220);if(size.touch)await completed.tap();else await completed.click();
    const expected=revised?['Awakening · Grease and Gravity','The First Blade · The Broken Compass']:['Grease and Gravity','The Broken Compass'];
    const actual=await titles();
    p.ok(JSON.stringify(actual)===JSON.stringify(expected),'staged '+(revised?'revised':'legacy')+' completed rendered chapter titles in exact order '+JSON.stringify(actual));
  }

}, size);
