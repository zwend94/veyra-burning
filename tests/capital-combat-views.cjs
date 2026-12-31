// Ordinary desktop mouse/keyboard and real-touch helm controls. Only the
// owned-berth starting point and enemy encounter positions are staged.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const touch = process.argv.includes('phone');
(async () => {
  const [browser, p] = await open({
    ...(touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 800, freePointer: true }),
    init: [() => {
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      if (localStorage.getItem('veyra-burning-2-slot1')) return;
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, credits: 5000000, last: 'owned-capital-berth', lastZone: 'space',
        ship: 'kestrel', owned: ['kestrel'],
        flags: { orbit: 1, flown: 1, capitalFleet: { owned: { horizon: { owned: true } }, active: 'horizon' },
          capitalCommand: { next: 18, hulls: { horizon: { wing: [{ id: 17, k: 'interceptor' }] } } } }
      }));
    }]
  });
  const panel = p.locator('.fleet-panel'), helm = p.locator('.helm-panel');
  const use = async node => {
    if (touch) await node.tap(); else await node.click();
    await p.sim(.05, 1/30);
  };
  const key = async k => { await p.keyboard.press(k); await p.sim(.1, 1/30); };
  const sample = () => p.evaluate(async () => {
    const G = VB.G, fleet = G.armada, r = fleet.report(), { bolts } = await import('/js/fx.js');
    const t = fleet.battle.vessels.find(v => v.name === 'Range cutter');
    return { flag: r.flag.id, marked: r.mark?.id, name: r.mark?.name, locked: r.locked, reason: r.secondary,
      ordnance: r.ordnance.name, cooldowns: { ...r.flag.ordnance }, order: r.order, form: r.form,
      wingOrder: r.flag.wingOrder || null, wings: r.wings, stores: (await import('/js/capital-command.js')).capitalSupply(G).now,
      tShield: t?.faces.reduce((n,v) => n + v,0),
      bolts: bolts.filter(s => s.on && s.own?.vessel === r.flag).map(s => ({ type: s.ordnance, core: s.core }))
    };
  });
  const beside = async (x,z) => p.evaluate(([x,z]) => {
    const fleet = VB.G.armada, flag = fleet.flag;
    let t = fleet.battle.vessels.find(v => v.name === 'Range cutter');
    if (!t) { t = fleet.battle.add({ hull: 'horizon', model: 'horizon', name: 'Range cutter', faction: 'pirate', angry: true, tough: 8, pos: flag.at.clone() }); t.hold = true; }
    t.at.copy(flag.at); t.at.x += x; t.at.z += z;
  },[x,z]);
  try {
    await use(p.getByRole('button',{name:'Continue',exact:true}));
    await p.waitForFunction(() => VB.G.zone==='space' && VB.G.mode==='foot',null,{polling:100,timeout:90000});
    await p.settleScene();
    await p.evaluate(() => {
      const G = VB.G, h = G.places.find(pl => pl.id === 'owned-capital-berth').spots.briefCapitalHelm;
      G.api.placeAtPoint(h.x,h.y,h.z+1);
    });
    await p.sim(.8, 1/30);
    if (touch) await use(p.locator('.tb[data-act=act]')); else await key('KeyE');
    await p.sim(.35, 1/30);
    assert.ok(await panel.isVisible());
    await beside(60,-1200); await p.sim(4,1/30);
    if (touch) await use(panel.getByRole('button',{name:'Target'})); else await key('KeyR');
    await p.sim(1,1/30);
    assert.equal((await sample()).name,'Range cutter');
    assert.ok((await sample()).locked >= 1);
    const shoot = async button => {
      if (touch) await use(panel.getByRole('button',{name:button==='left'? /^Primary/: /^Fire secondary:/}));
      else await p.mouse.click(620,365,{button});
      await p.sim(.14,1/30);
    };
    const switchTo = async label => {
      const prev = await sample();
      if (touch) await use(helm.getByRole('button',{name:/View:/})); else await key('KeyV');
      await p.sim(.13,1/30);
      assert.ok(await helm.getByRole('button',{name:'View: '+label}).isVisible());
      const now = await sample();
      for (const k of ['flag','marked','ordnance','cooldowns','stores','order','form','wingOrder']) assert.deepEqual(now[k],prev[k],k+' persists across '+label);
      assert.equal(now.locked,prev.locked,'lock persists across view change');
    };
    for (const [i,mode,secondary,cost] of [[0,'bridge','missile',2],[1,'outside','ion',3],[2,'overhead','torpedo',5]]) {
      if (i) await switchTo(mode);
      if (i === 2) { await beside(920,-860); await p.sim(1.2,1/30); }
      assert.ok(await p.locator('.helm-reticle').isVisible(),mode+' bore');
      assert.ok(await p.locator('.helm-target').isVisible(),mode+' selected target ring/arrow');
      assert.ok(await p.locator('.helm-target.locked').isVisible(),mode+' locked target');
      for (const name of [/Primary:/,/Fire secondary:/,/Cycle secondary:/,/Broadside:/,/Target/,/Launch|Recall/,/Fleet/]) assert.ok(await panel.getByRole('button',{name}).first().isVisible(),mode+' '+name);
      await p.shot((touch?'phone':'desktop')+'-capital-combat-'+mode);
      if (touch) {
        const fit = await panel.evaluate(el => {
          const clip = el.getBoundingClientRect();
          const rows = [...el.querySelectorAll('button')].filter(b=>!b.hidden).map(b=>{
            const r=b.getBoundingClientRect(); return { name:b.textContent, top:r.top, bottom:r.bottom, height:r.height };
          });
          return { rows, top:clip.top, bottom:clip.bottom, ok:rows.every(r=>r.height>=40 && r.bottom<=Math.min(innerHeight,clip.bottom)+.5 && r.top>=Math.max(0,clip.top)-.5) };
        });
        assert.ok(fit.ok,mode+' controls fit landscape '+JSON.stringify(fit));
      }
      // Same keys and hit handlers independent of perspective.
      const before = await sample(); await shoot('left');
      assert.ok((await sample()).bolts.some(s=>s.core&&!s.type),mode+' manual primary');
      await p.sim(2.4,1/30);
      await shoot('right'); const after = await sample();
      assert.equal(before.stores-after.stores,cost,mode+' store cost');
      assert.ok(after.bolts.some(s=>s.type===secondary)||secondary==='ion'&&after.tShield<before.tShield,mode+' secondary fires');
      // Open the command menu in every view, then leave it without changing
      // ship/weapon selection. It is one menu, not separate combat states.
      if (touch) await use(panel.getByRole('button',{name:'Fleet'})); else await key('Digit9');
      await p.getByRole('heading',{name:'Fleet command',exact:true}).waitFor();
      await p.waitForTimeout(250); await use(p.getByRole('button',{name:'Leave',exact:true}));
      await p.sim(.25,1/30);
      assert.equal((await sample()).marked,before.marked,mode+' fleet command preserves mark');
      if (touch) await use(panel.getByRole('button',{name:/Launch|Recall/})); else await key('KeyG');
      await p.sim(.35,1/30);
      assert.ok(['attack','recall'].includes((await sample()).wingOrder),mode+' fighter order');
      if (i<2) {
        if (touch) await use(panel.getByRole('button',{name:/Cycle secondary:/})); else await key('KeyQ');
        await p.sim(1,1/30);
      }
    }
    await switchTo('bridge');
    assert.ok(await p.locator('.helm-reticle').isVisible());
    assert.ok(await p.locator('.helm-target.locked').isVisible());
    assert.equal(p.errs.length,0);
    console.log('PASS '+(touch?'real landscape touch':'desktop mouse/keys')+': bridge/outside/overhead targeting, lock, live projectiles, store use, fighter orders and Fleet menu, state preserved on camera changes');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
