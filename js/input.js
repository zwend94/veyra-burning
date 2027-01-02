// Keyboard + mouse (pointer lock when allowed, drag/cursor fallback), gamepad, touch.
import { G, clamp } from './core.js';
import { hushAvailable, bladeAvailable } from './prologue-state.js';
import { createBladeGesture } from './blade-gesture.js';
export const inp = { mx: 0, my: 0, lx: 0, ly: 0, stick: { x: 0, y: 0 }, held: {}, locked: false, touch: false, cx: 0, cy: 0, drag: false, padOn: false, dev: 'keys' };
const MAP = { KeyW: 'fwd', KeyS: 'back', KeyA: 'left', KeyD: 'right', ShiftLeft: 'boost', ShiftRight: 'boost', Space: 'jump', KeyC: 'down', ControlLeft: 'fire', KeyE: 'act', KeyF: 'act', KeyG: 'charge', KeyH: 'call', KeyM: 'map', Digit0: 'deck', Digit9: 'fleet', KeyJ: 'skip', KeyR: 'target', Tab: 'target', KeyQ: 'missile', Digit1: 'w1', Digit2: 'w2', Digit3: 'w3', Digit4: 'w4', KeyI: 'char', KeyT: 'cast', KeyZ: 'power', KeyV: 'view', KeyX: 'flip', KeyB: 'quick', Digit5: 'quick2', Digit6: 'quick3', Escape: 'menu', KeyP: 'menu', ArrowLeft: 'al', ArrowRight: 'ar', ArrowUp: 'au', ArrowDown: 'ad' };
// Once the Hush is learned these mean something else on foot
// Foot-only keyboard aim. Offer a short list of unassigned gameplay keys;
// no modifier/browser shortcuts, and no overlap with modal/map controls.
export const AIM_KEYS = Object.freeze(['KeyU','KeyN','KeyK','KeyO']);
export const aimKey = () => AIM_KEYS.includes(G.aimKey) ? G.aimKey : AIM_KEYS[0];
export const aimKeyLabel = () => aimKey().slice(3);
let keyboardAimCode = null;
export function setAimKey(code) {
  if (!AIM_KEYS.includes(code)) return false;
  keyboardAimCode = null; set('aim', false, 'keyboardAim'); if (!down('aim')) edge.aim = false;
  G.aimKey = code; return true;
}
const FLIGHT = { KeyZ: 'vector', KeyT: 'face' };
const FOOT = { KeyF: 'push', KeyR: 'pull' }, PAD_FOOT = { 3: 'push', 11: 'pull', 5: 'cast', 15: 'power' };
// RB keeps sprinting (and D-pad right stays free) until there is a power to cast
const PAD_CAST = { 5: true, 15: true };
const onFoot = () => G.mode === 'foot' && hushAvailable(G);
const now = {}, edge = {}, src = {};
function set(a, on, from = 'k') { const s = src[a] || (src[a] = {}); s[from] = on; const v = Object.values(s).some(Boolean); if (v && !now[a]) edge[a] = true; now[a] = v; }
export const down = a => !!now[a];
export const hit = a => { if (edge[a]) { edge[a] = false; return true; } return false; };
export const clearEdges = () => { for (const k in edge) edge[k] = false; };
let touchResets = [], wheelDelta=0, wheelContext=null, bladeGesture=null;
const shiftSource=code=>code==='ShiftLeft'||code==='ShiftRight'?'k:'+code:'k';
const throttleContext=(helming=false)=>helming?'capital':G.mode==='fly'&&G.veh?G.veh:null;
const clearWheel=()=>{wheelDelta=0;wheelContext=null;};
// One relative delta per game-frame; the actual flight or helm owner retains its own clamp/lever.
inp.takeThrottleWheel=kind=>{
  const context=kind==='capital'?'capital':throttleContext();
  const out=context&&context===wheelContext&&live()&&!G.crossing&&!G.skip?wheelDelta:0;
  clearWheel();return out;
};
export function releaseAll() { keyboardAimCode = null;clearWheel(); for (const a in src) { src[a] = {}; now[a] = false; } clearEdges(); inp.lx = inp.ly = 0; inp.tx = inp.ty = 0; inp.thr = null; for (const reset of touchResets) reset(); }
let cv, ever = false, refused = false, cinematicExit = false, cinematicRestore = false, cinematicPointerActive = false;
let modalExit = false, modalRestore = false;
// Browsers refuse a new lock for about a second after the last one ended, so try once more.
let live = () => false;
export function lock(again = true) {
  if (inp.touch || !live()) return;
  // The delayed release of a stale capture may arrive after the sheet closes.
  // Remember only an explicit active-game request, rather than reacquiring in a modal.
  if (modalExit) { modalRestore = true; return; }
  if (inp.locked) return;
  try { const p = cv.requestPointerLock?.(); p?.catch?.(() => { refused = true; if (again && ever) setTimeout(() => live() && lock(false), 1400); }); } catch { }
}
// A short cinematic may end before the asynchronous pointerlockchange
// event arrives. Suppress only that intentional exit's synthetic Pause edge.
export function releaseCinematicPointer() {
  cinematicPointerActive = true;
  if (!cv || document.pointerLockElement !== cv || !document.exitPointerLock) return false;
  cinematicExit = true; cinematicRestore = false;
  try { document.exitPointerLock(); } catch { cinematicExit = false; }
  return true;
}
export function returnCinematicPointer(want) {
  cinematicPointerActive = false;
  if (cinematicExit) { cinematicRestore = !!want; return; }
  if (want && live()) lock();
}
export function initInput(canvas, playing, helming = () => false) {
  cv = canvas; live = playing; inp.touch = matchMedia('(pointer:coarse)').matches;
  addEventListener('keydown', e => { if (e.code === aimKey()) { if (playing() && G.mode === 'foot' && !helming()) { inp.dev = 'keys'; e.preventDefault(); if (!e.repeat) { keyboardAimCode=e.code; set('aim', true, 'keyboardAim'); } } return; } const a = helming() && e.code === 'KeyQ' ? 'cycleOrdnance' : G.mode === 'fly' && FLIGHT[e.code] || onFoot() && FOOT[e.code] || MAP[e.code]; if (!a) return; if (playing()) { inp.dev = 'keys'; e.preventDefault(); if (!e.repeat) set(a, true, shiftSource(e.code)); } });
  addEventListener('keyup', e => { if (e.code === keyboardAimCode) { keyboardAimCode=null; set('aim', false, 'keyboardAim'); } const a = MAP[e.code]; if (a) set(a, false, shiftSource(e.code)); if (FOOT[e.code]) set(FOOT[e.code], false); if (FLIGHT[e.code]) set(FLIGHT[e.code], false); if (e.code === 'KeyQ') set('cycleOrdnance', false); });
  addEventListener('blur', releaseAll);
  document.addEventListener('pointerlockchange', () => {
    const was = inp.locked; inp.locked = document.pointerLockElement === cv; ever ||= inp.locked;
    if (inp.locked) {
      refused = false;
      // A lock request dispatched before the cue may complete after the
      // modal appears. Relinquish that stale capture without synthesizing Pause.
      if (cinematicPointerActive) { releaseCinematicPointer(); return; }
      // Dialogue closes before its delayed merchant sheet opens. A request
      // made in that gap can resolve after the modal freezes input.
      if (!playing()) {
        modalExit = true; modalRestore = false;
        try { document.exitPointerLock?.(); } catch { modalExit = false; }
        return;
      }
    }
    if (!inp.locked && cinematicExit) {
      const restore = cinematicRestore; cinematicExit = cinematicRestore = false;
      if (restore && playing()) lock();
      return;
    }
    if (!inp.locked && modalExit) {
      const restore = modalRestore; modalExit = modalRestore = false;
      if (restore && playing() && !cinematicPointerActive) lock();
      return;
    }
    if (was && !inp.locked && playing()) set('menu', true, 'l'), set('menu', false, 'l');
  });
  cv.addEventListener('mousedown', e => { if (!playing() || inp.touch || e.button !== 0 && e.button !== 2) return; if (!inp.locked) { const no = refused; lock(); if (ever && !no) return; } set(e.button === 2 ? (helming() ? 'secondaryFire' : 'aim') : 'fire', true, 'm'); });
  addEventListener('mouseup', e => {
    if (e.button === 0) set('fire', false, 'm');
    if (e.button === 2) { set('aim', false, 'm'); set('secondaryFire', false, 'm'); }
  });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // Only actual piloting consumes wheel; UI and ground scrolling retain their browser behavior.
  cv.addEventListener('wheel',e=>{
    const context=throttleContext(helming());
    if(!context||!playing()||G.crossing||G.skip||G.player?.alive===false||e.ctrlKey||e.metaKey||!Number.isFinite(e.deltaY)||!e.deltaY)return;
    if(wheelContext!==context){clearWheel();wheelContext=context;}
    const units=e.deltaMode===1?e.deltaY/3:e.deltaMode===2?e.deltaY:e.deltaY/100;
    wheelDelta=clamp(wheelDelta+clamp(-units*.12,-.25,.25),-1,1);
    inp.dev='keys';e.preventDefault();
  },{passive:false});
  addEventListener('mousemove', e => { inp.cx = e.clientX / innerWidth * 2 - 1; inp.cy = e.clientY / innerHeight * 2 - 1; if (playing()) { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) inp.dev = 'keys'; inp.mx += clamp(e.movementX, -200, 200); inp.my += clamp(e.movementY, -200, 200); } });
  if (inp.touch) initTouch(helming);
}
function initTouch(helming) {
  touchResets = [];bladeGesture=null;
  // This pad owns one touch ID and a distinct input source. A swipe emits
  // the existing fire edge without holding it; a stationary hold guards.
  const bladePad=document.getElementById('tl-blade-gesture');
  if(bladePad){
    const gesture=bladeGesture=createBladeGesture({
      enabled:()=>live()&&!helming()&&G.mode==='foot'&&G.player?.alive===true&&G.player.weapon===3&&bladeAvailable(G)&&!G.prologueActive,
      strike:()=>{set('fire',true,'bladeGesture');set('fire',false,'bladeGesture');},
      guard:on=>set('aim',on,'bladeGesture'),
      state:phase=>bladePad.dataset.gesture=phase,
    });
    bladePad.addEventListener('touchstart',e=>{for(const t of e.changedTouches)gesture.start(t.identifier,t.clientX,t.clientY);e.preventDefault();},{passive:false});
    bladePad.addEventListener('touchmove',e=>{for(const t of e.changedTouches)gesture.move(t.identifier,t.clientX,t.clientY);e.preventDefault();},{passive:false});
    for(const type of ['touchend','touchcancel'])bladePad.addEventListener(type,e=>{for(const t of e.changedTouches)gesture.end(t.identifier);});
    touchResets.push(()=>gesture.cancel());
  }
  // Floating stick: the ring jumps to where the thumb lands, and the stick reads from there
  const st = document.getElementById('tl-stick'), ring = st?.firstElementChild; let id = null, ox = 0, oy = 0;
  if (st && ring) {
    const R = 46, put = (dx, dy) => { st.style.setProperty('--x', dx + 'px'); st.style.setProperty('--y', dy + 'px'); };
    const mv = e => { for (const t of e.changedTouches) if (t.identifier === id) { let dx = t.clientX - ox, dy = t.clientY - oy; const L = Math.hypot(dx, dy); if (L > R) { dx *= R / L; dy *= R / L; } const k = L < 5 ? 0 : 1; inp.tx = dx / R * k; inp.ty = dy / R * k; put(dx * 34 / R, dy * 34 / R); } e.preventDefault(); };
    const reset = () => { id = null; inp.tx = inp.ty = 0; put(0, 0); ring.style.left = ring.style.top = ring.style.bottom = ''; st.classList.remove('on'); };
    const up = e => { for (const t of e.changedTouches) if (t.identifier === id) reset(); };
    touchResets.push(reset);
    st.addEventListener('touchstart', e => { e.preventDefault(); if (id !== null) return; const t = e.changedTouches[0], b = st.getBoundingClientRect(), h = ring.offsetWidth / 2; id = t.identifier; ox = t.clientX; oy = t.clientY; ring.style.left = ox - b.left - h + 'px'; ring.style.top = oy - b.top - h + 'px'; ring.style.bottom = 'auto'; st.classList.add('on'); mv(e); }, { passive: false });
    st.addEventListener('touchmove', mv, { passive: false }); st.addEventListener('touchend', up); st.addEventListener('touchcancel', up);
  }
  // Throttle slider: inp.thr is 0 to 1 while a thumb is on it, null otherwise. Its ends snap, so stop and full are easy to reach
  const th = document.getElementById('tl-thr'); let hid = null;
  if (th) {
    const mv = e => { for (const t of e.changedTouches) if (t.identifier === hid) { const b = th.getBoundingClientRect(), u = (b.bottom - 14 - t.clientY) / (b.height - 28); inp.thr = u < .06 ? 0 : u > .94 ? 1 : u; } e.preventDefault(); };
    const reset = () => { hid = null; inp.thr = null; th.classList.remove('on'); };
    const up = e => { for (const t of e.changedTouches) if (t.identifier === hid) reset(); };
    touchResets.push(reset);
    th.addEventListener('touchstart', e => { e.preventDefault(); if (hid !== null) return; hid = e.changedTouches[0].identifier; th.classList.add('on'); mv(e); }, { passive: false });
    th.addEventListener('touchmove', mv, { passive: false }); th.addEventListener('touchend', up); th.addEventListener('touchcancel', up);
  }
  // Dragging the thumb that holds Fire also aims, so the other hand is free for the throttle
  const fb = document.querySelector('.tb[data-act="fire"]'); let fid = null, fx = 0, fy = 0;
  if (fb) {
    fb.addEventListener('touchstart', e => { const t = e.changedTouches[0]; fid = t.identifier; fx = t.clientX; fy = t.clientY; });
    fb.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === fid) { inp.mx += (t.clientX - fx) * 2.4; inp.my += (t.clientY - fy) * 2.4; fx = t.clientX; fy = t.clientY; } e.preventDefault(); }, { passive: false });
  }
  let lid = null, px = 0, py = 0; const zone = [cv, document.getElementById('tl-look')].filter(Boolean);
  touchResets.push(() => { lid = null; fid = null; inp.mx = inp.my = 0; });
  for (const z of zone) {
    z.addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (lid === null) { lid = t.identifier; px = t.clientX; py = t.clientY; } e.preventDefault(); }, { passive: false });
    z.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === lid) { inp.mx += (t.clientX - px) * 2.4; inp.my += (t.clientY - py) * 2.4; px = t.clientX; py = t.clientY; } e.preventDefault(); }, { passive: false });
    for (const k of ['touchend', 'touchcancel']) z.addEventListener(k, e => { for (const t of e.changedTouches) if (t.identifier === lid) lid = null; });
  }
  // A cancelled or delayed old gesture must not release a newly held action.
  // Each button owns its fingers independently of keyboard/gamepad sources.
  document.querySelectorAll('[data-act]').forEach((b, i) => {
    const a = b.dataset.act, source = 't' + i, ids = new Set();
    // Legacy synthetic event fixtures have no TouchList; real touch events use IDs.
    const each = (e, fn) => { if (!e.changedTouches) fn(null); else for (const t of e.changedTouches) fn(t.identifier); };
    b.addEventListener('touchstart', e => { each(e, id => ids.add(id)); set(a, ids.size > 0, source); e.preventDefault(); }, { passive: false });
    for (const k of ['touchend', 'touchcancel']) b.addEventListener(k, e => { each(e, id => ids.delete(id)); set(a, ids.size > 0, source); });
    touchResets.push(() => ids.clear());
  });
}
const PAD = { 0: 'jump', 1: 'down', 2: 'act', 3: 'target', 4: 'missile', 5: 'boost', 6: 'aim', 7: 'fire', 8: 'map', 9: 'menu', 10: 'boost', 11: 'view', 12: 'call', 13: 'charge', 14: 'skip', 15: 'flip', 16: 'char', 17: 'char' };
// Buttons that mean something else in flight: D-pad down is pulse charge on foot and barrel roll in the air
const PAD_AIR = { 13: 'roll' };
// D-pad left is the skip drive at the helm and a quick medkit on foot
const PAD_WALK = { 14: 'quick' };
const dz = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84;
// Without pointer lock the cursor stops at the window edge, so keep turning while it rests there
const edgeTurn = (v, flying) => inp.locked || inp.touch || flying || Math.abs(v) < .82 ? 0 : Math.sign(v) * Math.min(1, (Math.abs(v) - .82) / .15);
// A disconnected gamepad no longer owns any buttons or analogue steering.
let padSteering = false;
function releasePad() {
  for (const b in PAD) for (const action of [PAD[b], PAD_AIR[b], PAD_WALK[b], PAD_FOOT[b]]) {
    if (action && src[action]?.['p' + b]) {
      set(action, false, 'p' + b);
      if (!now[action]) edge[action] = false;
    }
  }
  if (padSteering) { inp.stick.x = inp.stick.y = 0; inp.stick.held = false; }
  padSteering = false; inp.padOn = false;
  if (inp.dev === 'pad') inp.dev = inp.touch ? 'touch' : 'keys';
}
// Call once per frame before the game reads input
export function pollInput(dt, flying, helming = false) {
  bladeGesture?.step(dt);
  if(wheelContext&&(!live()||G.crossing||G.skip||wheelContext!==throttleContext(helming)))clearWheel();
  if (G.mode !== 'foot' && src.aim?.keyboardAim) { keyboardAimCode=null; set('aim', false, 'keyboardAim'); if (!down('aim')) edge.aim = false; }
  const g = navigator.getGamepads?.()[0]; let px = 0, py = 0, rx = 0, ry = 0;
  if (!g && inp.padOn) releasePad();
  if (g) { inp.padOn = true; for (const b in PAD) { const on = !!g.buttons[b]?.pressed, air = flying && PAD_AIR[b], foot = !!PAD_FOOT[b] && onFoot() && (!PAD_CAST[b] || !!G.canCast), walk = !!PAD_WALK[b] && G.mode === 'foot'; set(PAD[b], on && !air && !foot && !walk, 'p' + b); if (PAD_WALK[b]) set(PAD_WALK[b], on && walk, 'p' + b); if (PAD_AIR[b]) set(PAD_AIR[b], on && !!air, 'p' + b); if (PAD_FOOT[b]) set(PAD_FOOT[b], on && foot, 'p' + b); } px = dz(g.axes[0]); py = dz(g.axes[1]); rx = dz(g.axes[2]); ry = dz(g.axes[3]); }
  if (g && (px || py || rx || ry || g.buttons.some(b => b?.pressed))) inp.dev = 'pad'; // which device prompts should speak for
  const ax = (down('ar') ? 1 : 0) - (down('al') ? 1 : 0), ay = (down('ad') ? 1 : 0) - (down('au') ? 1 : 0), s = G.sens * .0022;
  // the touch stick walks on foot and steers in flight
  const tx = flying ? 0 : inp.tx || 0, ty = flying ? 0 : inp.ty || 0;
  inp.x = clamp((down('right') ? 1 : 0) - (down('left') ? 1 : 0) + px + tx, -1, 1); inp.y = clamp((down('fwd') ? 1 : 0) - (down('back') ? 1 : 0) - py - ty, -1, 1);
  const iv = G.invert ? -1 : 1;
  inp.lx = (inp.mx * s) + edgeTurn(inp.cx, flying) * 2.2 * dt + (rx * Math.abs(rx) * 2.8 + (helming ? 0 : ax) * 1.9) * dt; inp.ly = (inp.my * s + edgeTurn(inp.cy, flying) * 1.1 * dt + (ry * Math.abs(ry) * 2 + (helming ? 0 : ay) * 1.4) * dt) * iv;
  if (flying) {
    const k = inp.stick;
    if (g && (rx || ry)) { k.x = rx; k.y = ry * iv; padSteering = true; } else if (inp.touch && (inp.tx || inp.ty)) { k.x = inp.tx; k.y = inp.ty * iv; k.held = true; padSteering = false; } else if (ax || ay) { k.x = clamp(k.x + ax * dt * 3.4, -1, 1); k.y = clamp(k.y + ay * iv * dt * 3.4, -1, 1); padSteering = false; }
    else if (inp.locked || inp.touch) { k.x += inp.mx * s * 1.7; k.y += inp.my * s * 1.7 * iv; const r = Math.hypot(k.x, k.y); if (r > 1) { k.x /= r; k.y /= r; } if (inp.mx || inp.my) { k.held = false; padSteering = false; } const d = Math.exp(-(inp.touch ? k.held ? 8 : 2.6 : 1.15) * dt); k.x *= d; k.y *= d; } // a released stick centres quickly
    else { const f = v => { const a = Math.abs(v); return a < .06 ? 0 : clamp(Math.sign(v) * (a - .06) * 1.5, -1, 1); }; k.x = f(inp.cx); k.y = f(inp.cy) * iv; padSteering = false; }
  }
  inp.mx = inp.my = 0;
}
