// The streamed hero figures on the ordinary rig: every tier, tier changes,
// expressions, projection, failed loads and repeated mounting without growth.
// One figure per run: node tests/character-models.cjs [lord-malek|carnivorous|odessa|tamsin|brannik|sable|varro|mara]
const WHO = process.argv[2] || 'lord-malek';
const assert = require('node:assert/strict'), { open } = require('./lib.cjs');
(async () => {
  const [b, p] = await open({ w: 640, h: 640, init: ["localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 2 }))"] });
  try {
    p.on('console', message => { if (message.text().startsWith('LIFECYCLE')) console.log(message.text()); });
    await p.evaluate(() => {
      const telemetry = globalThis.VBTelemetry;
      globalThis.VBTelemetry = {
        ...telemetry,
        capture(category, error, ...rest) {
          if (category === 'asset-load') console.log('LIFECYCLE asset-load', error?.message);
          return telemetry?.capture?.(category, error, ...rest);
        }
      };
    });
    await p.startHalden(); await p.sim(.3);
    await p.evaluate(async () => {
      const People = await import('/js/people.js'), Library = await import('/js/asset-library.js'), Act = await import('/js/act1-canon.js'), Projection = await import('/js/act1-projection.js'), Quality = await import('/js/asset-quality.js');
      const { P, G, cam } = VB, V = P.pos.constructor, sleep = ms => new Promise(r => setTimeout(r, ms));
      window.T = {
        ...People, ...Library, ...Projection, Quality, V, sleep, looks: { 'lord-malek': Act.MALEK_LOOK, carnivorous: People.heroLook({ blade: true }), odessa: People.LOOKS.odessa, tamsin: People.LOOKS.tamsin, brannik: People.LOOKS.brannik, sable: People.LOOKS.sable, varro: People.LOOKS.varro, mara: People.LOOKS.mara },
        near(rig) { rig.position.copy(P.rig.position).add(new V(1.5, 0, 0)); P.rig.parent.add(rig); cam.position.copy(rig.position).add(new V(0, 1.6, 3)); cam.lookAt(rig.position.clone().add(new V(0, 1.2, 0))); cam.updateMatrixWorld(); return rig; },
        async until(rig, done, state = {}, ms = 15000) { const end = performance.now() + ms; while (performance.now() < end) { People.animatePerson(rig, state, 1 / 30); if (done(rig.userData.figure)) return true; await sleep(20); } return false; },
        parts(rig) { const out = []; for (const [k, o] of Object.entries(rig.userData.j)) if (!/gun|blade/.test(k)) out.push(...o.children.filter(c => c.isMesh)); return out; },
        cost: () => { const m = VB.renderer.info.memory; return { geometries: m.geometries, textures: m.textures, leases: Library.assetResources().leases }; },
        drop(rig) { rig.removeFromParent(); People.disposeHeroBlade(rig); rig.userData.j.hips.children[0]?.geometry?.dispose(); },
      };
    });
    for (const id of [WHO]) {
      const tiers = await p.evaluate(async id => {
        const rows = [], rig = T.near(T.makePerson(T.looks[id])), before = VB.G.quality;
        const instant = T.parts(rig).every(m => m.visible);
        for (const [q, tier] of ['low', 'medium', 'high', 'ultra'].entries()) {
          VB.G.quality = q; const ok = await T.until(rig, f => f.tier === tier), f = rig.userData.figure; VB.draw();
          const entry = (await T.assetManifest()).find(a => a.id === f.asset);
          // every joint is the rig's own, so poses need no clips
          const s = f.meshes[0].skeleton, own = s.bones.filter(o => Object.values(rig.userData.j).includes(o)).length, box = new (VB.cam.position.constructor)();
          T.animatePerson(rig, { speed: 5 }, .1); rig.updateWorldMatrix(true, true); s.update();
          let far = 0; for (const m of f.meshes) for (let i = 0; i < m.geometry.attributes.position.count; i += 7) { m.getVertexPosition(i, box); far = Math.max(far, box.length()); }
          // hands sit at the wrists (a figure once shipped a build without them), and nothing visible reaches the marked bounds alone: that drew a spike
          const at = new T.V(), wrist = new T.V(), hands = ['L', 'R'].map(S => { wrist.set(0, -.30, 0).applyMatrix4(rig.userData.j['fore' + S].matrixWorld); let n = 0; for (const m of f.meshes) if (m.morphTargetDictionary) for (let i = 0; i < m.geometry.attributes.position.count; i++) if (m.localToWorld(m.getVertexPosition(i, at)).distanceTo(wrist) < .12) n++; return n; });
          let spike = 0; for (const m of f.meshes) { const g = m.geometry, x = g.index, q = g.attributes.position, a = new T.V(), b = new T.V(); for (let i = 0; i < x.count; i += 3) { if (x.getX(i) === x.getX(i + 2)) continue; for (let k = 0; k < 3; k++) { a.fromBufferAttribute(q, x.getX(i + k)); b.fromBufferAttribute(q, x.getX(i + (k + 1) % 3)); if (a.y > 1.72 && b.y > 1.72) spike = Math.max(spike, Math.abs(a.y - b.y)); } } }
          rows.push({ hands, spike, tier, ok, asset: f.asset, draws: f.meshes.length, listed: entry.draws, own, shared: f.meshes.every(m => m.skeleton === s), hidden: T.parts(rig).every(m => !m.visible), far, finite: Number.isFinite(far) });
        }
        const f = rig.userData.figure, open = f.meshes.find(m => m.morphTargetDictionary), key = open.morphTargetDictionary;
        f.pose('blink'); T.animatePerson(rig, {}, .05); const blink = open.morphTargetInfluences[key.blinkL]; f.pose(null);
        let mouth = 0; for (let i = 0; i < 90; i++) { T.animatePerson(rig, { talk: 1 }, 1 / 30); mouth = Math.max(mouth, open.morphTargetInfluences[key.open]); }
        // coat skirts keep ahead of the thigh through a run, or the leg shows through the cloth
        let through = 0; const J = rig.userData.j, down = new T.V(); for (let i = 0; i < 90; i++) { T.animatePerson(rig, { speed: 5 }, 1 / 60); for (const S of ['L', 'R']) { const tail = f.meshes[0].skeleton.getBoneByName('tailF' + S); down.set(0, -1, 0).applyQuaternion(J['leg' + S].quaternion); through = Math.max(through, Math.atan2(down.z, -down.y) + tail.rotation.x); } }
        // beyond conversation range the figure falls back to its low tier
        VB.cam.position.add(new T.V(0, 0, 60)); const away = await T.until(rig, f => f.tier === 'low');
        T.drop(rig); VB.G.quality = before; VB.draw(); return { rows, instant, blink, mouth, away, through, restored: T.parts(rig).every(m => m.visible), figure: rig.userData.figure ?? null };
      }, id);
      console.log(id, JSON.stringify(tiers.rows.map(r => [r.tier, r.draws, +r.far.toFixed(2), r.hands, +r.spike.toFixed(3)])));
      assert.ok(tiers.instant, 'the built-in figure is on screen until the model arrives');
      for (const r of tiers.rows) {
        assert.ok(r.ok && r.hidden && r.shared && r.finite, `${id} ${r.tier} arrives and replaces the built-in parts`);
        assert.ok(r.hands.every(n => n > 60), `${id} ${r.tier} has both hands at its wrists (${r.hands})`);
        assert.equal(r.draws, r.listed); assert.equal(r.own, 13, 'all 13 rig joints drive the skin'); assert.ok(r.far < 2.6, `${id} ${r.tier} skin stays with the body (${r.far})`);
      }
      assert.ok(tiers.blink > .95 && tiers.mouth > .15 && tiers.away, 'blink, speech and distance tier respond');
      assert.ok(tiers.through < .02, `${id} skirt leads the thigh (${tiers.through})`);
      assert.ok(tiers.restored && tiers.figure === null, 'release restores the built-in figure');

      const life = await p.evaluate(async id => {
        const cold = async () => { await T.sleep(3200); VB.draw(); }, once = async () => { const rig = T.near(T.makePerson(T.looks[id])); const started = performance.now(); const ok = await T.until(rig, f => f.tier === 'high');
          console.log('LIFECYCLE mount', JSON.stringify({ok, ms: Math.round(performance.now() - started), asset: rig.userData.figure.asset, resources: T.assetResources()}));
          VB.draw(); T.drop(rig); VB.draw(); return ok; };
        VB.G.quality = 2; await once(); await cold(); const start = T.cost(); let ok = true; for (let i = 0; i < 6; i++) ok &&= await once(); await cold(); const end = T.cost();
        const early = T.near(T.makePerson(T.looks[id])); T.animatePerson(early, {}, 1 / 30); T.drop(early); await T.sleep(400); // released while loading
        const two = [0, 1].map(() => T.near(T.makePerson(T.looks[id]))); for (const r of two) await T.until(r, f => f.tier === 'high'); VB.draw();
        const shared = two[0].userData.figure.meshes[0].geometry === two[1].userData.figure.meshes[0].geometry; T.drop(two[0]); VB.draw(); const kept = two[1].userData.figure.active; T.drop(two[1]); await cold();
        // the prologue's handover: a visitor leaves and a duellist of the same look takes the mark
        const first = T.near(T.makePerson(T.looks[id])); await T.until(first, f => f.tier === 'high'); T.drop(first);
        const next = T.near(T.makePerson(T.looks[id])); let frames = 0; while (!next.userData.figure.active && frames < 60) { T.animatePerson(next, {}, 1 / 60); frames++; await new Promise(r => setTimeout(r)); } T.drop(next); await cold();
        return { ok, start, end, after: T.cost(), shared, kept, frames };
      }, id);
      console.log(id, 'mounts', JSON.stringify(life));
      assert.ok(life.frames <= 5, 'a handover keeps the model on screen'); assert.ok(life.ok && life.shared && life.kept, 'repeat mounts load; two figures share one model');
      assert.deepEqual(life.end, life.start, 'six more mounts leave no geometry, texture or lease behind');
      assert.deepEqual(life.after, life.start, 'an early release and a shared pair leave nothing behind');
    }
    if (WHO === 'odessa') {
      const plain = await p.evaluate(() => [T.makePerson({ ...T.LOOKS.odessa, coat: 0xc87a50 }), T.makePerson({ ...T.LOOKS.hero, coat: 0xb1bcaa })].map(r => r.userData.figure ?? null));
      assert.deepEqual(plain, [null, null], 'townsfolk in borrowed looks stay built-in');
      // The real Odessa at her own counter: direct position fixture for exact
      // High-tier speech, pose and lease assertions (ordinary input is separately verified).
      const visit = () => p.evaluate(async () => {
        const n = VB.G.npcs.odessa, { placePlayer } = await import('/js/player.js'); placePlayer(n.pos.x + Math.sin(n.yaw) * 2, n.pos.y, n.pos.z + Math.cos(n.yaw) * 2, n.yaw + Math.PI);
        const f = n.group.userData.figure; for (let i = 0; i < 500 && f.tier !== 'high'; i++) { VB.step(1 / 60); await T.sleep(10); }
        n.talk = 5; let mouth = 0; for (let i = 0; i < 120; i++) { n.talk = 5; VB.step(1 / 30); /* longer than one pause between phrases */ for (const m of f.meshes) if (m.morphTargetDictionary) mouth = Math.max(mouth, m.morphTargetInfluences[m.morphTargetDictionary.open] || 0); }
        VB.cam.position.copy(n.pos).add(new T.V(Math.sin(n.yaw) * 1.9, 1.6, Math.cos(n.yaw) * 1.9)); VB.cam.lookAt(n.pos.x, n.pos.y + 1.45, n.pos.z); VB.draw();
        return { tier: f.tier, visible: n.group.visible, mouth: mouth > .1, hidden: T.parts(n.group).every(m => !m.visible), drift: +n.group.position.distanceTo(n.pos).toFixed(2) };
      });
      const met = { tier: 'high', visible: true, mouth: true, hidden: true, drift: 0 };
      assert.deepEqual(await visit(), met, 'Odessa wears the model at her station and talks'); await p.screenshot({ path: 'tests/shots/odessa-station.png' });
      await p.evaluate(async () => { const n = VB.G.npcs.odessa; (await import('/js/player.js')).placePlayer(n.pos.x, n.pos.y + 300, n.pos.z, 0); VB.step(1 / 60); }); await p.waitForTimeout(16000);
      const left = await p.evaluate(async () => { const n = VB.G.npcs.odessa, f = n.group.userData.figure, L = await import('/js/asset-library.js'); return { visible: n.group.visible, active: f.active, resident: L.assetResources().resident, parts: T.parts(n.group).every(m => m.visible) }; });
      console.log('odessa left behind', JSON.stringify(left)); assert.deepEqual([left.visible, left.active, left.parts], [false, false, true], 'left behind, her model is put away');
      assert.deepEqual(await visit(), met, 'and she is herself again when the player returns');
    }
    if (WHO === 'varro') { // at her station on the Long Patience
      const met = await p.evaluate(async () => {
        await VB.spawnAt('patience', 'space'); const end = performance.now() + 20000; while (!VB.G.npcs.varro && performance.now() < end) { VB.step(1 / 60); await T.sleep(20); }
        const n = VB.G.npcs.varro, { placePlayer } = await import('/js/player.js'); placePlayer(n.pos.x + Math.sin(n.yaw) * 2, n.pos.y, n.pos.z + Math.cos(n.yaw) * 2, n.yaw + Math.PI);
        const f = n.group.userData.figure; while (f.tier !== 'high' && performance.now() < end) { VB.step(1 / 60); await T.sleep(10); } let mouth = 0; for (let i = 0; i < 120; i++) { n.talk = 5; VB.step(1 / 30); for (const m of f.meshes) if (m.morphTargetDictionary) mouth = Math.max(mouth, m.morphTargetInfluences[m.morphTargetDictionary.open] || 0); }
        VB.P.rig.visible = false; VB.cam.fov = 38; VB.cam.position.copy(n.pos).add(new T.V(Math.sin(n.yaw) * 2.6 + .8, 1.65, Math.cos(n.yaw) * 2.6)); VB.cam.lookAt(n.pos.x, n.pos.y + 1.15, n.pos.z); VB.cam.updateProjectionMatrix(); VB.draw(); return { asset: f.asset, visible: n.group.visible, mouth: mouth > .1, hidden: T.parts(n.group).every(m => !m.visible) };
      });
      await p.screenshot({ path: 'tests/shots/varro-station.png' }); assert.deepEqual(met, { asset: 'varro-high', visible: true, mouth: true, hidden: true }, 'Varro wears the model on the Long Patience and talks');
    }
    if (WHO === 'mara') { // she walks out to the pilot at Ashwater and leaves nothing behind
      const met = await p.evaluate(async () => {
        await VB.spawnAt('ashwater', 'kharuun'); await T.sleep(300); VB.prologue.start('walk'); let o; VB.scene.traverse(q => { if (q.name === 'ashwater-relay-operator') o = q; }); const f = o.userData.figure, from = o.position.clone(), aim = () => { VB.cam.position.copy(o.position).add(new T.V(1.5, 1.7, 2.6)); VB.cam.lookAt(o.position.x, o.position.y + 1.1, o.position.z); VB.cam.updateMatrixWorld(); };
        const end = performance.now() + 20000; let far = 0; while (performance.now() < end && !(f.tier === 'high' && far > .5)) { aim(); VB.step(1 / 60); far = Math.max(far, o.position.distanceTo(from)); await T.sleep(5); }
        VB.P.rig.visible = false; aim(); VB.draw(); window.mara = { o, f }; return { asset: f.asset, active: f.active, walked: +far.toFixed(2) };
      });
      await p.screenshot({ path: 'tests/shots/mara-ashwater.png' }); console.log('mara at Ashwater', JSON.stringify(met)); assert.ok(met.asset === 'mara-high' && met.active && met.walked > .5, 'Mara wears the model at Ashwater and walks in it');
      const gone = await p.evaluate(async () => { VB.prologue.finish?.(); VB.prologue.dispose?.(); await T.sleep(100); return { attached: !!mara.o.parent, figure: mara.o.userData.figure ?? null, active: mara.f.active }; }); assert.deepEqual(gone, { attached: false, figure: null, active: false }, 'the end of the prologue lets her model go');
    }
    if (WHO === 'carnivorous') {
      const dyed = await p.evaluate(async () => {
        const base = T.near(T.makePerson(T.heroLook({ blade: true }))), dyed = T.near(T.makePerson(T.heroLook({ coat: 0x22242e, skin: 0x926645, blade: true }))); dyed.position.x += 1;
        for (const r of [base, dyed]) await T.until(r, f => f.tier === 'high'); VB.draw();
        const mats = r => Object.fromEntries(r.userData.figure.meshes.map(m => [m.material.name, m.material])), a = mats(base), b = mats(dyed), errors = VB.renderer.getContext().getError();
        const r = { cloth: a.cloth !== b.cloth, skin: b.skin.color.getHex() !== 0xffffff, metal: a.metal === b.metal, plain: a.skin.color.getHex() === 0xffffff, errors }; T.drop(base); T.drop(dyed); return r;
      });
      assert.deepEqual(dyed, { cloth: true, skin: true, metal: true, plain: true, errors: 0 }, 'the wardrobe recolours one figure without touching the shared one');
      const own = await p.evaluate(async () => { for (let i = 0; i < 200 && !VB.P.rig.userData.figure?.active; i++) { VB.step(1 / 60); await T.sleep(20); } return VB.P.rig.userData.figure?.asset; });
      assert.match(own || '', /^carnivorous/, 'the player walks in the model');
      // The character manifest itself is out of reach at boot, then comes back.
      const [b2, q] = await open({ w: 320, h: 320, init: ["window.listDown = true; window.listAsks = 0; const real = window.fetch; window.fetch = (u, o) => { if (/manifest-characters/.test(String(u?.url ?? u))) { window.listAsks++; if (window.listDown) return Promise.reject(new TypeError('offline')); } return real(u, o); }"] });
      try {
        await q.startHalden();
        const run = (s, until) => q.evaluate(async ([s, until]) => { const f = () => VB.P.rig.userData.figure; for (let i = 0; i < s * 30 && !(until && f().active); i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 4)); } return { active: f().active, asks: listAsks, crate: (await (await import('/js/asset-library.js')).assetManifest()).some(a => a.id === 'witness-terminal') }; }, [s, until]);
        const first = await run(.5), down = await run(3); assert.ok(first.asks >= 1 && first.asks <= 2, `the player and the crowd each ask once (${first.asks})`); /* one request if they overlap */ assert.deepEqual([down.active, down.asks - first.asks, down.crate], [false, 0, true], 'without the character list the built-in hero walks and everything else still loads');
        await q.evaluate(() => { listDown = false; }); assert.equal((await run(40, true)).active, true, 'and the model arrives once the list is back');
      } finally { await b2.close(); }
    }
    if (WHO !== 'lord-malek') { console.log('ok character models', WHO); return; }
    const holo = await p.evaluate(async () => {
      const at = VB.P.pos.clone(); VB.cam.position.copy(at).add(new T.V(-3, 5.5, 5)); VB.cam.updateMatrixWorld();
      const mount = async warm => { const shown = T.mountMalek(at, VB.P.rig.parent);
      for (let i = 0; i < 400 && !shown.rig.userData.figure.active; i++) { shown.update(1 / 30); await T.sleep(20); }
      const f = shown.rig.userData.figure, flat = f.meshes.length > 0 && f.meshes.every(m => m.material.isMeshBasicMaterial && m.material.transparent); if (warm) shown.group.traverse(o => { o.frustumCulled = false; }); VB.draw(); shown.remove(); VB.draw(); return flat; };
      const cold = async () => { await T.sleep(3200); VB.draw(); };
      await mount(true); await mount(true); await cold(); const start = T.cost(); await mount(); await mount(); const flat = await mount(); await cold(); return { flat, start, end: T.cost() }; // the first mounts fill the shared blade templates and draw every part, since his idle pose starts at random and can keep one out of view
    });
    assert.ok(holo.flat, 'the audience projection keeps its projected light'); assert.deepEqual(holo.end, holo.start, 'three more projections leave nothing behind');
    const duel = await p.evaluate(async () => {
      const at = VB.P.pos.clone().add(new T.V(0, 0, 4)), [e] = VB.G.api.spawnTroops('duelist', 'dominion', [at], { rank: 0, act1Role: 'memoryMalek', alert: true });
      for (let i = 0; i < 300 && !e.group.userData.figure?.active; i++) { VB.P.hp = VB.P.maxHp; VB.step(1 / 60); await T.sleep(20); }
      const f = e.group.userData.figure; for (let i = 0; i < 30; i++) { VB.P.hp = VB.P.maxHp; VB.step(1 / 60); } VB.draw(); const r = { active: !!f?.active, tier: f?.tier, blade: !!e.group.userData.j.blade?.visible }; window.duellist = e; return r;
    });
    const gone = await p.evaluate(() => { VB.G.api.removeEnts([duellist]); return duellist.group.userData.figure ?? null; });
    assert.deepEqual([duel.active, duel.blade, gone], [true, true, null], 'a spawned duellist wears the model, blade in hand, and gives it back'); await p.waitForTimeout(3300);
    await p.route('**/assets/characters/lord-malek*.glb*', r => r.abort());
    const lost = await p.evaluate(async () => { const rig = T.near(T.makePerson(T.looks['lord-malek'])); await T.until(rig, f => f.active, {}, 1500); const r = { active: rig.userData.figure.active, parts: T.parts(rig).every(m => m.visible) }; T.drop(rig); return { ...r, leases: T.cost().leases }; });
    assert.deepEqual([lost.active, lost.parts], [false, true], 'a failed load keeps the built-in figure');
    console.log('ok character models', WHO);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
