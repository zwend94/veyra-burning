// The strip that shows and sets the flown craft's power, shield facing and flares, and warns of missiles.
// Keys do the same things (1 to 4, T, G); the buttons are the touch and pointer route.
let root, cells, warn, toggle, shown = '';
function setOpen(open){if(!root)return;root.dataset.open=String(open);toggle.setAttribute('aria-expanded',String(open));}
export function closeFlightSystems(){setOpen(false);}
const NAMES = { eng: 'Engines', wpn: 'Weapons', shd: 'Shields' };
// Short labels fit the compact, explicitly opened touch panel; desktop retains the full strip.
const SHORT = { eng: 'ENG', wpn: 'WPN', shd: 'SHD' };
function build(act) {
  root = document.createElement('div'); root.id = 'flightsys'; root.hidden = true;
  warn = root.appendChild(document.createElement('p')); warn.setAttribute('role', 'alert'); warn.hidden = true;
  toggle=root.appendChild(document.createElement('button'));toggle.id='flightsys-toggle';toggle.type='button';toggle.textContent='SYS';toggle.setAttribute('aria-label','Flight systems');toggle.setAttribute('aria-controls','flight-system-actions');setOpen(false);
  toggle.addEventListener('pointerdown',e=>e.stopPropagation());
  toggle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const open=root.dataset.open!=='true';if(open)document.dispatchEvent(new Event('flight-systems-open'));setOpen(open);});
  const row = root.appendChild(document.createElement('div'));row.id='flight-system-actions';row.setAttribute('aria-label','Flight system controls');
  cells = {};
  for (const id of ['eng', 'wpn', 'shd', 'face', 'flare']) {
    const b = row.appendChild(document.createElement('button')); b.type = 'button'; b.dataset.sys = id; cells[id] = b;
    // A native activation click is shared by a mouse, a touch tap and a
    // keyboard/switch. Do not also activate on pointerdown: coarse-pointer
    // browsers can emit a zero-detail click after the same gesture.
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); act(id); });
  }
  document.body.appendChild(root);
}
// state: null hides the strip. Otherwise { power, flares, missile: metres or null }.
export function flightSystems(state, act) {
  if (!state) { if (root && !root.hidden) { root.hidden = true;closeFlightSystems(); } return; }
  if (!root) build(act);
  root.hidden = false;
  const { power, flares, missile } = state, near = missile == null ? null : Math.round(missile / 10) * 10;
  const touch = document.body.classList.contains('touch');
  const key = [power.eng, power.wpn, power.shd, power.face, flares, near, touch].join();
  if (key === shown) return; shown = key;
  for (const k of ['eng', 'wpn', 'shd']) { cells[k].textContent = `${(touch ? SHORT : NAMES)[k]} ${'■'.repeat(power[k])}${'□'.repeat(4 - power[k])}`; cells[k].setAttribute('aria-label', `${NAMES[k]} power ${power[k]} of 4`); }
  cells.face.textContent = touch ? { even: 'Even', fore: 'Fore', aft: 'Aft' }[power.face] : `Screen ${power.face}`;
  cells.face.setAttribute('aria-label', `Screen ${power.face}`); cells.flare.textContent = `Flares ${flares}`; cells.flare.disabled = !flares;
  warn.hidden = near == null; if (near != null) warn.textContent = `Missile ${near} m`;
}
