// Exercise the desktop fire binding through DOM events in each gameplay mode.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');

(async () => {
  const [browser, page] = await open({
    init: [() => {
      // Exercise the cursor fallback and keep the test independent of graphics performance.
      HTMLCanvasElement.prototype.requestPointerLock = undefined;
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    }],
  });
  try {
    await page.waitForFunction(() => document.querySelector('.screen.title nav button'), null, { polling: 100, timeout: 90000 });
    const checks = await page.evaluate(async () => {
      const { G, P } = VB;
      const { down, hit, pollInput, releaseAll } = await import('/js/input.js');
      const { swinging } = await import('/js/melee.js');
      const { enterRover, makeRover } = await import('/js/player.js');
      const checks = {};
      const key = (on, code = 'ControlLeft', repeat = false) =>
        (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, repeat, ctrlKey: on && code === 'ControlLeft', bubbles: true, cancelable: true }));
      const canvas = document.querySelector('#view');
      const mouse = on => (on ? canvas : window).dispatchEvent(new MouseEvent(on ? 'mousedown' : 'mouseup', { button: 0, bubbles: true }));
      const step = () => VB.step(1 / 60);
      const frames = n => { for (let i = 0; i < n; i++) step(); };

      VB.ui.close();
      VB.begin(true, 1);
      G.story = 99;
      VB.missions.start();
      VB.ui.close();
      VB.spawnAt('halden');
      releaseAll();
      key(true, 'ControlRight');
      checks['Right Ctrl is unbound'] = !down('fire') && !down('down');
      key(false, 'ControlRight');

      if (key(true)) throw new Error(`Gameplay did not handle Left Ctrl (screen open: ${VB.ui.isOpen()}, frozen: ${G.frozen}, mode: ${G.mode})`);
      checks['Left Ctrl sets a held fire action and a single press edge'] = down('fire') && hit('fire') && !hit('fire');
      key(true, 'ControlLeft', true);
      checks['Keyboard repeat does not create another press edge'] = down('fire') && !hit('fire');
      key(false);
      checks['Left Ctrl release clears held fire'] = !down('fire');

      let padPressed = false;
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [{ axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, (_, i) => ({ pressed: i === 7 && padPressed })) }],
      });
      padPressed = true;
      pollInput(1 / 60, false);
      key(true);
      key(false);
      checks['Gamepad RT and Left Ctrl have independent held states'] = down('fire') && hit('fire') && !hit('fire');
      padPressed = false;
      pollInput(1 / 60, false);
      checks['Releasing gamepad RT clears its own fire state'] = !down('fire');

      P.cd = 0;
      P.aim = 1;
      key(true);
      step();
      checks['Tapping Left Ctrl fires the sidearm'] = P.cd > 0;
      const firstCooldown = P.cd;
      let repeated = false;
      for (let i = 0; i < 20; i++) {
        const before = P.cd;
        step();
        repeated ||= P.cd > before;
      }
      checks['Holding Left Ctrl keeps firing the sidearm'] = firstCooldown > 0 && repeated;
      key(false);
      mouse(true);
      checks['Left click sets held fire and a press edge on its own'] = down('fire') && hit('fire');
      key(true);
      key(false);
      checks['Left click still holds fire after Left Ctrl is released'] = down('fire');
      key(true);
      mouse(false);
      checks['Left Ctrl still holds fire after left click is released'] = down('fire');
      dispatchEvent(new Event('blur'));
      checks['Losing focus releases fire and clears its edge'] = !down('fire') && !hit('fire');

      G.flags.blade = 1;
      key(true, 'Digit4');
      step();
      key(false, 'Digit4');
      frames(45);
      key(true);
      key(false);
      step();
      checks['A quick Left Ctrl tap starts a Stillblade strike'] = swinging();
      frames(60);
      key(true);
      step();
      const waiting = !swinging();
      frames(30);
      checks['Holding Left Ctrl starts a charged Stillblade strike'] = waiting && swinging();
      key(false);

      VB.spawnAt('meridian');
      const ship = G.vehicles.find(v => v.owned);
      VB.enter(ship);
      frames(240);
      ship.pos.set(0, 3000, 0);
      ship.q.identity();
      ship.cd = 0;
      const gunIndex = ship.gi;
      key(true);
      step();
      checks['Tapping Left Ctrl fires ship guns in orbit without applying descent'] = G.mode === 'fly' && G.zone === 'space' && ship.gi > gunIndex && !down('down');
      const afterTap = ship.gi;
      frames(30);
      key(false);
      checks['Holding Left Ctrl keeps firing ship guns'] = ship.gi > afterTap;
      key(true, 'KeyC');
      checks['C still applies descent independently of fire'] = down('down') && !down('fire');
      key(false, 'KeyC');

      // Kharuun is deferred; await the existing registered recovery before
      // creating a ground vehicle. The rover must really be entered on foot.
      await VB.spawnAt('ashwater','kharuun');
      if(G.zone!=='kharuun'||G.mode!=='foot')throw new Error('Ashwater recovery did not settle before Dustrunner fixture');
      const rover = makeRover(P.pos, 0);
      enterRover(rover);
      key(true, 'KeyW');
      frames(10);
      const throttle = rover.thr;
      key(true);
      mouse(true);
      frames(10);
      checks['The unarmed Dustrunner still drives while fire is held'] = G.mode === 'drive' && throttle > 0 && rover.thr > throttle;
      key(false);
      mouse(false);
      key(false, 'KeyW');
      VB.ui.controls();
      const menu = document.querySelector('#ui').textContent;
      checks['Controls menu lists both desktop fire bindings on foot and in flight'] =
        menu.split('Left mouse or Left Ctrl').length === 3;
      return checks;
    });
    const failures = Object.entries(checks).filter(([, passed]) => !passed).map(([name]) => name);
    for (const [name, passed] of Object.entries(checks)) console.log((passed ? 'ok    ' : 'FAIL  ') + name);
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
})().catch(e => { console.log(e); process.exit(1); });
