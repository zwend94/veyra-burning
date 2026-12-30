// Map Planets tab (M): a tab after Shops lists every registered planet from the universe registry; selecting one browses its
// orbit chart without moving the player; "Back to my location" returns to the live map; live filters keep working.
// Usage: node tests/map-planets.cjs [desktop|phone]
const mode = process.argv[2] === 'phone' ? 'phone' : 'desktop';
const opts = mode === 'phone' ? { w: 390, h: 844, dpr: 2, tap: true, touch: true } : { w: 1280, h: 720, dpr: 2 };
const tapOrClick = (p, sel) => mode === 'phone' ? p.tap(sel) : p.click(sel);
require('./lib.cjs').run(async p => {
  await p.go(() => VB.spawnAt('halden'));
  await p.waitForTimeout(300);
  const state = () => p.go(() => ({ zone: VB.G.zone, pos: [VB.P.pos.x, VB.P.pos.y, VB.P.pos.z].map(v => Math.round(v * 100) / 100), open: VB.ui.isOpen() }));
  const map = () => p.go(() => {
    const row = () => [...document.querySelectorAll('.map .filters.planets button')];
    const here = [...document.querySelectorAll('.map .here')][0];
    return {
      tabAfterShops: [...document.querySelectorAll('.map .filters:not(.types):not(.planets) button')].map(b => b.textContent).join('|'),
      planetRow: row().map(b => b.textContent), planetRowHidden: document.querySelector('.map .filters.planets')?.hidden,
      pressed: Object.fromEntries(row().map(b => [b.textContent, b.getAttribute('aria-pressed')])),
      viewing: document.querySelector('.map .viewing')?.hidden === false ? document.querySelector('.map .viewing').textContent : null,
      hereText: here?.textContent || '', marks: document.querySelector('.map .chart')?.dataset.marks,
      rowActions: [...document.querySelectorAll('.map .places li .acts button, .map .pick button')].map(b => b.textContent),
      rows: [...document.querySelectorAll('.map .places li')].filter(l => !l.hidden).length,
      scrollable: (() => { const e = document.querySelector('.map .filters.planets'); return e ? e.scrollWidth - e.clientWidth : null; })(),
    };
  });
  const expected = await p.go(async () => { const u = await import('/js/universe.js'); return [...u.allPlanets()].map(q => q.name); });
  const before = await state();
  await p.keyboard.press('KeyM'); await p.waitForTimeout(250); await p.sim(.1); await p.waitForTimeout(200);
  const a = await map();
  p.ok(a.tabAfterShops.endsWith('Shops|Planets|Missions'), `Planets tab sits right of Shops, Missions right of Planets ("${a.tabAfterShops}")`);
  p.ok(a.planetRowHidden === true, 'the planet row starts hidden');

  await tapOrClick(p, '.map .filters button:text-is("Planets")'); await p.waitForTimeout(200);
  const b = await map();
  const names = expected;
  p.ok(b.planetRowHidden === false && JSON.stringify(b.planetRow) === JSON.stringify(names), `Planets lists every registered planet (${b.planetRow.join(', ')})`);
  p.ok(Object.values(b.pressed).filter(v => v === 'true').length === 1, 'exactly one planet is marked as the one you are on');

  // Browse a planet that is not the one you are on.
  const remote = names.find(n => b.pressed[n] !== 'true');
  await tapOrClick(p, `.map .filters.planets button:text-is("${remote}")`); await p.waitForTimeout(400);
  await p.sim(.1);
  const c = await map(), s2 = await state();
  p.ok(c.viewing && c.viewing.includes(remote) && c.viewing.includes('no travel'), `viewing strip names ${remote} and says there is no travel ("${c.viewing}")`);
  p.ok(c.hereText.includes('You are here'), 'the header still says where you are');
  p.ok(s2.zone === before.zone && s2.pos.join() === before.pos.join(), `browsing did not move the player (${s2.zone} ${s2.pos.join(',')})`);
  p.ok(!c.rowActions.some(t => /Set waypoint|sky-taxi|Skip drive|taxi|Take/.test(t)), `no waypoint or travel actions while browsing (${c.rowActions.length} buttons left)`);
  p.ok(c.marks !== a.marks, `the remote chart drew its own orbit (${c.marks})`);
  if (mode === 'phone') p.ok(c.scrollable >= 0, `planet row scrolls horizontally on a phone (${c.scrollable}px overflow)`);
  await p.shot(`map-planets-${mode}-remote`);

  // Back to the live map: selecting the current world or pressing the strip button.
  await tapOrClick(p, '.map .viewing button'); await p.waitForTimeout(400);
  await p.sim(.1);
  const d = await map(), s3 = await state();
  p.ok(d.viewing === null && d.marks === a.marks, 'Back to my location returns to the live map exactly');
  p.ok(s3.zone === before.zone && s3.pos.join() === before.pos.join() && s3.open, 'back at home, the player is unchanged and the map is open');

  // Live filters still work after switching.
  await tapOrClick(p, '.map .filters button:text-is("Shops")'); await p.waitForTimeout(150);
  const e = await map();
  p.ok(e.marks && e.marks !== d.marks, `Shops filter still changes the live chart (${d.marks} → ${e.marks})`);
  await tapOrClick(p, '.map .filters button:text-is("Shops")'); await p.waitForTimeout(150);
  await p.shot(`map-planets-${mode}-live`);
  await tapOrClick(p, '.map header button:text-is("Close")'); await p.waitForTimeout(200);
  p.ok(!(await state()).open, 'Close shuts the map');
}, opts);
