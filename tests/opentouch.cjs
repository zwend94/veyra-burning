// The whole opening with thumbs: talk to Odessa, board, fly Dead Weight, land at the Canopy and hand Marsh the crate.
// node tests/opentouch.cjs phone|phone-wide|tablet|tablet-wide
const SIZES = { phone: [390, 844], 'phone-wide': [844, 390], tablet: [820, 1180], 'tablet-wide': [1180, 820] }, name = process.argv[2] || 'phone', [w, h] = SIZES[name], path = require('path');
require('./lib.cjs').run(async p => {
  for (const f of ['touchbot.js', 'pilot.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
  const play = over => p.evaluate(async over => (await PILOT).play(1, 240000, 1200, over ? () => new RegExp(over).test(B.obj()) : undefined), over);
  const say = r => { for (const l of r.log.splice(0)) console.log(`  ${String(l.s).padStart(4)}s  ${l.step}  (hull ${l.hull}, deaths ${l.deaths})`); };
  let r = await play('hold alongside'); await p.evaluate(() => { for (let i = 0; i < 60; i++) VB.step(1 / 30); }); await p.shot(`opentouch-${name}-1`);
  const hint = await p.evaluate(() => ({ text: document.querySelector('.obj .hint')?.innerText || '', shown: !!document.querySelector('.obj .hint kbd')?.offsetParent, coach: document.body.dataset.coach, rects: Object.fromEntries(['.obj', '#tl-thr'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [q, [r.left, r.top, r.right, r.bottom].map(Math.round)]; })), over: [...document.querySelectorAll('.tb, #tl-thr')].filter(e => { const a = e.getBoundingClientRect(), b = document.querySelector('.obj').getBoundingClientRect(); return e.offsetParent && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2; }).map(e => e.id || e.dataset.act) }));
  p.ok(/Speed slider/.test(hint.text) && hint.shown && /thr/.test(hint.coach) && !hint.over.length, `the prompt names the Speed slider and covers no control ${JSON.stringify(hint)}`);
  for (const [n, at] of [[2, 'jammed clamps'], [3, 'traffic lanes'], [4, 'open sky'], [5, 'Canopy']]) { r = await play(at); await p.evaluate(() => { for (let i = 0; i < 20; i++) VB.step(1 / 30); }); await p.shot(`opentouch-${name}-${n}`); }
  r = await play(); say(r); const b = await p.evaluate(() => [B.used, B.blocked]); console.log(JSON.stringify(b)); if (!r.done) console.log('STOPPED AT', JSON.stringify(r.now));
  p.ok(r.done, `the opening finished by touch at ${w}x${h} in ${r.t}s, ${r.deaths} deaths`); p.ok(r.deaths === 0, 'without dying');
  p.ok(b[0].thr && b[0].stick && b[0].fire && b[0].boost && b[0].roll, 'slider, stick, Fire, Boost and Roll were all used');
}, { touch: true, w, h }).catch(e => { console.log(e); process.exit(1); });
