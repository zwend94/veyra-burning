// Unified mission tracker: four category groups in the HUD's upper-left corner.
// The two existing cards (the mission card and the side card, built by ui.js) are
// moved into the group of their class; their text and shortcuts are unchanged.
// A group's header is its collapse control. Presentation only.
import { MISSION_ORDER, missionClass, missionPrefs } from './mission-presentation.js';

// cards: { obj: {panel, restore, tracker}, job: {...} }
export function createMissionHud(root, { $, button, show, coarse }, cards, prefs = missionPrefs) {
  const wrap = $('div', 'mt', root);
  wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'Mission tracking');
  root.insertBefore(wrap, root.firstChild);
  const groups = {};
  for (const id of MISSION_ORDER) {
    const c = missionClass(id), sec = $('section', 'mt-g', wrap); sec.dataset.mission = id; sec.style?.setProperty?.('--mc', c.color);
    const head = button(sec, '', 'mt-head', () => setCollapsed(id, !isCollapsed(id)));
    $('i', 'mt-dot', head); const name = $('span', 'mt-name', head); $('span', 'mt-full', name, c.label); $('span', 'mt-compact', name, c.compact || c.short); head.title = c.label; const n = $('b', 'mt-n', head, '0'); $('i', 'mt-chev', head);
    const body = $('div', 'mt-body', sec); body.id = 'mt-body-' + id; head.setAttribute('aria-controls', body.id);
    head.setAttribute('aria-expanded', 'false');
    // Pointer and key input on the tracker must never reach the engine's window handlers.
    for (const el of [sec]) for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup']) el.addEventListener(type, e => e.stopPropagation());
    groups[id] = { id, sec, head, body, n, count: 0, cards: new Set() };
    show(sec, false);
  }
  const placed = { obj: null, job: null };
  // A card's own Hide is the group's collapse, so the header offers the way back
  for (const key of ['obj', 'job']) cards[key].tracker.close?.addEventListener('click', () => { if (placed[key]) setCollapsed(placed[key], true); }, true);
  // desktop opens by default; a touch screen starts at the compact headings
  const isCollapsed = id => prefs.collapsed(id) ?? coarse.matches;
  function paintGroup(g) {
    const collapsed = isCollapsed(g.id), open = !collapsed && g.count > 0;
    g.sec.classList.toggle('collapsed', collapsed);
    g.head.setAttribute('aria-label', `${missionClass(g.id).label}: ${g.count} active objective${g.count === 1 ? '' : 's'}. ${collapsed ? 'Expand' : 'Collapse'}`);
    // an explicit player choice is final; otherwise the card keeps its default, and an authored lesson may open it
    for (const key of g.cards) { const t = cards[key].tracker; if (prefs.collapsed(g.id) === null) t.base(!collapsed); else t.choose(open); }
    shownState(g);
  }
  // what the card actually shows: an authored lesson or the card's own timer can change it without a class change
  function shownState(g) { const v = String([...g.cards].some(k => !cards[k].panel.hidden)); if (g.shown !== v) { g.shown = v; g.head.setAttribute('aria-expanded', v); } }
  function setCollapsed(id, v) { prefs.setCollapsed(id, v); paintGroup(groups[id]); }
  // classes: { obj: 'main' | null, job: 'side' | null }; cheap when nothing changed
  function sync(classes) {
    let dirty = false;
    for (const key of ['obj', 'job']) {
      const cls = classes[key] && groups[classes[key]] ? classes[key] : null;
      if (placed[key] === cls) continue;
      if (placed[key]) { const g = groups[placed[key]]; g.cards.delete(key); g.count = g.cards.size; }
      placed[key] = cls; dirty = true;
      if (cls) { const g = groups[cls], c = cards[key]; g.body.append(c.restore, c.panel); g.cards.add(key); g.count = g.cards.size; }
    }
    if (!dirty) { for (const g of Object.values(groups)) if (g.count) shownState(g); return; }
    for (const g of Object.values(groups)) { txt(g.n, String(g.count)); show(g.sec, g.count > 0); paintGroup(g); }
  }
  const txt = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  const apply = () => { wrap.hidden = !prefs.visible(); wrap.classList.toggle('off', !prefs.visible()); };
  // any change of preference (header, journal, global toggle) repaints every group
  prefs.onChange(() => { apply(); for (const g of Object.values(groups)) paintGroup(g); }); apply();
  return {
    sync,
    // The card shortcuts (Y, L) toggle the group their card sits in
    toggleCard(key) { const cls = placed[key]; if (!cls) return false; setCollapsed(cls, !isCollapsed(cls)); return true; },
    toggleAll() { return prefs.toggleVisible(); },
    // effective collapse state, for the journal's button label (null choice = the device default)
    isCollapsed,
    classOf: key => placed[key],
    wrap, groups,
  };
}
