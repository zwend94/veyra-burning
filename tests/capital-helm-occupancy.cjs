// Ordinary controls from a seeded owned-berth checkpoint; test actual player rig,
// physically mounted seat, view switching and release back onto the clear deck.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone'), hull = process.argv.find(x => x === 'sentinel' || x === 'eternity') || 'sentinel';
(async () => {
  const init = new Function(`if (!localStorage.getItem('veyra-burning-2-slot1')) {
    localStorage.setItem('veyra-burning-set', JSON.stringify({quality:0}));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v:2, story:99, last:'owned-capital-berth', lastZone:'kharuun-orbit', ship:'kestrel', owned:['kestrel'],
      flags:{orbit:1, flown:1, capitalFleet:{owned:{${hull}:{owned:true}},active:'${hull}',zone:'kharuun-orbit'}}
    }));
  }`);
  const [browser,p] = await open({w: phone ? 844 : 1280,h:phone ? 390 : 800,touch:phone,tap:phone,freePointer:true,init:[init]});
  const use = b => phone ? b.tap() : b.click();
  const panel = name => p.locator('.helm-panel').getByRole('button',{name});
  const sample = () => p.evaluate(async () => {
    const {deck} = await import('/js/capital-frame.js');
    const {captainHelmPose} = await import('/js/capital-viewport.js');
    const {seat,eye,approach} = captainHelmPose(deck.berth);
    const {P,G,cam} = VB, rig=P.rig;
    rig.updateMatrixWorld(true);
    const hip=rig.userData.j.hips.getWorldPosition(seat.clone());
    return {seatError:hip.distanceTo(seat),eyeError:cam.position.distanceTo(eye),exitError:P.body.p.distanceTo(approach),
      seated:rig.userData.a.sit,visible:rig.visible,onScene:rig.parent===G.sceneRoot,near:deck.berth.id};
  });
  try {
    await use(p.getByRole('button',{name:'Continue',exact:true}));
    await p.settleScene();
    await p.evaluate(async () => {
      const {deck}=await import('/js/capital-frame.js');
      const {captainHelmPose}=await import('/js/capital-viewport.js');
      const {approach}=captainHelmPose(deck.berth);
      VB.G.api.placeAtPoint(approach.x,approach.y,approach.z);
    });
    await p.sim(.4);
    assert.match(await p.locator('.msgs .prompt').textContent(),/Take the helm/);
    if(phone) await p.locator('#touch [data-act=act]').tap(); else await p.keyboard.press('KeyE');
    await p.sim(.3);
    assert.ok(await panel(/View: bridge/).isVisible());
    const seated=await sample();
    assert.ok(seated.visible && seated.onScene && seated.seated>.99,JSON.stringify(seated));
    assert.ok(seated.seatError<.02 && seated.eyeError<.02,JSON.stringify(seated));
    await p.shot('captain-seat-'+hull+'-'+(phone?'phone':'desktop')+'-bridge');
    const firstView = await p.evaluate(async () => {
      const {deck}=await import('/js/capital-frame.js');
      const local=VB.cam.position.clone().sub(deck.berth.cap.pos);
      const section=deck.berth.interior.sections.find(s => local.z >= s.room.z0 && local.z <= s.room.z1);
      return {prepared: !!section?.built && !!section?.visible,
        panes:deck.berth.cap.group.children.filter(o=>o.name==='live window').length,
        aboard:deck.aboard, free:deck.free};
    });
    assert.ok(firstView.prepared && firstView.panes>=2 && firstView.aboard && !firstView.free,JSON.stringify(firstView));
    await use(panel(/View: bridge/)); await p.sim(.3);
    assert.ok(await panel(/View: outside/).isVisible());
    assert.ok((await sample()).visible && (await sample()).seatError<.02);
    await use(panel(/View: outside/)); await p.sim(.3);
    assert.ok(await panel(/View: overhead/).isVisible());
    assert.ok((await sample()).visible && (await sample()).seatError<.02);
    await use(panel(/View: overhead/)); await p.sim(.3);
    assert.ok((await sample()).eyeError<.02);
    await use(panel('Leave the wheel')); await p.sim(.35);
    const released=await sample();
    assert.ok(released.visible && released.seated<.08 && released.exitError<.12,JSON.stringify(released));
    assert.equal(await panel('Leave the wheel').isVisible(),false);
    await p.shot('captain-seat-'+hull+'-'+(phone?'phone':'desktop')+'-released');
    assert.equal(p.errs.length,0);
    console.log('PASS captain seat '+hull+' '+(phone?'phone':'desktop')+' physical occupancy, eye, all views, and clear release');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
