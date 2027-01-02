// In-page: plays the Convergence with ordinary input only (bot.js / touchbot.js through pilot.js). It reads the state to decide,
// as the pilot does, and acts through keys, mouse or thumbs, the map's own buttons and the visible dialogue buttons.
window.CVPLAY = (async () => {
  const L = await PILOT, { G, P, ui, missions, cam } = VB, V = P.pos.constructor, T = L.T, { groundAt } = await import('/js/world.js');
  const { surfaceFor, orbitFor } = await import('/js/universe.js'), C = await import('/js/convergence-state.js'), S = await import('/js/convergence-script.js');
  const wait = ms => new Promise(r => setTimeout(r, ms)), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), rec = () => C.readConvergence(G.flags);
  const seen = e => e && e.offsetParent && !e.disabled, log = [], picksSeen = {};
  const cv = () => { const j = missions.jobState?.(); return j && C.KINDS.includes(j.kind) ? j : null; };
  // This test explicitly chooses the later campaign at Odessa, using its
  // existing journal offer and ordinary travel/dialogue. It never writes a flag.
  const selectedOffer = () => !cv() && !rec().done.length && missions.journal().available.find(o=>o.id==='offer:cv_arrivals');
  const obj = () => (cv() ? missions.jobObjective() : selectedOffer() ? { title:'The Convergence (explicit offer)', text:'Ask Odessa about the opposite of a delivery' } : missions.objective());
  const target = () => { const o=selectedOffer(); return o ? { zone:o.zone,pos:o.pos,label:'Odessa' } : missions.markers().find(m => m.kind === (cv() ? 'job' : 'story')); };
  // The words on the button for each wanted answer
  const words = want => { const o = []; for (const [k, l] of [['witness', S.ARRIVALS.witness], ['route', S.ARRIVALS.route], ['kharuun', S.KHARUUN.choice], ['elyndra', S.ELYNDRA.choice], ['chandra', S.CHANDRA.choice], ['varrow', S.HABES.spare], ['habes', S.HABES.choice], ['rescue', S.MARGIN.choice]]) for (const r of l[2]) if (r[0] === want[k]) o.push(r[1]);
    for (const [k, , , l] of S.TABLE.clauses) for (const r of l) if (r[0] === want[k]) o.push(r[1]); o.push(S.LANE.endings[want.ending][0]); return o; };
  const NO = /^(leave|later|not yet|adjourn|reopen|let them talk|let me think|give me a moment|goodbye)/i;
  async function talk(want) {
    L.fire(false); L.free();
    for (let n = 0; n < 60 && ui.isOpen(); n++) {
      const next = document.querySelector('.talk button.next'), opts = [...document.querySelectorAll('.talk .opts button')].filter(seen);
      if (seen(next)) B.tap('KeyE');
      else if (opts.length) {
        const t = b => b.querySelector('.tx')?.textContent || b.innerText, w = words(want), b = opts.find(b => w.includes(t(b))) || opts.find(b => /opposite of a delivery|New Hope/i.test(t(b))) || opts.find(b => !NO.test(t(b))) || (opts.length === 1 && opts[0]);
        if (!b) { document.querySelector('.talk header button').click(); } else { if (opts.length > 1) log.push('   said: ' + t(b)); b.click(); }
      } else return L.menus();
      await wait(60); await L.tick(.1);
    }
  }
  const up = async () => { const v = G.veh; B.flyTo(v.pos.clone().add(new V(-Math.sin(1) * 200, 900, -200)), 1); B.key('ShiftLeft', true); await L.tick(.1); };
  async function skip(name) { L.free(); T.skips = (T.skips || 0) + 1; const ok = await L.travel(name); if (!ok) T.noskip = (T.noskip || 0) + 1; for (let i = 0; i < 400 && (G.skip || i < 5); i++) await L.tick(.1); return ok; }
  // Come down beside a spot on open ground, the way any pilot does: over it, slow, sink, E
  async function setDown(at) {
    const v = G.veh, pads = G.places.filter(q => q.zone === G.zone && q.pads?.length).flatMap(q => q.pads.map(d => new V(d.x, d.y, d.z))).filter(d => flat(d, at) < 260 && Math.abs(d.y - at.y) < 40).sort((x, y) => flat(x, at) - flat(y, at));
    if (G.zone === 'city' && pads[0]) return L.land(pads[0]); if (pads[0]) at = pads[0]; const hz = flat(v.pos, at);
    if (pads[0] && hz < 40 && v.pos.y - at.y > 30) { B.key('KeyW', false); B.key('KeyS', v.vel.length() > 12); B.key('KeyC', true); return L.tick(.1); }
    if (T.miss && !pads[0]) at = at.clone().add(new V(Math.cos(T.miss * 2.4), 0, Math.sin(T.miss * 2.4)).multiplyScalar(10 + 7 * T.miss)); // told it is uneven or wet: try beside it
    if (/Land|Set down/.test(B.prompt()) && (T.miss ? flat(v.pos, at) < 10 : hz < 75) && v.vel.length() < 30) { L.free(); B.tap('KeyE'); await L.tick(5); if (G.mode === 'fly') T.miss = (T.miss || 0) + 1; else T.miss = 0; return; }
    if (flat(v.pos, at) > (T.miss ? 8 : 45)) { B.key('KeyC', false); B.key('ShiftLeft', hz > 1800); B.flyTo(new V(at.x, Math.max(at.y, groundAt(v.pos.x, v.pos.y, v.pos.z)) + Math.min(260, 45 + hz * .4), at.z), hz > 400 ? .8 : hz > 150 ? .25 : .12); }
    else { B.key('KeyW', false); B.key('KeyS', v.vel.length() > 3); B.key('KeyC', true); }
    await L.tick(.1);
  }
  const foes = r => G.ents.filter(e => e.alive && e.kind === 'ship' && e.faction === 'pirate' && !e.passive && e.pos.distanceTo(P.pos) < r).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos));
  let dead = false, lastT = -1;
  async function act(want) {
    if (T.t === lastT) await L.tick(.1); lastT = T.t;
    if (!P.alive) { if (!dead) { dead = true; T.deaths++; log.push('   DIED at ' + obj()?.text); } L.fire(false); L.free(); for (let i = 0; i < 30 && !ui.isOpen(); i++) { await wait(100); await L.tick(.1); } return L.menus(); } dead = false;
    if (document.querySelector('.talk')?.offsetParent) return talk(want);
    if (ui.isOpen()) return L.menus();
    if (G.frozen || G.crossing || G.skip || G.mode === 'auto') { L.free(); L.fire(false); await wait(40); return L.tick(.1); }
    const other = !cv() && missions.jobTitle?.(); if (other && other !== T.other) { T.other = other; log.push('   said: (another job is running) ' + JSON.stringify([other, missions.jobObjective()])); }
    const m = target(), txt = obj()?.text || '', here = m && m.zone === G.zone;
    if (!m) { L.fire(false); return L.tick(.3); }
    if (G.mode === 'foot') {
      const dy = Math.abs(m.pos.y - P.pos.y), air = /^(Fly|Hold by|Follow|Join|Come along|Something is|There is|And another|Drive the salvors)/i.test(txt), d = flat(m.pos, P.pos);
      if (here && !air && d < (G.zone === 'kharuun' ? 700 : 260) && dy < 60) {
        if (d < 14 && L.enemiesFoot().length === 0 && /picking at/i.test(txt)) return L.tick(.2);
        const lab = m.label.toLowerCase(), hit = () => { const q = B.prompt().replace(/^E /, '').toLowerCase(); return q.includes(lab) || lab === 'odessa' && /odessa/.test(q) || lab.includes('head of the table') && /open the sitting/.test(q); };
        const was = obj()?.text; await L.walk(() => m.pos, () => ui.isOpen() || hit() || obj()?.text !== was || target()?.label !== m.label, 60);
        if (hit() && !ui.isOpen()) { L.free(); await L.press('KeyE'); await wait(60); } return;
      }
      if (here && G.zone === 'city' && !air) { const pl = G.places.filter(q => q.zone === 'city').sort((a, b) => flat(a.pos, m.pos) - flat(b.pos, m.pos))[0]; if (G.credits >= 40 && await L.travel(pl.name)) return; }
      return L.board();
    }
    const v = G.veh; if (!v) return L.tick(.1); B.key('Space', false);
    if (!here) {
      L.fire(false);
      if (G.zone === 'city' || surfaceFor(G.zone)) return up();
      if (G.zone !== 'space') { if (!await skip('Veyra')) await L.tick(1); return; }         // home, for Veyra or its orbit
      const pc = surfaceFor('city').celestial.position; if (!T.dove && v.pos.y > -1500) { T.dove = 1; if (await skip('Veyra')) return; } T.dove = 0; B.flyTo(new V(v.pos.x * .3, -9000, v.pos.z * .3), 1); B.key('ShiftLeft', true); return L.tick(.1);
    }
    T.dove = 0;
    const D = m.pos.distanceTo(v.pos);
    if (/open the chart/.test(m.label)) { L.fire(false); if (!await skip(m.label.split(':')[0])) { const f = foes(2500)[0]; if (f) for (let i = 0; i < 50 && f.alive; i++) await L.dogfight(f); else await L.tick(1); } return; }
    const duel = missions.fighting?.() || /salvor|Join|Hold the lane|at the door|Something is/i.test(txt), F = duel ? foes(2600) : [];
    if (F.length) return L.dogfight(F[0]);
    L.fire(false);
    if (orbitFor(G.zone)) {
      if (/^Dock at the Zenith/.test(txt)) { const pl = G.places.find(p => p.id === 'zenith'); if (/Dock at/.test(B.prompt())) { L.free(); await L.press('KeyE'); return L.tick(1); } B.key('ShiftLeft', false); B.flyTo(pl.mouth.clone().add(new V(0, 20, 320)), .8); return L.tick(.1); }
      const planet = G.zone !== 'space' && surfaceFor(planetZone())?.celestial.position.distanceTo(m.pos) < 1;
      const hold = /recorder|Follow whatever|There is another|And another|Come along/i.test(txt); B.key('ShiftLeft', D > 1200); B.flyTo(m.pos, planet ? 1 : hold && D < 130 ? 0 : D < 450 ? .22 : .9); return L.tick(.1);
    }
    if (/^(Fly the tide|Hold by the buoy)/.test(txt)) { B.key('ShiftLeft', false); const t = /buoy while/.test(txt) && D < 120; B.flyTo(m.pos, t ? 0 : D < 200 ? .3 : .6); return L.tick(.1); }
    return setDown(m.pos);
  }
  const planetZone = () => G.zone.replace('-orbit', '');
  return { log, async play(want, { ms = 5e5, until = 'cv_lane', simMax = 5000 } = {}) {
    const end = performance.now() + ms, t0 = T.t, d0 = T.deaths; let step = '', since = T.t; const over = () => until==='selected' ? !!cv() : rec().done.includes(until) && !cv();
    while (performance.now() < end && T.t - t0 < simMax && !over()) {
      const o = obj(), s = (o ? o.title + ': ' + o.text : '-') + ' @' + G.zone + '/' + G.mode;
      if (s !== step) { const l = `${Math.round(T.t - t0)}s ${s}  hp ${Math.round(P.hp)}${G.veh ? ' hull ' + Math.round(G.veh.hull) : ''}`; log.push(l); console.log('CV ' + l); step = s; since = T.t; }
      if (T.t - since > 420) { log.push('   STUCK'); break; }
      await act(want);
    }
    L.free(); L.fire(false); const m = target();
    return { ok: over(), t: Math.round(T.t - t0), deaths: T.deaths - d0, log, rec: rec(), credits: G.credits, now: { obj: obj(), zone: G.zone, mode: G.mode, prompt: B.prompt(), pos: P.pos.toArray().map(Math.round), veh: G.veh?.vel.length(), marker: m && { zone: m.zone, label: m.label, pos: m.pos.toArray().map(Math.round) } }, skips: T.skips, noskip: T.noskip, stalls: (T.stalls || []).slice(-4) };
  } };
})();
