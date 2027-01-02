// In-page player that can finish whole missions. Reads game state to decide, acts only through DOM input (bot.js) and clicks on visible buttons.
window.PILOT = (async () => {
  const { groundAt, lineClear, solid, raycast } = await import('/js/world.js'), { G, P, cam, ui, missions } = VB, V = P.pos.constructor;
  const wait = ms => new Promise(r => setTimeout(r, ms)), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), T = { t: 0, log: [], fly: 0, walk: 0, fight: 0, deaths: 0 };
  const KEYS = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyC', 'Space', 'ShiftLeft'];
  const free = () => { for (const k of KEYS) B.key(k, false); B.mouse(0, false); B.mouse(2, false); };
  let fireOn = false, aimOn = false; const fire = on => { if (on !== fireOn) B.mouse(0, fireOn = on); }, aim = on => { if (on !== aimOn) B.mouse(2, aimOn = on); };
  const tick = async (s = .1) => { for (let i = 0; i < Math.max(1, Math.round(s * 30)); i++) if (!G.frozen || G.api.cinematic?.activeId) { VB.step(1 / 30); T.t += 1 / 30; } await wait(0); };
  const press = async k => { B.tap(k); await tick(.07); };
  const click = b => { b.click(); };
  const buttons = () => [...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled);
  // Sheets (shops, hangars) and photo mode have their own modal owners
  // outside ui.isOpen(). Close via visible controls, just as a player would.
  const surfaces=()=>[...document.querySelectorAll('.screen,.photo')].filter(e=>!e.hidden&&e.offsetParent);
  const modal=()=>ui.isOpen()||surfaces().some(e=>e.matches('.sheeted,.photo'));

  // ---- menus and talk
  async function menus() {
    fire(false); aim(false); free(); let n = 0;
    while (modal() && n++ < 90) { const standalone=buttons().find(b=>b.matches('.sheeted [data-k=close]')||b.closest('.photo')&&b.innerText.trim()==='Done'); const again = buttons().find(b => /get back up|respawn|continue|try again|wake/i.test(b.innerText)); const film=buttons().find(b=>b.closest('.cinematic .film-controls')&&b.classList.contains('primary')); const other=buttons().find(b=>!b.closest('.talk')&&/^(resume|close)$/i.test(b.innerText.trim())); if(standalone)click(standalone); else if (again && !P.alive) click(again); else if(film) click(film); else if(other)click(other); else B.tap('KeyE'); await wait(195); await tick(.1); }
  }
  async function travel(name) {
    free(); await press('KeyM'); await wait(200); const li = [...document.querySelectorAll('.places li')].find(l => l.querySelector('b')?.innerText.trim().toLowerCase() === name.toLowerCase()), b = li && [...li.querySelectorAll('button')].find(b => /taxi|skip/i.test(b.innerText));
    if (!b) { if (ui.isOpen()) B.tap('KeyM'); await wait(250); return false; } click(b); await wait(900); return true;
  }
  // ---- on foot
  // Can a body walk the straight line? Looks at shin height across its width: a line of sight passes over tables. a and b are ground points.
  const clear = (a, b) => [-.45, 0, .45].every(o => { const L = flat(a, b) || 1, x = -(b.z - a.z) / L * o, z = (b.x - a.x) / L * o; return lineClear(new V(a.x + x, a.y + .55, a.z + z), new V(b.x + x, b.y + .55, b.z + z)); });
  const feet = () => ({ x: P.pos.x, y: P.pos.y - 1.1, z: P.pos.z });
  function route(from, to) {
    const pl = G.api.placeAt(from); if (!pl) return null; const N = pl.nodes, see = (p, n) => clear(p, { x: n[0], y: n[1], z: n[2] });
    const near = (p, vis) => { let k = -1, bd = 1e9; N.forEach((n, i) => { if (!pl.links[i].length || Math.abs(n[1] - p.y) > 4) return; const d = Math.hypot(n[0] - p.x, n[2] - p.z); if (d < bd && (!vis || see(p, n))) { bd = d; k = i; } }); return k; };
    let a = near({ x: from.x, y: from.y - 1.1, z: from.z }, true), z = near(to, true); if (a < 0) a = near(from); if (z < 0) z = near(to); if (a < 0 || z < 0) return null; const prev = new Map([[z, -1]]), q = [z];
    for (let i = 0; i < q.length && !prev.has(a); i++) for (const n of [...pl.links[q[i]]].sort((x, y) => Math.hypot(N[x][0] - from.x, N[x][2] - from.z) - Math.hypot(N[y][0] - from.x, N[y][2] - from.z))) if (!prev.has(n)) { prev.set(n, q[i]); q.push(n); }
    if (!prev.has(a)) return null; const out = []; for (let k = a; k >= 0; k = prev.get(k)) out.push(new V(N[k][0], N[k][1] + 1, N[k][2])); return out;
  }
  const rnd = n => Math.round(n);
  // What the body is walking into. solid() recycles its array, so copy immediately.
  function blockAhead(g) {
    const a = feet(), dx = g.x - a.x, dz = g.z - a.z, L = Math.hypot(dx, dz) || 1, dir = new V(dx / L, 0, dz / L), o = new V(a.x, a.y + .55, a.z), hit = raycast(o, dir, 4);
    if (hit >= 4) return null;
    const b = solid(o.x + dir.x * hit, o.y, o.z + dir.z * hit, .35, .7)[0];
    return b ? { d: rnd(hit * 10) / 10, box: [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1].map(rnd) } : { d: rnd(hit * 10) / 10 };
  }
  function noteStall(g, path) {
    if ((T.stalls || []).length >= 40) return;
    const mk = B.mk(), rt = route(P.pos, g), pl = G.api.placeAt(P.pos);
    (T.stalls = T.stalls || []).push({
      s: rnd(T.t), obj: B.obj().split(' [')[0], zone: G.zone, mode: G.mode, place: pl?.id || null,
      pos: [rnd(P.pos.x), rnd(P.pos.y), rnd(P.pos.z)],
      marker: mk && { z: mk.zone, label: mk.label, p: mk.pos.toArray().map(rnd) },
      dist: rnd(flat(P.pos, g)), prompt: B.prompt(), path: path ? path.length : 0, route: rt ? rt.length : 0,
      clear: clear(feet(), g), block: blockAhead(path?.[0] || g),
    });
  }
  const enemiesFoot = () => G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction !== 'kindling' && e.faction !== 'civil' && (e.angry || G.heat > 0 || e.faction === 'pirate') && e.pos.distanceTo(P.pos) < 55 && Math.abs(e.pos.y - P.pos.y) < 9 && lineClear(cam.position, e.pos)).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos));
  let strafe = 0, dashAt = 0;
  async function shoot(e) { if (P.weapon===3) { B.tap('Digit1'); await tick(.1); } const er = B.face(e.pos.x, e.pos.y + .2, e.pos.z, .6); aim(true); fire(er < .06); strafe += .1; B.key('KeyW', false); B.key('ShiftLeft', false); B.key('KeyD', strafe % 2.6 < 1.3); B.key('KeyA', strafe % 2.6 >= 1.3); if (T.careful) await guard(e); await tick(.1); T.fight += .1; }
  // What a player does besides shooting, by the same keys: give ground to whoever closes, dash (C) from a baton, take a medkit (B) when hurt.
  async function guard(e) {
    const near = G.ents.filter(q => q.alive && q.kind === 'troop' && q.faction === e.faction && Math.abs(q.pos.y - P.pos.y) < 3).reduce((d, q) => Math.min(d, q.pos.distanceTo(P.pos) - (q.type === 'baton' ? 3 : 0)), 1e9);
    B.key('KeyS', near < 9); if (near < 2.5 && T.t > dashAt) { dashAt = T.t + 1.2; await press('KeyC'); }
    if (P.hp < 60) await press('KeyB');
  }
  // Walk until `stop()`; fights what it sees on the way. Resolves true when stop() is met.
  async function walk(goal, stop, max = 60) {
    let path = null, best = 1e9, still = 0, t0 = T.t, hop = 0;
    const wallEnd=Math.min(T.deadline||Infinity,performance.now()+Math.max(45,max*3)*1000);
    while (T.t - t0 < max && performance.now()<wallEnd && !stop()) {
      if (ui.isOpen() || !P.alive || G.mode !== 'foot') return false;
      const foes = enemiesFoot(); if (foes.length) { await shoot(foes[0]); path = null; continue; } fire(false); aim(false); B.key('KeyA', false); B.key('KeyD', false); B.key('KeyS', false);
      const g = goal(); if (!path) { path = clear(feet(), g) && flat(P.pos, g) < 60 ? [] : route(P.pos, g) || []; best = 1e9; still = 0; }
      while (path.length && flat(P.pos, path[0]) < 1.6) { path.shift(); best = 1e9; still = 0; } if (path.length > 1 && clear(feet(), { x: path[1].x, y: path[1].y - 1, z: path[1].z }) && flat(P.pos, path[1]) < 25) { path.shift(); best = 1e9; }
      const w = path[0] || g, d = flat(P.pos, w); B.face(w.x, w.y + .4, w.z, .5); B.key('KeyW', true); B.key('ShiftLeft', d > 6); if (d < best - .15) { best = d; still = 0; } else still += .1;
      if (still > 1.2) { T.stuck = (T.stuck || 0) + 1; noteStall(g, path); const up = P.pos.y - g.y > 2.6; if (up) { const n = route(P.pos, P.pos)?.[0]; if (n) B.face(n.x, n.y, n.z); } B.key(hop % 2 ? 'KeyA' : 'KeyD', !up); B.key('Space', !up && hop % 4 === 3); hop++; await tick(up ? 1.5 : .7); B.key('KeyA', false); B.key('KeyD', false); B.key('Space', false); path = null; still = 0; }
      await tick(.1); T.walk += .1;
    }
    free(); if(performance.now()>=wallEnd&&!stop())noteStall(goal(),path);return !!stop();
  }
  const use = async re => { if (!re.test(B.prompt())) return false; free(); await press('KeyE'); return true; };
  async function board() {
    const v = G.vehicles.find(v => v.owned); if (!v) return; if (v.zone !== G.zone || v.pos.distanceTo(P.pos) > 45) { await press('KeyH'); await tick(5); }
    await walk(() => ({ x: v.pos.x, y: v.pos.y - v.D.rest, z: v.pos.z }), () => new RegExp('Board').test(B.prompt()), 40); await use(/Board/); await tick(.3);
  }
  // ---- flying
  const fwd = () => new V(0, 0, -1).applyQuaternion(G.veh.q);
  let away = null;
  async function dogfight(e) {
    const v = G.veh, D = e.pos.distanceTo(v.pos), sub = e.kind === 'sub'; T.fight += .1;
    if (away) { B.flyTo(away.p, 1); fire(false); if ((away.t -= .1) <= 0 || v.pos.distanceTo(away.p) < 90) away = null; return tick(.1); }
    if (sub && D < 260) { const o = e.out?.lengthSq() ? e.out.clone() : new V(0, 1, 0); away = { t: 5, p: v.pos.clone().addScaledVector(o, 800).addScaledVector(fwd(), 250) }; return; }
    // approach a part from the side it faces, so the hull is not in the way
    let to = e.pos.clone(); if (sub) { if (!lineClear(v.pos, e.pos.clone().lerp(v.pos, Math.min(.5, (e.r + 6) / D)))) to = e.pos.clone().addScaledVector(e.out, 620); } else if (e.vel) to.addScaledVector(e.vel.clone().sub(v.vel), D / 950);
    B.flyTo(to, sub ? (D < 700 ? .35 : .9) : D < 250 ? .35 : .85); const ca = fwd().dot(e.pos.clone().sub(v.pos).normalize()); fire(ca > .975 && D < 1100 && !v.over); if (ca > .95 && D < 900 && v.missiles > 0 && G.target === e && G.lock >= 1) B.tap('KeyQ'); if (G.target !== e && ca > .9) B.tap('KeyR'); await tick(.1);
  }
  const spaceFoes = r => G.ents.filter(e => e.alive && e.kind === 'ship' && (e.faction === 'dominion' || e.faction === 'pirate') && (G.zone === 'space' || e.angry || G.heat > 0) && e.pos.distanceTo(P.pos) < r).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos));
  async function land(at) {
    const v = G.veh, hz = flat(v.pos, at); if (/Land|Set down/.test(B.prompt()) && hz < 60 && v.vel.length() < 40) { free(); B.tap('KeyE'); await tick(.2); if (G.mode === 'fly') { B.key('KeyW', true); await tick(.4); B.key('KeyW', false); } else await tick(3.5); return; }
    const t = at.clone(), up = v.pos.y - at.y; if (hz > 500) t.y = up > hz * .6 ? at.y + 200 : Math.max(at.y + 160, Math.min(v.pos.y + 200, 620)); else t.y += hz < 120 ? 24 : 60;
    const c = near(at, 'city').pos, R = flat(v.pos, c); // below the platform: get out from beneath it before climbing. Measured from its centre, as the pad can be on the far side
    if (up < 6 && R < 330) { const out = new V(v.pos.x - c.x || 1, 0, v.pos.z - c.z).setLength(460); for (const k of ['KeyS', 'KeyC', 'Space']) B.key(k, false); B.flyTo(new V(c.x + out.x, v.pos.y, c.z + out.z), .5); await tick(.1); T.fly += .1; return; }
    if (up < 6 && hz < 400) { B.key('KeyC', false); B.flyTo(new V(v.pos.x + (v.pos.x - at.x) * .5, at.y + 260, v.pos.z + (v.pos.z - at.z) * .5), .5); B.key('Space', true); }
    else if (hz < 24 && up < 260 && groundAt(v.pos.x, v.pos.y + 1, v.pos.z) > at.y - 6) { B.key('KeyW', false); B.key('KeyS', true); B.key('KeyC', true); } else { B.key('KeyC', false); B.key('KeyS', false); const L = v.pos.distanceTo(t); B.flyTo(t, L < 60 ? .07 : L < 350 ? .16 : L < 900 ? .5 : .9); B.key('ShiftLeft', L > 1500); } await tick(.1); T.fly += .1;
  }
  const near = (p, z) => G.places.filter(q => q.zone === z).sort((a, b) => flat(a.pos, p) - flat(b.pos, p))[0];

  // ---- one decision
  let lastT = -1;
  async function act() {
    if (T.t === lastT) await tick(.1); lastT = T.t; // never spin without the world moving
    if (modal() || !P.alive) { if (!P.alive) { T.deaths++; fire(false); free(); for (let i = 0; i < 30 && !ui.isOpen(); i++) { await wait(100); await tick(.1); } } return menus(); }
    if (G.frozen || G.crossing || G.mode === 'auto' || G.skip) { fire(false); free(); if (G.frozen || G.crossing) await wait(60); return tick(.1); }
    const m = B.mk(), txt = B.obj();
    if (G.mode === 'foot') {
      if (!m) { const f = enemiesFoot();
        // The original Court objective explicitly says to stay hidden. Do not
        // abandon actual cover to board a ship merely because it has no marker.
        // Wait through ordinary simulation only; the native heat tick must clear it.
        if (G.zone === 'city' && /^Lose the heat\b/.test(txt) && G.heat > 0 && (G.hidden || !f.length)) {
          fire(false); aim(false); free(); T.heatWait = (T.heatWait || 0) + .5; T.heatWaitStart ??= G.heat; T.heatWaitMin = Math.min(T.heatWaitMin ?? G.heat, G.heat); return tick(.5);
        }
        if (f.length) return shoot(f[0]); fire(false); aim(false); // other markerless objectives: original exit
        return G.zone === 'city' ? board() : tick(.5); }
      const here = G.api.placeAt(P.pos), there = near(m.pos, m.zone), local = here && here===there || there && G.last===there.id && G.lastZone===G.zone && flat(m.pos,P.pos)<140, same = m.zone === G.zone && local && flat(m.pos, P.pos) < (T.sameDistrictRange ?? 230) && Math.abs(m.pos.y - P.pos.y) < 60 && !/Dock|kilometre|metres|2500|convoy/i.test(txt);
      // New authored Hush puzzles route through the real doorway, then
      // use the same relative aim and cast input as an ordinary player.
      if(same && /^(Face the bowl.*Push|Sound a Tacet training post|Face the sounding bowl)/i.test(txt)){
        fire(false);aim(false);free();
        if(/Enter the training court|Return through the training door/i.test(m.label)){
          await walk(()=>m.pos,()=>flat(P.pos,m.pos)<1.5,45);return;
        }
        if(flat(P.pos,m.pos)>9)await walk(()=>m.pos,()=>flat(P.pos,m.pos)<8,45);
        if(flat(P.pos,m.pos)<1.3){B.key('KeyS',true);await tick(.45);B.key('KeyS',false);return;}
        const dx=m.pos.x-P.pos.x,dz=m.pos.z-P.pos.z,target=Math.atan2(-dx,-dz),d=B.ang(P.camYaw,target);
        B.look(-d/(.0022*G.sens),0); await tick(.1);
        if(P.focus>=30)await press(/Face the sounding bowl/i.test(txt)?'KeyR':'KeyF');
        else await tick(.7);return;
      }
      if(same && /Enter the archive wing/i.test(m.label)){
        fire(false);aim(false);free();await walk(()=>m.pos,()=>flat(P.pos,m.pos)<1.5,45);return;
      }
      if(same && /^(Draw the ribbon|Hold Aim to practise)/i.test(txt)){
        fire(false);aim(false);free();if(flat(P.pos,m.pos)>10)await walk(()=>m.pos,()=>flat(P.pos,m.pos)<9,30);
        if(P.weapon!==3){await press('Digit4');await tick(.35);return;}
        if(/Draw the ribbon/i.test(txt)){B.mouse(0,true);await tick(.04);B.mouse(0,false);await tick(.6);}
        else{B.mouse(2,true);await tick(.6);B.mouse(2,false);await tick(.08);}return;
      }
      if (same) { const h = G.handles.find(h => h.zone === G.zone && h.pos.distanceTo(m.pos) < 8), npc = Object.entries(G.npcs).find(([, q]) => q.zone === G.zone && q.pos.distanceTo(m.pos) < 4), who = npc && (npc[1].name || npc[0][0].toUpperCase() + npc[0].slice(1));
        const bowl=G.flags.act1?.route===1&&/^Listen at the Glasshouse water bowl/i.test(txt), exact=()=>typeof m.label==='string'&&B.prompt().replace(/^E\s+/i,'').trim().toLowerCase()===m.label.trim().toLowerCase();
        const ok=()=>modal()||B.obj().split('[')[0]!==txt.split('[')[0]||(bowl?exact()&&flat(P.pos,m.pos)<5:((exact()||/Copy|Plant|Board|Speak|Listen|Linger|Take|Open|Grab|Ask|Decide|Answer/i.test(B.prompt()))&&flat(P.pos,m.pos)<5)||who&&B.prompt().includes(who));
        await walk(() => m.pos, () => ok() || !h && flat(P.pos, m.pos) < 1.4, 25); if (ok() && !modal() && B.prompt()) { await press('KeyE'); await wait(30); } return; }
      if (m.zone === 'city' && G.zone === 'city' && G.heat < 1 && G.credits >= 40 && there && flat(there.pos, m.pos) < 170 && !/fly|Second Helping|jammed clamps|traffic lanes|orbit/i.test(txt)) { if (await travel(there.name)) { T.taxi = (T.taxi || 0) + 1; return; } }
      return board();
    }
    const v = G.veh; if (!v) return tick(.1); B.key('Space', false);
    if (G.hulk && G.story === 0 && m && /Second Helping|jammed clamps|traffic lanes/.test(txt)) return deadWeight(txt, m);
    if (!m && G.heat > 0) { fire(false); const h = spaceFoes(1600)[0], far = G.places.filter(q => q.zone === 'city').sort((a, b) => flat(b.pos, v.pos) - flat(a.pos, v.pos))[0].pos; let best = null, bs = -1e9;
      for (let k = 0; k < 16; k++) { const an = k / 16 * 6.283, q = new V(v.pos.x + Math.cos(an) * 320, -40, v.pos.z + Math.sin(an) * 320), dir = q.clone().sub(v.pos).normalize(); if (!lineClear(v.pos, q)) continue; const s = dir.dot(fwd()) * 1.2 + (h && !lineClear(h.pos, q) ? 1.5 : 0) + dir.dot(far.clone().sub(v.pos).normalize()) * .6; if (s > bs) { bs = s; best = q; } }
      B.flyTo(best || v.pos.clone().add(new V(fwd().x * 300, 120, fwd().z * 300)), 1); B.key('ShiftLeft', true); T.flee = (T.flee || 0) + .1; return tick(.1); }
    if (!m) { const f = spaceFoes(1500)[0]; if (f) return dogfight(f); fire(false); B.flyTo(v.pos.clone().add(new V(fwd().x * 900, (900 - v.pos.y), fwd().z * 900)), 1); B.key('ShiftLeft', true); T.fly += .1; return tick(.1); }
    if (m.zone === 'space' && G.zone === 'city') { fire(false); B.flyTo(v.pos.clone().add(new V(fwd().x * 300, 900, fwd().z * 300)), 1); B.key('ShiftLeft', true); T.climb = (T.climb || 0) + .1; return tick(.1); }
    if (/orbit/i.test(txt) && G.zone === 'city') { B.flyTo(v.pos.clone().add(new V(fwd().x * 300, 900, fwd().z * 300)), 1); B.key('ShiftLeft', true); return tick(.1); }
    if (m.zone === 'city' && G.zone === 'space') { fire(false); if (v.pos.distanceTo(new V(0, -2500, 0)) > 3500 && !T.dove) { T.dove = 1; if (await travel('Veyra')) return tick(.2); } B.flyTo(new V(v.pos.x * .3, -9000, v.pos.z * .3), 1); B.key('ShiftLeft', true); T.descend = (T.descend || 0) + .1; return tick(.1); }
    B.key('ShiftLeft', false); const D = m.pos.distanceTo(v.pos);
    if (G.zone === 'space') {
      const pl = near(m.pos, 'space'), want = /Dock|Talk|Report|Return|orders|Stand|Join|see|Get your|through to the reactor/i.test(txt) && !/Destroy|convoy|Break|km|between/i.test(txt), dock = want && pl;
      if (/between|away/i.test(txt)) { fire(false); B.flyTo(v.pos.clone().add(v.pos.clone().sub(G.api.place('meridian').pos).normalize().multiplyScalar(900)), 1); B.key('ShiftLeft', true); return tick(.1); }
      const caps = VB.caps, tgt = Object.entries(caps).filter(([, c]) => c.alive).sort((a, b) => a[1].pos.distanceTo(m.pos) - b[1].pos.distanceTo(m.pos))[0];
      if (D > 3200 && tgt && tgt[1].pos.distanceTo(m.pos) < 3000) { fire(false); T.skips = (T.skips || 0) + 1; if (await travel(tgt[1].name)) return tick(.2); }
      if (dock) { fire(false); if (/^(?:E )?Dock\b/.test(B.prompt())) { free(); await press('KeyE'); return tick(.5); } const f = spaceFoes(500)[0]; if (f && v.shield <= 0) return dogfight(f); B.flyTo(pl.mouth.clone().add(new V(0, 20, 320)), .8); T.fly += .1; return tick(.1); }
      const parts = /dish/i.test(txt) ? 'dish' : /generator/i.test(txt) ? 'gen' : /core/i.test(txt) ? 'core' : '', S = parts ? G.ents.filter(e => e.alive && e.kind === 'sub' && e.type === parts && !e.inv && e.pos.distanceTo(m.pos) < 1500).sort((a, b) => a.pos.distanceTo(v.pos) - b.pos.distanceTo(v.pos)) : [], F = spaceFoes(D < 2500 ? 1800 : 700);
      if (S.length && (!F.length || F[0].pos.distanceTo(v.pos) > 450)) return dogfight(S[0]); if (F.length) return dogfight(F[0]); fire(false); B.flyTo(m.pos, D < 400 ? .3 : 1); B.key('ShiftLeft', D > 1200); T.fly += .1; return tick(.1);
    }
    const F = spaceFoes(700); if (F.length && !/heat/i.test(txt)) return dogfight(F[0]); fire(false); const pl = near(m.pos, 'city'); return land(new V(...pl.pads.map(p => [p.x, p.y, p.z]).sort((a, b) => Math.hypot(a[0] - m.pos.x, a[2] - m.pos.z) - Math.hypot(b[0] - m.pos.x, b[2] - m.pos.z))[0]));
  }
  // ---- the opening flight, "Dead Weight"
  async function deadWeight(txt, m) {
    const v = G.veh, h = G.hulk, D = h.pos.distanceTo(v.pos), thr = u => Math.max(0, Math.min(1, u)), keep = gap => thr((h.vel.length() + gap * .3) / v.D.max); T.fly += .1; B.key('ShiftLeft', false); B.key('KeyC', false);
    if (/traffic lanes/i.test(txt)) { fire(false); B.flyTo(m.pos, 1); B.key('ShiftLeft', true); if ((T.rollT = (T.rollT || 0) + .1) > 4) { T.rollT = 0; T.rolls = (T.rolls || 0) + 1; B.tap('KeyD'); await tick(.07); B.tap('KeyD'); } return tick(.1); }
    if (/open sky/i.test(txt)) { fire(false); const lost = m.label !== 'Open sky'; B.flyTo(m.pos, lost ? .7 : D > 330 ? .12 : D < 180 ? .7 : .48); return tick(.1); }
    const stern = h.pos.clone().add(new V(0, 14, 95)), far = v.pos.distanceTo(stern), hz = flat(v.pos, stern);
    if (far > 220) { fire(false); const t = stern.clone(); if (hz > 300 && v.pos.y < t.y - 40) t.y = v.pos.y + hz * .9; if (v.pos.y < 60) B.key('Space', true); B.flyTo(t, far > 700 ? 1 : .6); B.key('ShiftLeft', far > 1200 && v.pos.y > 500); return tick(.1); }
    if (/clamps/i.test(txt)) { const gap = D - 105; B.flyTo(m.pos, keep(gap)); const ca = fwd().dot(m.pos.clone().sub(v.pos).normalize()); fire(ca > .985 && !v.over); T.fight += .1; return tick(.1); }
    fire(false); B.flyTo(stern.clone().add(new V(0, 0, -260)), keep(v.pos.z - stern.z)); return tick(.1);
  }
  let step = null, t0 = 0;
  // Play until the story index passes `until`, or `ms` of real time or `simMax` seconds of game time run out.
  return { walk, travel, T, menus, board, dogfight, land, tick, press, use, free, fire, enemiesFoot, async play(until, ms, simMax, over = () => G.story >= until) {
    const end = performance.now() + ms, note = () => step && T.log.push({ step, s: Math.round(T.t - t0), hp: Math.round(P.hp), hull: G.veh ? Math.round(G.veh.hull) : null, deaths: T.deaths });
    T.deadline=end;
    // Observe freeze ownership, not gameplay. A held cinematic is stepped
    // exactly as in the production loop; orphaned freezes remain failures.
    let frozen=G.frozen, orphanAt=0; const freezeLog=[];
    const before=Object.getOwnPropertyDescriptor(G,'frozen');
    Object.defineProperty(G,'frozen',{configurable:true,enumerable:before?.enumerable??true,get:()=>frozen,set(v){if(v!==frozen&&freezeLog.length<80)freezeLog.push({v,t:Math.round(T.t),obj:B.obj(),ui:ui.isOpen(),film:G.api.cinematic?.activeId??null,stack:new Error().stack?.split('\n').slice(1,7)});frozen=v;}});
    try {
      while (performance.now() < end && T.t < simMax && !over()) { const o = B.obj().split(' [')[0]; if (o && o !== step) { note(); step = o; t0 = T.t; } await act();
        if(G.frozen&&!modal()&&!G.api.cinematic?.activeId){orphanAt ||= performance.now();if(performance.now()-orphanAt>2200)break;}else orphanAt=0;
      }
    } finally {Object.defineProperty(G,'frozen',{...(before||{configurable:true,enumerable:true,writable:true}),value:frozen});}
    if(freezeLog.length)T.freezeLog=freezeLog;
    delete T.deadline;free(); fire(false); aim(false); note(); const m = B.mk(), r = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v]));
    return { done: over(), ...r(T), now: { obj: B.obj(), zone: G.zone, mode: G.mode, heat: G.heat, prompt: B.prompt(), alive: P.alive, ui: ui.isOpen(), pos: P.pos.toArray().map(Math.round), marker: m && { z: m.zone, p: m.pos.toArray().map(Math.round) }, foes: enemiesFoot().length, hull: G.veh?.hull, frozen: G.frozen, cinematic:G.api.cinematic?.activeId??null, screen:surfaces().map(e=>e.getAttribute('aria-label')) } };
  } };
})();
