// Matched normal gameplay-distance view at the new captain's console.
// ROOT=<baseline checkout> permits the unchanged source to be captured from
// the same coordinates; use an explicit output path for screenshots.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const root = process.env.ROOT || path.resolve(__dirname, '..');
const { open } = require(path.join(root, 'tests/lib.cjs'));
const phone = process.argv.includes('phone'), candidate = !process.env.ROOT;
const out = process.env.SCREENSHOTS || '/tmp/captain-helm-evidence';
const ids = (process.env.HELM_HULLS || 'sentinel,resolute,horizon,ark,eternity').split(',');
(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800,
    touch: phone, tap: phone, freePointer: true, init: [() => {
      if (localStorage.getItem('veyra-burning-2-slot1')) return;
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, credits: 5000, last: 'owned-capital-berth', lastZone: 'space',
        ship: 'kestrel', owned: ['kestrel'],
        flags: { orbit: 1, flown: 1, capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel' } }
      }));
    }] });
  fs.mkdirSync(out,{recursive:true});
  const press = async l => phone ? l.tap({timeout:30000}) : l.click({timeout:30000});
  const act = async () => {
    if (phone) await p.tap('[data-act="act"]'); else await p.keyboard.press('KeyE');
    await p.sim(.25); await p.waitForTimeout(400);
  };
  try {
    await press(p.getByRole('button',{name:'Continue',exact:true}));
    await p.settleScene();
    for (const id of ids) {
      await p.evaluate(async id => {
        const { G } = VB;
        if (G.flags.capitalFleet.active !== id) {
          G.flags.capitalFleet = { owned: { [id]: { owned: true } }, active: id };
          await VB.spawnAt('cinder','space'); VB.step(1/30);
          await VB.spawnAt('owned-capital-berth','space');
        }
      },id);
      const frame = await p.evaluate(async ({id,candidate}) => {
        const { G, P } = VB, pl = G.places.find(q => q.id === 'owned-capital-berth');
        const m = await import('/js/capital-viewport.js'), b = {id,cap:pl.cap,pl}, g = m.bridgeGlass(b), o = pl.cap.pos;
        // Identical floor-space coordinates relative to the forward wall before/after.
        const at = {x:o.x + g.x + 2.8,y:pl.y,z:o.z + g.z + 15.4};
        G.api.placeAtPoint(at.x,at.y,at.z); P.yaw = Math.PI + .2; P.camYaw = .2; P.camPitch = -.1;
        for(let i=0;i<20;i++) VB.step(1/30);
        VB.draw();
        const r=VB.renderer.info; return {draws:r.render.calls,triangles:r.render.triangles,
          geometries:r.memory.geometries,textures:r.memory.textures,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
          pose:candidate ? m.captainHelmPose(b).seat.toArray() : null};
      },{id,candidate});
      await p.waitForTimeout(300); await p.evaluate(()=> VB.draw());
      await p.screenshot({ path:path.join(out, `${id}-${phone?'phone':'desktop'}-${candidate?'after':'before'}.png`) });
      const limits=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heap:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heap:245};
      assert.ok(Object.entries(limits).every(([k,v])=>frame[k]===null||frame[k]<=v),id+' unchanged render budgets '+JSON.stringify(frame));
      if (candidate) {
        await p.evaluate(()=>{
          const {G,P}=VB, pl=G.places.find(q=>q.id==='owned-capital-berth'), a=pl.spots.briefCapitalHelm;
          G.api.placeAtPoint(a.x,a.y,a.z); P.yaw=Math.PI; P.camYaw=0; P.camPitch=-.08;
          for(let i=0;i<10;i++)VB.step(1/30);
          VB.draw();
        });
        await act();
        assert.ok(await p.locator('.helm-panel').isVisible(),id+' actual physical helm interaction');
        await p.evaluate(()=>VB.draw());
        await p.screenshot({path:path.join(out,`${id}-${phone?'phone':'desktop'}-helm.png`)});
        if(phone) await press(p.locator('.helm-panel').getByRole('button',{name:'Leave the wheel',exact:true})); else await act();
        assert.ok(!(await p.locator('.helm-panel').isVisible()),id+' leaves helm by actual control');
      }
      console.log('PASS',id,phone?'touch':'desktop',JSON.stringify(frame));
    }
    assert.equal(p.errs.length,0);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
