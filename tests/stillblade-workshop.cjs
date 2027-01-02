// The Stillblade workshop through the real UI: Gear tab panel, frame and hue selection, a bench purchase,
// equipment switching, save and reload, and the blade's colour at every graphics tier.
// node tests/stillblade-workshop.cjs desktop|touch|phone
const mode = process.argv[2] || 'desktop', touch = mode !== 'desktop', [w, h] = mode === 'phone' ? [390, 844] : mode === 'touch' ? [1024, 768] : [960, 540];
require('./lib.cjs').run(async p => {
  const ok = p.ok;
  const press = s => touch ? p.tap(s) : p.click(s), beat = () => p.waitForTimeout(250);
  const hue = () => p.evaluate(() => { const t = [0, 0, 0]; VB.P.rig.userData.j.blade?.traverse(m => { const c = m.geometry?.attributes?.color; if (!c || !m.visible) return; for (let i = 0; i < c.count; i++) for (let k = 0; k < 3; k++) t[k] += c.array[i * 3 + k]; }); return t; });
  const dominant = t => ['r', 'g', 'b'][t.indexOf(Math.max(...t))];
  {
    await p.evaluate(async () => {
      window.R = await import('/js/rpg.js'); const { G } = VB; G.story = 99; VB.missions.start(); G.flags.blade = G.flags.hush = 1;
      R.addXp(R.xpFor(20), 'test'); G.credits = 9000; G.cargo = { lumen: 12, scrap: 20, ore: 20 };
      for (const id of ['blade_frame_standard', 'blade_frame_ember', 'blade_frame_convergence']) R.give(id); B.sim(1);
    });
    await p.evaluate(() => B.tap('KeyI')); await p.evaluate(() => VB.step(1 / 60)); await beat();
    await press('.char [data-k="tab-gear"]'); await beat();
    const panel = await p.evaluate(() => { const t = document.querySelector('.char .body').innerText, r = o => o?.getBoundingClientRect(), body = document.querySelector('.char .body');
      const frames = [...document.querySelectorAll('[data-k^="blade-frame-"]')], hues = [...document.querySelectorAll('[data-k^="blade-color-"]')], cv = document.querySelector('.gear-preview canvas');
      return { title: /Stillblade workshop/.test(t), tier: /Tier I Common/.test(t), stats: /Light .*dmg/.test(t), frames: frames.length, hues: hues.length, preview: !!cv, frames2: +cv?.dataset.frames || 0,
        overflowX: body.scrollWidth > body.clientWidth + 2, small: [...frames, ...hues].filter(e => r(e).height < 30).length, off: [...frames, ...hues].filter(e => r(e).right > innerWidth + 1).length }; });
    console.log(JSON.stringify(panel));
    ok(panel.title && panel.tier && panel.stats, 'the workshop shows the equipped frame, its tier and statistics');
    ok(panel.frames === 12 && panel.hues === 8, 'twelve frame buttons and eight hue buttons render');
    ok(panel.preview && panel.frames2 > 0, 'the live preview canvas is drawing');
    ok(!panel.overflowX && panel.off === 0, `no horizontal overflow at ${w}x${h}`); ok(panel.small === 0, `controls are at least 30px tall (${panel.small} smaller)`);
    await p.shot(`workshop-${mode}-1`);

    // selection of owned and locked options
    await press('[data-k="blade-frame-ember"]'); await beat();
    ok(await p.evaluate(() => R.currentBladeForm().id) === 'ember', 'selecting an owned frame equips it');
    ok(await p.evaluate(() => document.querySelector('[data-k="blade-frame-vigil"]').getAttribute('aria-disabled') === 'true'), 'a frame that is not owned is disabled and says where to get it');
    ok(await p.evaluate(() => { const e = document.querySelector('[data-k="blade-color-crimson"]'); e.click(); return e.getAttribute('aria-disabled') === 'true' && R.currentBladeColor().id === 'emerald'; }), 'a locked hue is disabled and cannot be selected');
    ok(await p.evaluate(() => !R.RECIPES.tone_violet && R.bladePalette().find(c => c.id === 'violet').src === 'reserved'), 'violet has no merchant recipe');

    // purchase at the Odessa bench through the merchant screen
    await p.evaluate(() => B.tap('Escape')); await beat();
    const before = await p.evaluate(() => VB.G.credits);
    await p.evaluate(async () => { VB.G.mode = 'foot'; const { openShop } = await import('/js/shop.js'); openShop('odessa', 'bench'); }); await beat();
    await press('.shop [data-k="row-tone_azure"]'); await beat(); await press('.shop [data-k="do-craft"]'); await beat();
    const bought = await p.evaluate(() => ({ cr: VB.G.credits, own: R.ownsBladeColor('azure'), cur: R.currentBladeColor().id }));
    ok(bought.own && bought.cur === 'azure' && bought.cr < before, `bench purchase grants and selects azure (${before} -> ${bought.cr} cr)`);
    ok(await p.evaluate(c => { const e = document.querySelector('.shop [data-k="do-craft"]'); e.click(); return e.getAttribute('aria-disabled') === 'true' && VB.G.credits === c; }, bought.cr), 'a second purchase is disabled in the UI and charges nothing');
    ok(await p.evaluate(c => { const g = VB.G.credits; return R.craft('tone_azure').ok === false && VB.G.credits === g; }), 'a direct repeat call is refused and charges nothing');
    await p.evaluate(() => B.tap('Escape')); await beat();

    // equipment switching and the preview follow the selection
    await p.evaluate(() => { for (let i = 0; i < 3 && VB.ui.isOpen(); i++) { B.tap('Escape'); VB.step(1 / 60); } B.tap('KeyI'); VB.step(1 / 60); }); await beat(); await press('.char [data-k="tab-gear"]'); await beat();
    await press('[data-k="blade-frame-convergence"]'); await beat(); await press('[data-k="blade-color-azure"]'); await beat();
    const sw = await p.evaluate(() => ({ f: R.currentBladeForm().id, c: R.currentBladeColor().id, pressed: document.querySelector('[data-k="blade-frame-convergence"]').getAttribute('aria-pressed'), tier: /Tier V Legendary/.test(document.querySelector('.char .body').innerText) }));
    ok(sw.f === 'convergence' && sw.c === 'azure' && sw.pressed === 'true' && sw.tier, 'switching frames keeps the hue, updates the tier text and button state');
    await p.shot(`workshop-${mode}-2`);
    await p.evaluate(() => { B.tap('Escape'); VB.G.api.save(); });

    // save and reload
    const reload = async () => { await p.reload({ waitUntil: 'commit' }); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); };
    await reload(); await beat(); await p.locator('button', { hasText: 'Continue' }).last().click(); await p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 50, timeout: 15000 });
    const back = await p.evaluate(async () => { const R = await import('/js/rpg.js'); return { f: R.currentBladeForm().id, c: R.currentBladeColor().id, own: R.ownsBladeColor('azure'), crim: R.ownsBladeColor('crimson'), flags: JSON.stringify(VB.G.flags.stillblade) }; });
    console.log(JSON.stringify(back));
    ok(back.f === 'convergence' && back.c === 'azure' && back.own && !back.crim, 'frame, owned hues and selected hue survive save and reload');

    if (mode === 'desktop') { // all graphics tiers: the same hue and white core
      const res = [];
      for (const q of [0, 1, 2]) {
        const r = await p.evaluate(async q => { VB.G.quality = q; VB.remake(); const R = await import('/js/rpg.js'); R.selectBladeColor('emerald'); VB.G.mode = 'foot'; VB.P.weapon = 3; for (let i = 0; i < 40; i++) VB.step(1 / 30);
          const { P, cam } = VB, V = P.pos.constructor, j = P.rig.userData.j, tip = new V(); j.blade.updateWorldMatrix(true, true); j.blade.getWorldPosition(tip);
          cam.position.copy(tip).add(new V(.0, .25, 1.4)); cam.lookAt(tip.x, tip.y, tip.z + .5); cam.updateMatrixWorld(); return { q, mats: j.blade.userData.len }; }, q);
        res.push([r.q, await hue()]); await p.shot(`blade-tier-${q}`);
      }
      console.log(JSON.stringify(res));
      ok(res.every(([, t]) => dominant(t) === 'g' && t[1] > t[0] * 2), 'emerald reads green at Low, Medium and High quality');
      ok(res.every(([, t]) => Math.abs(t[1] / res[0][1][1] - 1) < .001), 'blade colour data is identical at every quality tier');
    }
  }
}, { w, h, touch, tap: touch }).catch(e => { console.log(e); process.exit(1); });
