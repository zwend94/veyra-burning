const { open: openGame } = require('./lib.cjs');
const phone = process.argv[2] === 'phone';
const name = phone ? 'phone' : 'desktop';
const options = phone ? { w: 760, h: 420, tap: true, touch: true } : { w: 1280, h: 720, freePointer: true };

async function verify(p) {
  const chart = p.locator('.map .chart');
  const card = p.locator('.map .pick');
  const tap = b => phone ? b.tap() : b.click();
  const open = async () => {
    if (phone) await p.tap('[data-act="map"]');
    else await p.keyboard.press('KeyM');
    await p.sim(.13);
    await chart.waitFor();
  };
  const close = async () => {
    await tap(p.locator('.map').getByRole('button', { name: 'Close', exact: true }));
    await chart.waitFor({ state: 'hidden' });
  };
  const spawn = async (site, zone) => {
    await p.evaluate(async ([site, zone]) => { VB.G.quality = 0; await VB.spawnAt(site, zone); }, [site, zone]);
    await p.settleScene();
  };
  const inspect = async who => {
    if (phone && await card.isVisible()) await tap(card.getByRole('button', { name: 'Clear', exact: true }));
    await p.locator('.map .destination-search').fill(who);
    const result = p.getByRole('group', { name: 'Chart NPCs' }).getByRole('button', { name: who, exact: true });
    if (phone) p.ok(await result.evaluate(b => getComputedStyle(b).touchAction === 'manipulation' && b.getBoundingClientRect().height >= 44), 'NPC search result has a direct 44px touch target');
    await tap(result);
    await card.waitFor({ state: 'visible' });
    return card.innerText();
  };
  // Locate a real copper glyph from the rendered chart, away from its legend.
  const copper = selector => p.evaluate(selector => {
    const c = document.querySelector(selector);
    const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const r = c.getBoundingClientRect();
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] === 240 && a[i + 1] === 163 && a[i + 2] === 107 && a[i + 3] === 255) {
        return { x: r.x + (i / 4 % c.width) * r.width / c.width, y: r.y + (Math.floor(i / 4 / c.width) + 4) * r.height / c.height };
      }
    }
    return null;
  }, selector);

  await spawn('halden', 'city');
  await open();
  const objectives = (await chart.getAttribute('data-marks')).match(/\d+ objectives/)[0];
  const glyph = await copper('.map .chart');
  p.ok(glyph && Number(await chart.getAttribute('data-npcs')) > 0, 'the chart renders the approved copper NPC icon');
  if (glyph) {
    if (phone) await p.touchscreen.tap(glyph.x, glyph.y);
    else await p.mouse.click(glyph.x, glyph.y);
    p.ok(await card.getAttribute('data-kind') === 'npc' && await card.isVisible() && await card.getByRole('button', { name: 'Set waypoint' }).isVisible(), 'selecting the canvas glyph opens actionable details');
  }
  const odessa = await inspect('Odessa Pell');
  p.ok(/Shipwright/.test(odessa) && /Halden Terrace/.test(odessa), 'named merchant card shows the authoritative role and location');
  await p.shot(`npc-map-halden-${name}`);
  const filter = p.locator('.map').getByRole('button', { name: 'NPCs', exact: true });
  await tap(filter);
  const filteredMarks = await chart.getAttribute('data-marks');
  p.ok(await filter.getAttribute('aria-pressed') === 'false' && !await card.isVisible() &&
    !(await copper('.map .chart')) && filteredMarks.includes(objectives),
  `NPC filter clears the NPC card and pins while retaining the existing objective count (${filteredMarks})`);
  await close();
  await open();
  p.ok(await filter.getAttribute('aria-pressed') === 'false', 'NPC filter survives reopening the chart');
  await tap(filter);
  await close();

  if (!phone) {
    await spawn('ashwater', 'kharuun');
    await open();
    p.ok(/Ashwater/.test(await inspect('Warden Hadda Roun')), 'Kharuun story contact at its mounted location');
    p.ok(/settlement medic.*Ashwater/s.test(await inspect('Sahra Pell')), 'Ashwater displays a mounted settlement service provider');
    await close();

    await spawn('chandra-votive', 'chandra');
    await open();
    const mara = await inspect('Clerk Mara Vei');
    p.ok(/Votive/.test(mara), 'Chandra includes its campaign cast');
    await close();

    await spawn('crownwater', 'elyndra');
    await open();
    p.ok(/Charter contact.*Crownwater/s.test(await inspect('Keeper Sere Iral')), 'Elyndra includes its local quest contact');
    await close();

    await spawn('glassmere', 'habes');
    await open();
    const before = await inspect('Dara Vos');
    await close();
    await p.evaluate(() => { VB.G.flags.habes.civic.mediation = { stage: 4, papers: 7, resolution: 'pool' }; });
    await p.sim(.35);
    await open();
    const after = await inspect('Dara Vos');
    p.ok(/Independent petitioner/.test(before) && /Independent liaison.*Quiet Isle/s.test(after), 'Habes quest stage relocates one contact instead of keeping two pins');
    p.ok(await p.getByRole('group', { name: 'Chart NPCs', includeHidden: true }).getByRole('button', { name: 'Dara Vos', exact: true, includeHidden: true }).count() === 1,
      'Habes relocation leaves one list result');
    await close();
  }

  await p.evaluate(async () => { await VB.spawnAt('glassmere', 'habes'); await VB.spawnAt('threadneedle-light', 'habes-orbit'); });
  await p.settleScene();
  await open();
  const station = await inspect('Brae Corrow');
  p.ok(/Station keeper/.test(station) && /Threadneedle Light/.test(station), 'orbital station keeper card shows the station interior');
  await p.shot(`npc-map-station-${name}`);
  await tap(card.getByRole('button', { name: 'Set waypoint', exact: true }));
  await chart.waitFor({ state: 'hidden' });
  const waypoint = await p.evaluate(() => {
    const { G } = VB, pos = G.handles.find(h => h.mapNpc?.name === 'Brae Corrow').pos;
    const correct = G.waypoint?.label === 'Brae Corrow' && G.waypoint.pos.distanceTo(pos) < .01;
    G.waypoint = null;
    return correct;
  });
  p.ok(waypoint, 'NPC card sets a waypoint to the actual station contact');
  await p.evaluate(async () => {
    const { placePlayer } = await import('/js/player.js');
    const pos = VB.G.handles.find(h => h.mapNpc?.name === 'Brae Corrow').pos;
    placePlayer(pos.x + 3, pos.y, pos.z + 8, 0);
  });
  await p.sim(.35);
  p.ok(await copper('#hud canvas.radar, canvas.radar'), 'local station keeper appears on the minimap');
  await p.shot(`npc-map-radar-${name}`);
  await p.evaluate(async () => {
    const { placePlayer } = await import('/js/player.js');
    const pos = VB.G.handles.find(h => h.mapNpc?.name === 'Brae Corrow').pos;
    placePlayer(pos.x + 70, pos.y, pos.z + 75, 0);
  });
  await p.sim(.13);
  p.ok(!await copper('canvas.radar'), 'the station keeper has no off-range minimap marker');
  await spawn('halden', 'city');
  await open();
  await p.locator('.map .destination-search').fill('Brae Corrow');
  p.ok(await p.locator('.map .destination-empty').isVisible(), 'station handle clears on zone unload');
}

(async () => {
  const [browser, p] = await openGame(options);
  p.ok = (condition, text) => {
    console.log((condition ? 'ok   ' : 'FAIL ') + text);
    if (!condition) process.exitCode = 1;
  };
  try {
    // Start a fresh ordinary campaign at its Halden checkpoint.
    await p.evaluate(() => { VB.ui.close(); VB.begin(true, 1); });
    await verify(p);
    p.ok(!p.errs.length, 'no page errors');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
