// Turns bot.js into a player with thumbs: every key, mouse button and mouse move the pilot asks for becomes a touch on the control that does it.
// Buttons are pressed where they are drawn; one that is hidden, off screen or covered is noted in B.blocked and does nothing.
(() => {
  const o = window.B, held = {}, TB = { Space: 'jump', ShiftLeft: 'boost', KeyC: 'down', KeyE: 'act', KeyM: 'map', KeyR: 'target', KeyQ: 'missile', KeyH: 'call', Escape: 'menu', KeyP: 'menu' }, id = s => document.getElementById(s);
  o.blocked = {}; o.used = {};
  const send = (el, type, x, y, n) => { const e = new Event(type, { bubbles: true, cancelable: true }); e.changedTouches = [{ identifier: n, clientX: x, clientY: y }]; el.dispatchEvent(e); };
  const mid = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  function press(act, on) {
    const el = document.querySelector(`.tb[data-act="${act}"]`), was = held['b' + act]; if (!!was === on) return; if (!on) { held['b' + act] = null; return send(el, 'touchend', ...was, 30); }
    const more = el.dataset?.secondary && !el.offsetParent && document.querySelector('.touch-more'); if (more && more.offsetParent && document.body.dataset.secondary !== 'open') { more.click(); o.used.more = (o.used.more || 0) + 1; } // the tray a thumb opens first
    const [x, y] = mid(el), top = document.elementFromPoint(x, y); if (!el.offsetParent || !el.contains(top)) { o.blocked[act] = (o.blocked[act] || 0) + 1; return; }
    held['b' + act] = [x, y]; o.used[act] = (o.used[act] || 0) + 1; send(el, 'touchstart', x, y, 30);
  }
  // Real touch ownership is cancelled by game modal/boarding releaseAll.
  // A simulated thumb must begin a fresh contact when that ownership ends,
  // and must actually hit the drawn ring rather than an overlapping slider.
  let st = null, flightTouchId = 1000;
  const reached = (el,x,y)=>el.contains(document.elementFromPoint(x,y));
  function stick(x, y) {
    const el = id('tl-stick'), L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; }
    if(st&&!el.classList.contains('on')){o.used.reacquireStick=(o.used.reacquireStick||0)+1;st=null;}
    if (L < .02) { if (st) { send(el, 'touchend', ...st); st = null; } return; }
    if (!st) {
      const ring=el.querySelector('i'),b=ring.getBoundingClientRect(),rx=b.left+b.width/2,ry=b.top+b.height/2;
      const points=[[rx,ry],...[.25,.5,.75].flatMap(a=>[.25,.5,.75].map(c=>[b.left+b.width*a,b.top+b.height*c]))];
      const p=points.find(([px,py])=>el.offsetParent&&reached(el,px,py));
      if(!p){o.blocked.stick=(o.blocked.stick||0)+1;return;}
      st=[...p,++flightTouchId];o.used.stick=1;send(el,'touchstart',...st);
    }
    send(el, 'touchmove', st[0] + x * 46, st[1] + y * 46, st[2]);
  }
  function lever(u) {
    const el=id('tl-thr'),b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.bottom-14-u*(b.height-28);
    if(held.thr&&!el.classList.contains('on')){o.used.reacquireThrottle=(o.used.reacquireThrottle||0)+1;held.thr=null;}
    if(!held.thr) {
      if(!el.offsetParent||!reached(el,x,y)){o.blocked.thr=(o.blocked.thr||0)+1;return;}
      o.used.thr=1;held.thr=[x,y,++flightTouchId];send(el,'touchstart',...held.thr);
    }else send(el,'touchmove',x,y,held.thr[2]);
  }
  const letGo = () => { if (held.thr) { send(id('tl-thr'), 'touchend', ...held.thr); held.thr = null; } };
  // Regression fixtures can lift both actual drawn flight-control thumbs.
  o.releaseFlightTouch=()=>{stick(0,0);letGo();};
  const air = () => VB.G.mode !== 'foot';
  o.key = (c, on) => {
    if ((c === 'KeyF' || c === 'KeyR') && !air()) return press(c === 'KeyF' ? 'push' : 'pull', on); // on foot these keys are the two Hush buttons
    if (TB[c]) return press(TB[c], on); if (!/^Key[WASD]$/.test(c)) return; if (held[c] === on) return; held[c] = on;
    if (air()) { if (on && c === 'KeyW') lever(.45); if (on && c === 'KeyS') lever(0); return; }
    letGo(); stick((held.KeyD ? 1 : 0) - (held.KeyA ? 1 : 0), (held.KeyS ? 1 : 0) - (held.KeyW ? 1 : 0));
  };
  o.tap = c => {
    if (VB.ui.isOpen()) { if (c === 'KeyE') { const l = [...document.querySelectorAll('button.next, button.opt')].filter(b => b.offsetParent && !b.disabled); (l.find(b => b.matches('.next')) || l[0])?.click(); } else if (c === 'KeyM') [...document.querySelectorAll('button')].find(b => b.offsetParent && /^(back|close)$/i.test(b.innerText.trim()))?.click(); return; }
    if (c === 'KeyD' && air()) { press('roll', true); setTimeout(() => press('roll', false), 0); return; } o.key(c, true); o.key(c, false);
  };
  o.mouse = (b, on) => press(b === 2 ? 'aim' : 'fire', on);
  let lx = 0; // the right thumb drags to look; it lands on the look area each time
  o.look = (dx, dy) => { const el = id('tl-look'), b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.height * .35; lx++; send(el, 'touchstart', x, y, 40); send(el, 'touchmove', x + dx / 2.4, y + dy / 2.4, 40); send(el, 'touchend', x + dx / 2.4, y + dy / 2.4, 40); };
  o.flyTo = (t, thr = .55) => {
    const v = VB.G.veh, d = t.clone().sub(v.pos), L = d.length(); d.applyQuaternion(v.q.clone().invert()); const bx = d.z > 0 ? Math.sign(d.x) : Math.atan2(d.x, -d.z), by = Math.asin(Math.max(-1, Math.min(1, d.y / L))), g = q => Math.max(-1, Math.min(1, Math.sign(q) * Math.pow(Math.abs(q) * 2.2, .75)));
    stick(g(bx), g(-by)); lever(thr); return L;
  };
})();
