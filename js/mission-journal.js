// Pause-menu mission journal: Active, Available and Completed, filtered by class. Read-only presentation of
// the model missions.journal() builds from the live quest state; nothing here changes a mission.
import { MISSION_FILTERS, filterAdmits, missionClass, missionPrefs } from './mission-presentation.js';

// o: { model: { active, available, completed }, here: zone id, onMap(id), onBack, readOnlyTracking? }
export function journalScreen(o, kit) {
  const { $, button, sub, remove } = kit, { model, here } = o;
  const s = sub('missions', { label: 'Missions' });
  const box = $('div', 'plate menu journal', s.el); $('h2', '', box, 'Missions');
  const VIEWS = [['active', 'Active'], ['available', 'Available'], ['completed', 'Completed']];
  // nothing active: open on what is on offer
  let view = model.active.length ? 'active' : 'available', filter = 'all';
  const back = () => { remove(s); o.onBack?.(); };
  s.back = back;
  const tabs = $('div', 'filters journal-views', box); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Mission views');
  const vbtn = {}; for (const [id, label] of VIEWS) vbtn[id] = button(tabs, label, 'btn seg', () => { view = id; paint(); });
  const fbox = $('div', 'filters journal-filters', box); fbox.setAttribute('role', 'group'); fbox.setAttribute('aria-label', 'Mission categories');
  const fbtn = {}; for (const f of MISSION_FILTERS) fbtn[f.id] = button(fbox, f.label, 'btn seg', () => { filter = f.id; paint(); });
  const track = o.readOnlyTracking ? null : button(box, '', 'btn small', () => { missionPrefs.toggleVisible(); paint(); });
  const list = $('ul', 'journal-list', box);
  button(box, 'Back', 'btn', back);

  function entry(m, kind) {
    const c = missionClass(m.cls), li = $('li', 'journal-entry', list); li.style.setProperty('--mc', c.color); li.dataset.mission = m.cls; li.dataset.kind = kind;
    const h = $('div', 'ph', li); $('b', '', h, m.title); $('em', '', h, m.turnIn ? `${c.label} · Turn in` : c.label);
    if (kind === 'active') {
      if (m.text) $('p', '', li, 'Objective: ' + m.text);
      if (m.sub) $('small', '', li, m.sub);
      const where = m.place ? m.place : m.zone && m.zone !== here ? `Another world (${m.zone})` : '';
      $('small', '', li, [where && 'Destination: ' + where, m.steps > 1 && `Progress: step ${m.step} of ${m.steps}`, m.turnIn && 'Ready to report'].filter(Boolean).join(' · '));
    } else if (kind === 'available') {
      $('p', '', li, [m.giverName && `Offered by ${m.giverName}`, m.place].filter(Boolean).join(' · '));
      if (m.sub || m.text) $('small', '', li, [m.sub, m.text].filter(Boolean).join(' · '));
      if (m.busy) $('small', '', li, 'Finish or set aside your current job first.');
    }
    if (kind !== 'completed') {
      const a = $('div', 'acts', li), onChart = m.pos && m.zone === here;
      if (onChart && o.onMap) button(a, 'Show on map', 'btn small', () => o.onMap(m.id));
      if (kind === 'active' && !o.readOnlyTracking) { const g = o.isCollapsed ? o.isCollapsed(m.cls) : !!missionPrefs.collapsed(m.cls); button(a, g ? 'Expand in HUD' : 'Collapse in HUD', 'btn small', () => { missionPrefs.setCollapsed(m.cls, !g); paint(); }); }
    }
  }
  function paint() {
    for (const [id, label] of VIEWS) { vbtn[id].textContent = `${label} (${model[id].length})`; vbtn[id].setAttribute('aria-pressed', id === view); }
    for (const f of MISSION_FILTERS) fbtn[f.id].setAttribute('aria-pressed', f.id === filter);
    if (track) { track.textContent = missionPrefs.visible() ? 'Mission tracking: shown on HUD' : 'Mission tracking: hidden on HUD'; track.setAttribute('aria-pressed', String(missionPrefs.visible())); }
    list.textContent = '';
    const rows = model[view].filter(m => filterAdmits(filter, m.cls));
    for (const m of rows) entry(m, view);
    if (!rows.length) $('li', 'journal-empty', list, view === 'active' ? 'No active missions.' : view === 'available' ? 'No missions on offer right now.' : 'Nothing completed yet.');
  }
  paint();
  vbtn[view].focus({ preventScroll: true });
  return s;
}
