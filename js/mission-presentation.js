// Shared mission presentation: one classification, one palette, one set of display preferences.
// Presentation only. Nothing here reads or writes mission progression, saves or rewards.
//
// Classes, in precedence order for a tie: Convergence beats a generic campaign class.
//   main        the Veyra campaign chapters (and the prologue)
//   act         a world's own act campaign (Kharuun, Elyndra, Chandra, Habes ...)
//   convergence the Convergence chapters (docs/CONVERGENCE.md), jobs named cv_*
//   side        every other job, quest, calling, street event or errand
export const MISSION_CLASSES = Object.freeze({
  main: Object.freeze({ id: 'main', label: 'Main campaign', short: 'Campaign', color: '#B78AFF', order: 0 }),
  act: Object.freeze({ id: 'act', label: 'Campaign acts', short: 'Acts', color: '#60A5FA', order: 1 }),
  convergence: Object.freeze({ id: 'convergence', label: 'Convergence', short: 'Convergence', color: '#F472B6', order: 2 }),
  side: Object.freeze({ id: 'side', label: 'Side missions', short: 'Side', color: '#E9C46A', order: 3 }),
});
export const MISSION_ORDER = Object.freeze(Object.values(MISSION_CLASSES).sort((a, b) => a.order - b.order).map(c => c.id));
export const missionClass = id => MISSION_CLASSES[id] || MISSION_CLASSES.side;
export const missionColor = id => missionClass(id).color;
export const missionColorInt = id => parseInt(missionColor(id).slice(1), 16);

// Filters of the map tab and the journal: a filter id and the classes it admits
export const MISSION_FILTERS = Object.freeze([
  Object.freeze({ id: 'all', label: 'All', classes: MISSION_ORDER }),
  Object.freeze({ id: 'campaigns', label: 'Campaigns', classes: Object.freeze(['main']) }),
  Object.freeze({ id: 'acts', label: 'Acts', classes: Object.freeze(['act']) }),
  Object.freeze({ id: 'convergence', label: 'Convergence', classes: Object.freeze(['convergence']) }),
  Object.freeze({ id: 'side', label: 'Side Missions', classes: Object.freeze(['side']) }),
]);
export const filterAdmits = (filterId, cls) => (MISSION_FILTERS.find(f => f.id === filterId) || MISSION_FILTERS[0]).classes.includes(cls);

// Convergence jobs carry the cv_ prefix (convergence.js); that is the one authority.
export const isConvergenceKind = kind => typeof kind === 'string' && kind.startsWith('cv_');

// A running job of this kind. A world campaign step is class "act"; a job inside it is not.
export function classifyJob(kind) { return isConvergenceKind(kind) ? 'convergence' : 'side'; }
// The story slot: the Convergence waiting for the player wins over the campaign.
export function classifyStory({ convergenceWaiting = false } = {}) { return convergenceWaiting ? 'convergence' : 'main'; }

// -------------------------------------------------------------- preferences
// Per-device display choices only; never part of a Format-2 save.
export const PREFS_KEY = 'vb.mission-hud.v1';
const blank = () => ({ hidden: false, collapsed: {} });
function clean(raw) {
  const out = blank();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.hidden = raw.hidden === true;
  if (raw.collapsed && typeof raw.collapsed === 'object') for (const id of MISSION_ORDER) if (typeof raw.collapsed[id] === 'boolean') out.collapsed[id] = raw.collapsed[id];
  return out;
}
export function createMissionPrefs(storage = (() => { try { return globalThis.localStorage; } catch { return null; } })()) {
  let state = blank();
  try { const raw = storage?.getItem(PREFS_KEY); if (raw) state = clean(JSON.parse(raw)); } catch { state = blank(); }
  const listeners = new Set();
  const save = () => { try { storage?.setItem(PREFS_KEY, JSON.stringify(state)); } catch { /* private mode or full disk: keep it for this page */ } listeners.forEach(f => f(state)); };
  return {
    visible: () => !state.hidden,
    setVisible(v) { const hidden = !v; if (state.hidden !== hidden) { state.hidden = hidden; save(); } return !state.hidden; },
    toggleVisible() { return this.setVisible(state.hidden); },
    // null means "no choice yet": desktop opens, touch starts collapsed
    collapsed: id => (typeof state.collapsed[id] === 'boolean' ? state.collapsed[id] : null),
    setCollapsed(id, v) { if (!MISSION_ORDER.includes(id)) return; if (state.collapsed[id] !== !!v) { state.collapsed[id] = !!v; save(); } },
    onChange(f) { listeners.add(f); return () => listeners.delete(f); },
    snapshot: () => ({ hidden: state.hidden, collapsed: { ...state.collapsed } }),
  };
}
// The one shared instance the HUD, the markers and the journal read
export const missionPrefs = createMissionPrefs();
export const missionTrackingVisible = () => missionPrefs.visible();
