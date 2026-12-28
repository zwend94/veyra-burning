// The three guns on foot: switched by keys, and each behaves as described.
require('./lib.cjs').run(async p => {
  const r = await p.evaluate(async () => {
    const { G, P } = VB, o = { shots: [] }, run = s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); }, key = (code, type) => dispatchEvent(new KeyboardEvent(type, { code })), tap = c => { key(c, 'keydown'); VB.step(1 / 30); key(c, 'keyup'); run(.4); };
    VB.spawnAt('halden'); run(.5); P.maxHp = P.hp = 9999;
    const { bolts } = await import('/js/fx.js'), live = () => bolts.filter(b => b.on && b.own === P);
    for (const c of ['Digit1', 'Digit2', 'Digit3']) {
      tap(c); run(1.5); P.energy = 0; P.aim = 1; P.cd = 0; bolts.forEach(b => b.on = false); const c0 = document.querySelector('canvas');
      c0.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true })); if (document.pointerLockElement !== c0) c0.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }));
      for (let i = 0; i < 20 && !live().length; i++) { P.aim = 1; VB.step(1 / 30); } dispatchEvent(new MouseEvent('mouseup', { button: 0 }));
      const l = live(); o.shots.push({ w: P.weapon, n: l.length, dmg: l[0]?.dmg, heat: +P.energy.toFixed(2) }); run(1.5);
    }
    tap('KeyQ'); o.wrap = P.weapon; return o;
  });
  console.log(JSON.stringify(r)); const [a, b, c] = r.shots;
  p.ok(a.w === 0 && b.w === 1 && c.w === 2 && r.wrap === 0, '1 2 3 and Q switch weapons'); p.ok(a.n === 1 && b.n === 8 && c.n === 1, 'sidearm and longbolt fire one bolt, scattergun eight'); p.ok(c.dmg > 90 && c.heat > a.heat, 'longbolt hits hardest and runs hot');
}).catch(e => { console.log(e); process.exit(1); });
