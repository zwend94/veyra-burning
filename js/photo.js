// Photo mode: a free camera near the player while the world stays frozen, with field of view, time of day, a few filters and a PNG.
// The game's frame loop goes on drawing while G.frozen, so this only moves the camera and relights; nothing in the world steps.
// openPhoto({ camera, canvas, draw, relight?, clutter?(show) }, onExit) returns a handle, or null (after calling onExit).
import { G, THREE, V3, clamp } from './core.js';
import { raycast, solid } from './world.js';
import { releaseAll, clearEdges } from './input.js';
import { env } from './city.js';
import { P } from './player.js';
import { ui } from './ui.js';

export const FILTERS = [['None', ''], ['Noir', 'grayscale(1) contrast(1.15)'], ['Postcard', 'sepia(.45) saturate(1.3)'], ['Cold', 'hue-rotate(-14deg) saturate(.85) brightness(1.04)'], ['Loud', 'saturate(1.6) contrast(1.08)']];
export const REACH = { foot: 25, craft: 60 };
const SKIN = .35, FOV = [20, 100];
const CSS = `
.photo { position: absolute; inset: 0; pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none; }
.photo .bar-p { position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; align-items: center; padding: 8px 8px calc(8px + env(safe-area-inset-bottom)); background: rgba(10, 8, 14, .6); }
.photo label { display: flex; gap: 6px; align-items: center; font: 600 15px var(--cond); }
.photo input { width: 120px; min-height: 44px; }
.photo.bare .bar-p { display: none; }
body.photo-nohud #hud, body.photo-nohud .msgs, body.photo-on #touch { visibility: hidden; }
@media (max-height: 460px) { .photo .bar-p { gap: 4px; padding: 4px; } .photo input { width: 90px; } }
`;
let open = null, styled = false;

// Move pos by d, one axis at a time so it slides along walls, staying within `reach` of the anchor
export function confine(pos, d, anchor, reach) {
  for (const a of ['x', 'y', 'z']) {
    if (!d[a]) continue;
    const to = pos.clone(); to[a] += d[a];
    const off = to.clone().sub(anchor); if (off.length() > reach) to.copy(anchor).addScaledVector(off.normalize(), reach);
    const seg = to.clone().sub(pos), L = seg.length(); if (L < 1e-5) continue;
    // a camera that begins inside a box is let out
    if (!solid(pos.x, pos.y, pos.z, SKIN).length && (raycast(pos, seg.divideScalar(L), L + SKIN) < L + SKIN - 1e-3 || solid(to.x, to.y, to.z, SKIN).length)) continue;
    pos.copy(to);
  }
  return pos;
}

export function openPhoto(H, onExit) {
  if (open || !P.alive || G.mode === 'title' || ui.isOpen()) { onExit?.(); return null; }
  const { camera: cam, canvas } = H;
  if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const was = { frozen: G.frozen, pos: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov, near: cam.near, t: env.t, filter: canvas.style.filter };
  // the cockpit dash rides on the camera and would fly along
  const worn = cam.children.filter(c => c.visible); worn.forEach(c => { c.visible = false; });
  G.frozen = true; releaseAll(); document.exitPointerLock?.(); document.activeElement?.blur?.();
  const anchor = P.pos.clone(), reach = G.mode === 'foot' ? REACH.foot : REACH.craft;
  const e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'); let yaw = e.y, pitch = e.x, filter = 0, hud = false;
  const keys = new Set(), push = { x: 0, y: 0 }, lift = new Set(), offs = [];
  const on = (t, k, f, o) => { t.addEventListener(k, f, o); offs.push(() => t.removeEventListener(k, f, o)); };
  const add = (tag, parent, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; parent.appendChild(n); return n; };
  const el = add('div', document.getElementById('ui'), 'photo'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Photo mode');
  const bar = add('div', el, 'bar-p');
  document.body.classList.add('photo-on', 'photo-nohud'); H.clutter?.(false);

  const look = (dx, dy) => { yaw -= dx; pitch = clamp(pitch - dy, -1.5, 1.5); cam.quaternion.setFromEuler(e.set(pitch, yaw, 0, 'YXZ')); };
  const zoom = v => { cam.fov = clamp(v, ...FOV); cam.updateProjectionMatrix(); fov.value = cam.fov; H.relight?.(); };
  const clock = t => { env.t = ((t % 1) + 1) % 1; time.value = env.t; H.relight?.(); };
  const tint = () => { filter = (filter + 1) % FILTERS.length; canvas.style.filter = FILTERS[filter][1]; fb.textContent = `Filter: ${FILTERS[filter][0]}`; };
  const toggleHud = () => { hud = !hud; document.body.classList.toggle('photo-nohud', !hud); H.clutter?.(hud); };
  const bare = () => el.classList.toggle('bare');

  function save() {
    // the drawing buffer is only good in the same task as the draw
    H.draw();
    const out = document.createElement('canvas'); out.width = canvas.width; out.height = canvas.height;
    const x = out.getContext('2d'), css = FILTERS[filter][1], can = typeof x.filter === 'string';
    if (css && can) x.filter = css;
    x.drawImage(canvas, 0, 0);
    out.toBlob(blob => {
      if (!blob) return ui.toast('The picture did not take.', 'bad');
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `veyra-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      ui.toast(css && !can ? 'Saved without the filter. This browser cannot bake it in.' : 'Picture saved. Very tasteful.', 'good');
    }, 'image/png');
  }
  function close() {
    if (!open) return; open = null; offs.forEach(f => f()); el.remove();
    document.body.classList.remove('photo-on', 'photo-nohud'); H.clutter?.(true);
    cam.position.copy(was.pos); cam.quaternion.copy(was.q); cam.fov = was.fov; cam.near = was.near; cam.updateProjectionMatrix();
    worn.forEach(c => { c.visible = true; });
    env.t = was.t; canvas.style.filter = was.filter; H.relight?.();
    G.frozen = was.frozen; releaseAll(); clearEdges(); onExit?.();
  }

  const button = (text, fn) => { const b = add('button', bar, 'btn small', text); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const slider = (label, min, max, step, value, fn) => { const l = add('label', bar, '', label), i = add('input', l); Object.assign(i, { type: 'range', min, max, step, value }); i.oninput = () => fn(+i.value); return i; };
  const holding = (text, v) => { const b = button(text); on(b, 'pointerdown', ev => { ev.preventDefault(); lift.add(v); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) on(b, k, () => lift.delete(v)); };
  holding('Up', 1); holding('Down', -1);
  const fov = slider('View', ...FOV, 1, cam.fov, zoom), time = slider('Hour', 0, 1, .005, env.t, clock);
  const fb = button('Filter: None', tint); button('HUD', toggleHud); button('Hide panel', bare); button('Save PNG', save); button('Done', close).classList.add('primary');

  // drag to look; a thumb on the left half is a stick
  const drags = new Map();
  on(el, 'pointerdown', ev => {
    if (ev.target !== el) return; ev.preventDefault(); el.setPointerCapture?.(ev.pointerId);
    drags.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, stick: ev.pointerType === 'touch' && ev.clientX < innerWidth * .45, moved: 0 });
  });
  on(el, 'pointermove', ev => {
    const d = drags.get(ev.pointerId); if (!d) return;
    d.moved += Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y);
    if (d.stick) { push.x = clamp((ev.clientX - d.x0) / 60, -1, 1); push.y = clamp((ev.clientY - d.y0) / 60, -1, 1); }
    else look((ev.clientX - d.x) * .004, (ev.clientY - d.y) * .004);
    d.x = ev.clientX; d.y = ev.clientY;
  });
  const release = ev => { const d = drags.get(ev.pointerId); if (!d) return; drags.delete(ev.pointerId); if (d.stick) push.x = push.y = 0; if (d.moved < 8) el.classList.remove('bare'); };
  on(el, 'pointerup', release); on(el, 'pointercancel', release);
  on(el, 'wheel', ev => { ev.preventDefault(); zoom(cam.fov + Math.sign(ev.deltaY) * 3); }, { passive: false });

  const ONCE = { Escape: close, KeyF: tint, KeyH: toggleHud, KeyX: bare, KeyP: save };
  const HELD = /^(Key[WASDCTYZVQE]|Space|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/;
  on(window, 'keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    ev.stopPropagation();
    if (ONCE[ev.code]) { ev.preventDefault(); if (!ev.repeat) ONCE[ev.code](); }
    else if (HELD.test(ev.code)) { ev.preventDefault(); keys.add(ev.code); }
  }, true);
  on(window, 'keyup', ev => keys.delete(ev.code), true);
  on(window, 'blur', () => { keys.clear(); lift.clear(); drags.clear(); push.x = push.y = 0; });

  // gamepad: presses act on release, so nothing is still held when play resumes; buttons held on opening are ignored
  let pads = null; const armed = new Set();
  const TAP = { 1: close, 9: close, 2: save, 3: tint, 8: bare, 12: toggleHud };
  const dz = v => (Math.abs(v || 0) < .18 ? 0 : v);
  function tick(dt) {
    if (!open) return;
    const k = c => (keys.has(c) ? 1 : 0), p = [...(navigator.getGamepads?.() || [])].find(g => g), b = i => !!p?.buttons[i]?.pressed, ax = p?.axes || [];
    if (p) {
      const now = Object.fromEntries(Object.keys(TAP).map(i => [i, b(+i)])), old = pads || now; pads = now;
      for (const i in now) { if (now[i] && !old[i]) armed.add(i); else if (!now[i] && armed.delete(i)) { TAP[i](); if (!open) return; } }
    }
    look((k('ArrowRight') - k('ArrowLeft')) * 1.6 * dt + dz(ax[2]) * 2.4 * dt, (k('ArrowDown') - k('ArrowUp')) * 1.2 * dt + dz(ax[3]) * 1.8 * dt);
    const zd = k('KeyV') - k('KeyZ') + (b(5) ? 1 : 0) - (b(4) ? 1 : 0); if (zd) zoom(cam.fov + zd * 30 * dt);
    const td = k('KeyY') - k('KeyT') + (b(15) ? 1 : 0) - (b(14) ? 1 : 0); if (td) clock(env.t + td * .08 * dt);
    const side = clamp(k('KeyD') - k('KeyA') + push.x + dz(ax[0]), -1, 1), ahead = clamp(k('KeyW') - k('KeyS') - push.y - dz(ax[1]), -1, 1);
    const up = clamp(k('Space') + k('KeyE') - k('KeyC') - k('KeyQ') + (lift.has(1) ? 1 : 0) - (lift.has(-1) ? 1 : 0) + (p?.buttons[7]?.value || 0) - (p?.buttons[6]?.value || 0), -1, 1);
    if (side || ahead || up) {
      const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') || b(10) ? 18 : 6) * dt;
      const d = V3(side, 0, -ahead).applyQuaternion(cam.quaternion); d.y += up;
      confine(cam.position, d.multiplyScalar(speed), anchor, reach);
    }
    H.relight?.();
  }
  let last = performance.now();
  const loop = t => { if (!open) return; requestAnimationFrame(loop); tick(Math.min(.05, Math.max(0, (t - last) / 1000))); last = t; };
  open = { tick, close, save, anchor, reach };
  requestAnimationFrame(loop);
  return open;
}
