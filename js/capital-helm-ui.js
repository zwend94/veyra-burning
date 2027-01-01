// The helm readout and its controls. Built on first use; the rest of the flight HUD is hidden
// by the `helming` body class while it is up.
const km = m => (m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1) + ' km');
export const helmDistance = km;

const MODES = {
  steer: ['Steer', 'sets throttle and yaw'],
  attitude: ['Pitch & roll', 'pitches and rolls the hull'],
  thrusters: ['Thrusters', 'moves the hull up, down or sideways'],
};
const VIEW = { bridge: 'bridge', chase: 'outside', tactical: 'overhead' };

export function createHelmPanel({ onStop, onNav, onView, onHold, onAxes, touch = () => false }) {
  let root = null, parts = null;
  const make = (tag, cls, parent, text) => {
    const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e;
  };
  const set = (e, text) => { if (e._t !== text) e.textContent = e._t = text; };
  function build() {
    root = make('section', 'plate helm-panel', document.body); root.setAttribute('aria-label', 'Helm');
    const title = make('h2', '', root), row = make('div', 'helm-gauges', root);
    const gauge = label => { const g = make('div', '', row); make('span', '', g, label); return make('strong', '', g); };
    const speed = gauge('Speed'), throttle = gauge('Throttle'), heading = gauge('Heading');
    const course = make('p', 'helm-course', root), warn = make('p', 'helm-warn', root); warn.setAttribute('role', 'status'); let view = null;
    const keys = make('div', 'helm-keys', root);
    const button = (label, key, f) => {
      const b = make('button', 'btn small', keys); b.type = 'button'; if (!touch()) make('kbd', '', b, key);
      make('span', '', b, label); b.addEventListener('click', e => { e.preventDefault(); b.blur(); f(); });
      return b;
    };
    button('All stop', 'Space', onStop); button('Navigation', 'M', onNav); view = button('View', 'V', onView); button('Leave the wheel', 'E', onHold);
    const mode = button('Controls: Steer', 'X', onAxes);
    const hint = make('p', 'helm-hint', root);
    hint.id = 'helm-control-help';
    mode.setAttribute('aria-describedby', hint.id);
    parts = { title, speed, throttle, heading, course, warn, hint, mode: mode.lastElementChild, view: view.lastElementChild };
  }
  return {
    show(name) { if (!root) build(); set(parts.title, 'Helm · ' + name); root.hidden = false; },
    hide() { if (root) root.hidden = true; document.body.classList.remove('bridge-glass'); },
    paint(r) {
      if (!r || !parts) return;
      // On the bridge the desk shows speed, course, shields and systems (capital-displays.js): the panels keep the controls and warnings.
      document.body.classList.toggle('bridge-glass', r.view === 'bridge');
      set(parts.speed, (r.astern ? '−' : '') + Math.round(r.speed) + ' m/s');
      set(parts.view, 'View: ' + (VIEW[r.view] || 'bridge'));
      set(parts.throttle, Math.round(r.throttle * 100) + '%');
      set(parts.heading, String(r.heading).padStart(3, '0') + '°' +
        (Math.abs(r.altitude) >= 1 ? ' · ' + Math.round(r.altitude) + ' m' : ''));
      const [label, purpose] = MODES[r.axes] || MODES.steer;
      set(parts.mode, 'Controls: ' + label);
      set(parts.hint, touch() ? 'The stick ' + purpose + '. Drag to look; combat available in every view.'
        : 'WASD ' + purpose + '. Arrows pitch and roll. Shift boosts. Mouse looks; combat available in every view.');
      const turn = r.course && Math.round(Math.abs(r.course.bearing) * 180 / Math.PI);
      set(parts.course, r.course
        ? `Course: ${r.course.name} · ${km(r.course.distance)}${turn > 3 ? ` · ${turn}° ${r.course.bearing > 0 ? 'to starboard' : 'to port'}` : ' · dead ahead'}`
        : 'No course set. Manual helm.');
      set(parts.warn, r.blocked ? 'Keeping clear of ' + r.blocked + '.' : '');
    },
  };
}
