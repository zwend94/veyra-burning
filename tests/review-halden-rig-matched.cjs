// Odessa's bay in the game: it builds near the player and lets go when they leave, her own
// prompt and story step still work, each counter opens its existing service from a clear
// spot, and a saved position inside the bay loads back. node tests/odessa-workshop.cjs [phone]
const { open, rendererName } = require('./lib.cjs'), assert=require('node:assert/strict'), phone = process.argv[2] === 'phone';
(async () => {
  const [b, p] = await open(phone ? { w: 844, h: 390, touch: true, tap:true,freePointer:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))] } : { w: 960, h: 540,freePointer:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))] }); let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const cdp=await p.context().newCDPSession(p), candidate=process.env.VB_RIG_CANDIDATE==='1';
  const mib=n=>Number.isFinite(n)?+(n/1048576).toFixed(2):null;
  const sample=async name=>{
    await p.waitForTimeout(250);
    const row=await p.evaluate(async name=>{
      const roots=Object.values(VB.G.npcs).filter(q=>q.zone==='city'&&q.place==='halden'),buffers=new Set(),batchBuffers=new Set(),batchSkins=new Set(),actors=[];
      const include=(set,a)=>{const b=(a?.array??a?.data?.array)?.buffer;if(b)set.add(b);};
      for(const q of roots){
        const info={id:q.id,visible:q.group.visible,meshes:0,batch:0,shadow:0,originalParts:0,visibleInvalid:0};
        q.group.traverse(o=>{
          if(o.isMesh){info.meshes++;if(o.name==='namedRigShadow')info.shadow++;if(o.userData.batched)info.originalParts++;
            const isBatch=o.name==='Halden named-rig batch';if(isBatch)info.batch++;
            for(const a of [...Object.values(o.geometry?.attributes??{}),o.geometry?.index]){include(buffers,a);if(isBatch)include(batchBuffers,a);}
            if(isBatch){const tex=o.skeleton?.boneTexture?.image?.data?.buffer;if(tex){buffers.add(tex);batchSkins.add(tex);}}
            if(q.group.visible){let visible=true;for(let m=o;m&&m!==q.group;m=m.parent)if(!m.visible)visible=false;
              if(visible)for(const a of Object.values(o.geometry?.attributes??{}))if(!(a.array??a.data?.array)?.byteLength)info.visibleInvalid++;
            }
          }
        });actors.push(info);
      }
      const timings=[],q=(v,p)=>{v.sort((a,b)=>a-b);return +(v[Math.max(0,Math.ceil(v.length*p)-1)]??0).toFixed(2);};
      for(let lap=0;lap<6;lap++){for(let i=0;i<10;i++){const t=performance.now();VB.step(1/60);timings.push(performance.now()-t);}await new Promise(r=>setTimeout(r,0));}
      const t=performance.now();VB.draw();const drawMs=performance.now()-t,r=VB.renderer.info;
      const city=await import('/js/city.js');
      const sum=s=>[...s].reduce((t,b)=>t+b.byteLength,0);
      return {name,quality:VB.G.quality,zone:VB.G.zone,pos:VB.P.pos.toArray(),draws:r.render.calls,triangles:r.render.triangles,geometries:r.memory.geometries,textures:r.memory.textures,coarseHeapMiB:performance.memory?.usedJSHeapSize/1048576??null,actorBackingBytes:sum(buffers),batchGeometryBytes:sum(batchBuffers),boneTextureBytes:sum(batchSkins),actors,stepP50:q(timings,.5),stepP95:q(timings,.95),stepP99:q(timings,.99),drawMs,archive:city.cityStaticMemory?.(),detail:city.cityDetailMemory?.()};
    }, name);
    const heap=await cdp.send('Runtime.getHeapUsage');row.cdpUsedMiB=mib(heap.usedSize);row.cdpBackingMiB=mib(heap.backingStorageSize);
    console.log('RIG_SAMPLE '+JSON.stringify(row));
    assert.equal(row.quality,0);assert(row.draws>0);assert(row.coarseHeapMiB===null||row.coarseHeapMiB<=(phone?260:245),'unchanged existing heap ceiling');
    assert(row.actors.every(a=>a.visibleInvalid===0),'no visible invalid body backing');
    if(candidate&&name==='workshop')assert(row.actors.some(a=>a.batch&&a.visible),'actual nearby Halden batch is active');
    if(candidate&&['outside district','offworld'].includes(name))assert(row.actors.every(a=>!a.batch),'release batch when leaving view');
    return row;
  };
  try {
    await p.startHalden();
    const setup = async () => p.evaluate(async () => {
      const W = await import('/js/odessa-workshop.js'), world = await import('/js/world.js'), player = await import('/js/player.js');
      const run = s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); };
      const at = (x, z) => { const q = W.odessaWorkshopState().site, c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [q.x + x * c + z * s, q.y, q.z - x * s + z * c]; };
      // stand a step short of the spot, on the room side, looking at it
      const go = (x, z) => { const k = .7 / (Math.hypot(x, z) || 1), [a, y, d] = at(x, z), [e, , f] = at(x - x * k, z - z * k), yaw = Math.atan2(e - a, f - d); player.placePlayer(e, y + .05, f, yaw); VB.P.camYaw = yaw; run(.5); };
      const key = code => { dispatchEvent(new KeyboardEvent('keydown', { code })); run(.1); dispatchEvent(new KeyboardEvent('keyup', { code })); run(.1); };
      window.OW = { W, world, run, at, go, key, prompt: () => document.querySelector('.prompt:not([hidden])')?.innerText.replace(/\s+/g, ' ') || '' };
    });
    await setup();
    await p.evaluate(() => { VB.spawnAt('halden'); OW.go(1, 8.2); });
    await p.evaluate(() => OW.W.odessaWorkshopState().ready);
    const built = await p.evaluate(() => { OW.run(.2); VB.draw(); const q = OW.W.odessaWorkshopState(), g = VB.scene.getObjectByName('Odessa workshop'), names = []; g?.traverse(o => o.name && names.push(o.name)); return { mounted: q.mounted, props: q.props, names }; });
    ok(built.mounted && built.props && ['bay lit', 'bay glow', 'bay props', 'bay hologram', 'bay sparks'].every(n => built.names.includes(n)), `the room is built with its models (${built.names.length} parts)`);
    await p.waitForTimeout(1700);
    await sample('workshop');await p.shot('rig-workshop-'+(phone?'phone':'desktop'));
    // On an ordinary controller, one real move pulse from this clear service approach.
    const prior=await p.evaluate(()=>VB.P.pos.toArray());
    if(phone){const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.55;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+30}]});
      await p.sim(.5,1/30);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{await p.keyboard.down('KeyS');await p.sim(.5,1/30);await p.keyboard.up('KeyS');}
    const moved=await p.evaluate(a=>Math.hypot(VB.P.pos.x-a[0],VB.P.pos.z-a[2]),prior);console.log('RIG_ORDINARY_MOVE '+moved);assert(moved>.05,'ordinary input moves player in workshop approach');
    await p.evaluate(()=>OW.go(1,8.2));await sample('workshop after ordinary move');
    const post = await p.evaluate(() => OW.prompt());
    ok(/Talk to Odessa/.test(post), `her own prompt still shows at her post: ${post}`);
    if(phone){const r=await p.locator('#touch [data-act="act"]').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await p.sim(.12);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.sim(.1);}
    else{await p.keyboard.press('KeyE');await p.sim(.2);}
    await p.waitForTimeout(500);await p.evaluate(()=>OW.run(.2));
    ok(await p.evaluate(() => VB.ui.isOpen() && /Odessa/.test(document.body.innerText)), 'talking to her opens her story or shop as before');
    // a shop or hangar sheet freezes the game and has a Close button; a talk box answers Escape
    const up = () => p.evaluate(() => VB.ui.isOpen() || VB.G.frozen);
    const close = async () => { for (let i = 0; i < 6 && await up(); i++) { await p.waitForTimeout(260); const b = p.getByRole('button', { name: 'Close', exact: true }).first(); if (await b.isVisible().catch(() => false)) await b.click(); else await p.keyboard.press('Escape'); await p.evaluate(() => OW.run(.2)); } };
    await close(); ok(!await up(), 'her screen closes');

    const counters = await p.evaluate(async () => (await import('/js/odessa-bay-data.js')).ODESSA_BAY_COUNTERS);
    const want = { bench: ['Work at Odessa\'s bench', /Bench/i], stores: ['Browse Odessa\'s parts stores', /Buy/i], projector: ['Check your ship on the projector', /Hangar|Shipyard|Paint/i], stones: ['Strike a tolling stone', /note to die/], barge: ['Look at the night barge', /barge in oils/] };
    for (const [id, [label, shows]] of Object.entries(want)) {
      const [x, z] = counters[id];
      const seen = await p.evaluate(([x, z]) => { OW.go(x, z); const [a, y, d] = OW.at(x, z); return { prompt: OW.prompt(), solid: OW.world.solid(VB.P.pos.x, y + .9, VB.P.pos.z, .34, .8).length, off: Math.hypot(VB.P.pos.x - a, VB.P.pos.z - d) }; }, [x, z]);
      ok(seen.prompt.includes(label) && !seen.solid && seen.off < 1.2, `${id}: "${seen.prompt}" from a clear spot (${seen.solid} solids, ${seen.off.toFixed(2)} m)`);
      await p.evaluate(() => OW.key('KeyE')); await p.waitForTimeout(500); await p.evaluate(() => OW.run(.2));
      const after = await p.evaluate(() => ({ open: VB.ui.isOpen() || VB.G.frozen, text: document.body.innerText }));
      ok(shows.test(after.text) && after.open === ['bench', 'stores', 'projector'].includes(id), `${id}: ${after.open ? 'opens the existing screen' : 'says its line'}`);
      if (after.open) await p.shot(`odessa-${id}${phone ? '-phone' : ''}`);
      await close(); ok(!await up(), `${id}: closes again`);
    }
    // a different quality tier swaps the models, then walking off lets the room go
    const swapped = await p.evaluate(async () => { OW.go(1, 8.2); const was = VB.G.quality; VB.G.quality = was === 2 ? 0 : 2; OW.run(.1); await OW.W.odessaWorkshopState().ready; OW.run(.1); const q = OW.W.odessaWorkshopState(); let sets = 0; VB.scene.getObjectByName('Odessa workshop').traverse(o => sets += o.name === 'bay props'); VB.G.quality = was; OW.run(.1); await OW.W.odessaWorkshopState().ready; return { props: q.props, sets }; });
    ok(swapped.props && swapped.sets === 1, `changing quality keeps one set of models ${JSON.stringify(swapped)}`);
    const gone = await p.evaluate(() => { VB.spawnAt('court'); OW.run(1); const q = OW.W.odessaWorkshopState(); return { mounted: q.mounted, group: !!VB.scene.getObjectByName('Odessa workshop') }; });
    ok(!gone.mounted && !gone.group, 'leaving the district drops the room');await sample('outside district');
    // leaving the city outright (recovery, not on foot) drops it too, and coming back rebuilds it
    const left = await p.evaluate(async () => { VB.spawnAt('halden'); OW.go(1, 8.2); await OW.W.odessaWorkshopState().ready; const before = OW.W.odessaWorkshopState().mounted; await VB.spawnAt('zenith', 'space'); OW.run(2); const q = OW.W.odessaWorkshopState(); return { before, zone: VB.G.zone, mounted: q.mounted, props: !!q.props, group: !!VB.scene.getObjectByName('Odessa workshop') }; });
    ok(left.before && left.zone === 'space' && !left.mounted && !left.props && !left.group, `leaving the city by recovery drops the room ${JSON.stringify(left)}`);await sample('offworld');
    const again = await p.evaluate(async () => { await VB.spawnAt('halden', 'city'); OW.go(1, 8.2); await OW.W.odessaWorkshopState().ready; OW.run(.2); const q = OW.W.odessaWorkshopState(); let rooms = 0; VB.scene.traverse(o => rooms += o.name === 'Odessa workshop'); return { zone: VB.G.zone, mounted: q.mounted, props: !!q.props, rooms }; });
    ok(again.zone === 'city' && again.mounted && again.props && again.rooms === 1, `coming back builds one room again ${JSON.stringify(again)}`);await sample('returned workshop');
    // a position saved inside the bay loads back there
    const kept = await p.evaluate(() => { VB.spawnAt('halden'); OW.go(-2, 1); VB.G.api.save(); return { pos: VB.P.pos.toArray(), keys: Object.keys(localStorage).filter(k => k.startsWith('veyra')) }; });
    await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
    await p.getByRole('button', { name: /^Continue/ }).first().click();
    await p.waitForFunction(() => VB.G.mode !== 'title', null, { polling: 100, timeout: 30000 });
    await setup();
    const back = await p.evaluate(async () => { OW.run(1); await OW.W.odessaWorkshopState().ready; OW.run(.2); return { mode: VB.G.mode, pos: VB.P.pos.toArray(), mounted: OW.W.odessaWorkshopState().mounted, solid: OW.world.solid(VB.P.pos.x, VB.P.pos.y + .9, VB.P.pos.z, .3, .7).length }; });
    console.log('saved at', kept.pos.map(v => v.toFixed(1)).join(), 'loaded at', back.pos.map(v => v.toFixed(1)).join(), back.mode);
    ok(back.mounted && !back.solid && Math.hypot(back.pos[0] - kept.pos[0], back.pos[2] - kept.pos[2]) < 40, 'a save made in the bay loads into a clear place with the room built');
    ok(!p.errs.length, 'no page errors');console.log('RIG_RENDERER '+await rendererName(p));
  } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
