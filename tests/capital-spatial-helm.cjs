// Ordinary wheel controls of the existing flagship reached from an owned berth.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone,
    freePointer: true, init: [() => {
      if (localStorage.getItem('veyra-burning-2-slot1')) return;
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
        ship: 'kestrel', owned: ['kestrel'], flags: {
          orbit: 1, flown: 1,
          capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
        },
      }));
    }],
  });
  const use = b => phone ? b.tap() : b.click();
  const helm = name => p.locator('.helm-panel').getByRole('button', { name });
  const pose = () => p.evaluate(async () => {
    const { deck } = await import('/js/capital-frame.js');
    const g = deck.berth.cap.group, right = g.position.clone().set(1, 0, 0).applyQuaternion(deck.q);
    const forward = g.position.clone().set(0, 0, -1).applyQuaternion(deck.q);
    const up = g.position.clone().set(0, 1, 0).applyQuaternion(deck.q);
    return { at: g.position.toArray(), q: deck.q.toArray(), velocity: deck.vel.toArray(),
      right: right.toArray(), up: up.toArray(), forward: forward.toArray(), camera: VB.cam.quaternion.toArray() };
  });
  const stick = async (dx, dy, seconds) => {
    if (!phone) {
      const x = dx > 0 ? 'KeyD' : 'KeyA', y = dy > 0 ? 'KeyW' : 'KeyS';
      if (dx) await p.keyboard.down(x);
      if (dy) await p.keyboard.down(y);
      await p.sim(seconds);
      if (dx) await p.keyboard.up(x);
      if (dy) await p.keyboard.up(y);
      return;
    }
    const box = await p.locator('#tl-stick').boundingBox(), cdp = await p.context().newCDPSession(p);
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * 38, y: y - dy * 38 }] });
    await p.sim(seconds);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  };
  try {
    // Reuse the same test checkpoint for both layouts, with the player already
    // standing beside the actual helm interaction in the Kharuun orbit.
    await use(p.getByRole('button', { name: 'Continue', exact: true }));
    await p.settleScene();
    await p.evaluate(() => {
      const { G } = VB;
      const point = G.places.find(q => q.id === 'owned-capital-berth').spots.briefCapitalHelm;
      G.api.placeAtPoint(point.x, point.y, point.z + 1);
    });
    await p.sim(.4);
    if (phone) await p.locator('#touch [data-act=act]').tap();
    else await p.keyboard.press('KeyE');
    await p.sim(.3);
    assert.ok(await helm(/Controls: Steer/).isVisible());
    if (phone) await use(helm(/Controls: Steer/));
    else await p.keyboard.press('KeyX');
    await p.sim(.3);
    assert.ok(await helm(/Controls: Pitch & roll/).isVisible());
    await stick(.65, 1, 3.2);
    const tilted = await pose();
    assert.ok(tilted.forward[1] > .25 && Math.abs(tilted.up[0]) > .15, JSON.stringify(tilted));
    await use(helm(/Controls: Pitch & roll/));
    await p.sim(.25);
    assert.ok(await helm(/Controls: Thrusters/).isVisible());
    await stick(1, 1, 4);
    const moved = await pose();
    const offset = moved.at.map((v, i) => v - tilted.at[i]);
    const along = direction => offset.reduce((n, value, index) => n + value * direction[index], 0);
    assert.ok(along(moved.right) > 10 && along(moved.up) > 10, JSON.stringify(offset));
    await use(helm(/View: bridge/));
    await p.sim(.4);
    assert.ok(await helm(/View: outside/).isVisible());
    assert.ok((await pose()).camera.every(Number.isFinite));
    await use(helm('All stop'));
    await p.sim(8);
    assert.ok(Math.hypot(...(await pose()).velocity) <= 2);
    await use(helm('Leave the wheel'));
    await p.sim(.3);
    assert.ok(!await helm('Leave the wheel').isVisible());
    assert.equal(await p.evaluate(() => VB.G.mode), 'foot');
    const saved = await p.evaluate(() => VB.G.flags.capitalCommand.helm);
    assert.ok(Math.abs(saved.y) > 5 && saved.q.length === 4);
    assert.equal(p.errs.length, 0);
    console.log('PASS ordinary 3D flagship helm, camera, all stop and Format-2 pose');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
