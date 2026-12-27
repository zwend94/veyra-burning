// Real DOM keyboard/mouse or touch input through the complete prologue.
// node tests/prologue.cjs [desktop|phone|phone-wide|tablet]
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const device = process.argv[2] || 'desktop', touch = device !== 'desktop';
const sizes = { desktop: [1280, 800], phone: [390, 844], 'phone-wide': [844, 390], tablet: [820, 1180] };
if (!Object.hasOwn(sizes, device)) throw new Error(`Unknown prologue viewport: ${device}`);

(async () => {
  const [w, h] = sizes[device];
  const [b, p] = await open({ w, h, touch, tap: touch, init: [() => {
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
  }] });
  const stage = () => p.evaluate(() => VB.prologue.stage);
  const bot = async () => {
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    await p.waitForFunction(() => window.B?.inp, null, { polling: 50 });
    if (touch) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
  };
  const click = loc => touch ? loc.tap() : loc.click();
  const btn = name => p.getByRole('button', { name, exact: true });
  const local = () => p.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
  const shot = name => p.shot(`prologue-${device}-${name}`);
  const runUntil = (which, modes, budget) => p.evaluate(async ({ which, modes, budget }) => {
    const V = VB.P.pos.constructor;
    const pause = () => new Promise(r => setTimeout(r, 0));
    const stop = () => {
      for (const k of ['KeyW', 'KeyS', 'KeyD', 'KeyA', 'ShiftLeft']) B.key(k, false);
      B.mouse(0, false); B.mouse(2, false);
    };
    let t = 0, targetUsed = false;
    for (; t < budget && modes.includes(VB.prologue.stage) && VB.P.alive; t += .06) {
      const q = VB.prologue.markers()[0];
      if (which === 'rings' || which === 'descend') {
        if (q && VB.G.veh && !VB.G.skip && !VB.G.crossing) B.flyTo(q.pos, which === 'rings' ? .48 : .85);
      } else if (which === 'dogfight') {
        const v = VB.G.veh;
        const e = VB.G.ents.filter(e => e.alive && /^Rake /.test(e.name)).sort((a, b) => a.pos.distanceTo(v.pos) - b.pos.distanceTo(v.pos))[0];
        if (e) {
          const d = e.pos.distanceTo(v.pos), at = e.pos.clone().addScaledVector(e.vel, d / 1050);
          B.flyTo(at, .64);
          if (!targetUsed) { B.tap('KeyR'); targetUsed = true; }
          const forward = new V(0, 0, -1).applyQuaternion(v.q);
          B.mouse(0, forward.dot(at.clone().sub(v.pos).normalize()) > .986);
        }
      } else if (which === 'walk' || which === 'relay') {
        if (which === 'relay' && /Send the manifest/.test(B.prompt())) { stop(); B.tap('KeyE'); B.sim(.06); return { t, stage: VB.prologue.stage, open: VB.ui.isOpen(), alive: VB.P.alive }; }
        if (q) { const err = B.face(q.pos.x, q.pos.y + 1.2, q.pos.z, .7); B.key('KeyW', err < .24); }
      } else if (which === 'drones') {
        const e = VB.G.ents.find(e => e.alive && e.type === 'wisp');
        if (e) B.mouse(0, B.face(e.pos.x, e.pos.y, e.pos.z, .75) < .13);
      }
      B.sim(.06);
      if (Math.round(t / .06) % 5 === 0) await pause();
    }
    stop();
    return { t, stage: VB.prologue.stage, zone: VB.G.zone, alive: VB.P.alive, used: B.used, blocked: B.blocked };
  }, { which, modes, budget });
  try {
    await click(btn('Begin story'));
    await bot();
    await p.sim(.1);
    assert.equal(await stage(), 'flight');
    assert.equal(await p.evaluate(() => VB.G.zone), 'space');
    await p.waitForTimeout(1700); await shot('veyra-orbit');
    assert.equal((await runUntil('rings', ['flight'], 26)).stage, 'battle', 'both guide rings passed by input');
    assert.equal((await local()).flags.prologue, 'battle');

    // A named negative-control fixture hits the ship; retry is the real UI button.
    await p.evaluate(() => VB.P.hit(9999));
    await click(btn('Get back up'));
    assert.equal(await stage(), 'battle');
    assert.equal(await p.evaluate(() => VB.G.ents.filter(e => e.alive && /^Rake /.test(e.name)).length), 2);
    assert.equal((await local()).credits, 250);
    await p.evaluate(() => {
      const shuttle = VB.G.ents.find(e => e.name === 'Ashwater relay shuttle');
      shuttle.hit(9999, VB.G.ents.find(e => /^Rake /.test(e.name)));
      B.sim(.06);
    });
    assert.equal(await stage(), 'battle', 'the loss of the escort rewinds the interception');
    assert.equal(await p.evaluate(() => VB.G.ents.filter(e => e.alive && e.name === 'Ashwater relay shuttle').length), 1);
    await shot('dogfight');
    const dogfight = await runUntil('dogfight', ['battle'], 84);
    assert.equal(dogfight.stage, 'chart', JSON.stringify(dogfight));

    await p.evaluate(() => { B.tap('KeyM'); B.sim(.06); });
    await p.waitForTimeout(300);
    const kh = p.locator('.map .places li').filter({ has: p.locator('b', { hasText: /^Kharuun$/ }) });
    await shot('chart');
    await click(kh.getByRole('button', { name: /skip drive/i }));
    await p.evaluate(async () => {
      for (let i = 0; i < 300 && VB.G.skip; i++) { B.sim(.05); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
    });
    const landed = await runUntil('descend', ['chart'], 42);
    assert.equal(landed.stage, 'walk', JSON.stringify(landed));
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun');
    assert.equal((await local()).last, 'halden', 'portable save anchor is still Halden');
    await p.waitForTimeout(800); await shot('kharuun-relay');

    await p.reload();
    await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
    await click(btn('Continue'));
    await bot();
    assert.equal(await stage(), 'walk');
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun');
    assert.equal((await runUntil('walk', ['walk'], 18)).stage, 'defend');
    const drones = await runUntil('drones', ['defend'], 30);
    assert.equal(drones.stage, 'listen', JSON.stringify(drones));
    await shot('relay-clear');
    const handoff = await runUntil('relay', ['listen'], 14);
    assert.equal(handoff.open, true, JSON.stringify(handoff));
    for (let i = 0; i < 7 && await p.locator('.talk button.next:visible').count(); i++) {
      await p.waitForTimeout(220); await click(p.locator('.talk button.next:visible'));
    }
    await click(p.locator('.talk button.opt').filter({ hasText: /Continue to Halden Terrace/ }));
    await p.sim(.2);
    assert.equal(await stage(), null);
    assert.equal(await p.evaluate(() => VB.G.zone), 'city');
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);
    const save = await local();
    assert.equal(save.v, 2); assert.equal(save.story, 0); assert.equal(save.credits, 250);
    assert.equal(save.flags.prologue, undefined); assert.equal(save.flags.hush, undefined);
    assert.equal(save.flags.kharuun, undefined, 'the historical visit does not advance Kharuun’s campaign');
    await p.waitForTimeout(1790); await shot('halden');
    await p.reload();
    await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
    await click(btn('Continue'));
    assert.equal(await stage(), null);
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);

    if (touch) {
      for (const k of ['thr', 'stick', 'fire', 'target', 'map']) assert.ok(dogfight.used?.[k] || landed.used?.[k] || drones.used?.[k], k + ' used by touch');
    }
    assert.deepEqual(p.errs, []);
    console.log(`ok    ${device}: orbital flight and battle, free checkpoint retry, chart skip and landing, ground movement/defense, relay, old opening and Continue`);
  } finally {
    await b.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
