// An existing owned berth establishes the start. The operation, helm, aim,
// navigation and fire controls run through the ordinary interface.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800,
    touch: phone, tap: phone, freePointer: true, init: [() => {
      if (localStorage.getItem('veyra-burning-2-slot1')) return;
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
        ship: 'kestrel', owned: ['kestrel'], flags: {
          orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' },
          capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
        },
      }));
    }],
  });
  const use = node => phone ? node.tap() : node.click();
  const press = async (key, action) => {
    if (phone) await page.locator('.tb[data-act=' + action + ']').tap();
    else await page.keyboard.press(key);
    await page.sim(.25);
    await page.waitForTimeout(160);
  };
  const pick = async label => {
    const choice = page.getByRole('button', { name: label });
    for (let i = 0; i < 8 && !await choice.isVisible(); i++) {
      const next = page.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
      await page.waitForTimeout(110);
    }
    await use(choice);
    await page.sim(.3);
  };
  const status = () => page.evaluate(() => {
    const f = VB.G.armada, foe = f.mark, battle = VB.G.flags.militaryOperations?.['kharuun:waterline'];
    return { phase: f.action?.phase, result: f.action?.result, action: f.action?.id, owner: battle?.objectives['blockade-line'],
      picket: battle?.objectives.picket, target: foe?.name, distance: foe?.at.distanceTo(f.flag.at),
      byOwn: foe?.by === f.flag, targetWounded: foe?.faces.some(hp => hp < foe.faceMax),
      side: f.report().primary, hulls: f.battle.vessels.length };
  });
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    for (const file of ['bot.js', ...(phone ? ['touchbot.js'] : []), 'pilot.js']) await page.addScriptTag({ path: path.join(__dirname, file) });
    await page.settleScene();
    const berth = await page.evaluate(() => {
      const p = VB.G.places.find(place => place.id === 'owned-capital-berth');
      return { axial: [15, -5, -30, -48, -62].map(z => [p.cap.pos.x, p.y, p.cap.pos.z + z]),
        dispatch: VB.G.handles.find(h => h.label === 'Read the Waterline dispatch').pos.toArray(),
        helm: p.spots.briefCapitalHelm.toArray() };
    });
    const walk = (point, prompt) => page.evaluate(async ({ point, prompt }) => {
      const target = new VB.P.pos.constructor(...point);
      return (await PILOT).walk(() => target, () => VB.P.pos.distanceTo(target) < 2.6 &&
        (!prompt || B.prompt().includes(prompt)), 65);
    }, { point, prompt }).then(result => assert.equal(result, true, prompt ?? point.join(',')));
    for (const point of berth.axial) await walk(point);
    await walk(berth.dispatch, 'Read the Waterline dispatch');
    await press('KeyE', 'act');
    assert.equal((await status()).picket, 'dominion');
    await press('KeyE', 'act');
    await pick('Commit the flagship against the blockade');
    assert.equal((await status()).action, 'waterline-break-the-line');
    await walk(berth.helm, 'Take the helm');
    await press('KeyE', 'act');
    assert.ok(await page.locator('.helm-panel').isVisible());
    if (phone) await use(page.locator('.helm-panel').getByRole('button', { name: 'Navigation' }));
    else await press('KeyM', 'map');
    await pick(/Set course: Waterline: Break the blockade/);
    let view = await status();
    for (let i = 0; i < 22 && !view.side?.range; i++) {
      await page.sim(2, 1 / 20);
      view = await status();
    }
    assert.equal(view.target, 'Impound Writ', JSON.stringify(view));
    if (phone) await use(page.locator('.helm-panel').getByRole('button', { name: /All stop/i }));
    else await page.keyboard.press('Space');
    const [stick, cdp] = phone ? await Promise.all([page.locator('#tl-stick').boundingBox(), page.context().newCDPSession(page)]) : [];
    const steer = async active => {
      if (!phone) return active ? page.keyboard.down('KeyD') : page.keyboard.up('KeyD');
      const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
      if (active) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 48, y }] });
      } else await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    const ready = s => s.side?.range && s.side.bearing && s.side.ready >= .99;
    await steer(true);
    for (let i = 0; i < 24 && !ready(view); i++) {
      await page.sim(.55, 1 / 24);
      view = await status();
    }
    await steer(false);
    assert.ok(ready(view), JSON.stringify(view));
    if (phone) await use(page.locator('.fleet-panel').getByRole('button', { name: /Primary/ }));
    else await page.keyboard.press('ControlLeft');
    await page.sim(.35);
    assert.ok((await status()).side.ready < .9, 'manual primary volley consumed its cooldown');
    await page.sim(4);
    view = await status();
    assert.ok(view.byOwn && view.targetWounded, JSON.stringify(view));
    assert.equal(view.owner, 'dominion');
    assert.equal(view.picket, 'dominion');
    assert.ok(view.hulls <= 11);
    const resources = await page.evaluate(() => {
      VB.draw();
      const { render, memory } = VB.renderer.info;
      return { draws: render.calls, triangles: render.triangles, geometries: memory.geometries,
        textures: memory.textures, heapMiB: performance.memory.usedJSHeapSize / 1048576 };
    });
    const limits = phone ? { draws: 210, triangles: 1460000, geometries: 550, textures: 85, heapMiB: 260 }
      : { draws: 225, triangles: 1460000, geometries: 540, textures: 100, heapMiB: 245 };
    console.log(JSON.stringify({ profile: phone ? 'phone' : 'desktop', ...resources }));
    for (const [key, limit] of Object.entries(limits)) assert.ok(resources[key] <= limit, key + ': ' + resources[key]);
    assert.equal(page.errs.length, 0);
    console.log('PASS bridge dispatch, flagship helm and manual primary fire in the linked Waterline battle');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
