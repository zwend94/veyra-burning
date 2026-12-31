// Replayable, optional Wayfarer practice. These receipts never grant items,
// credits, XP or campaign progression. Only a successful ordinary UI action
// witnesses a lesson; reading an entry or pressing Start cannot complete it.
export const TUTORIAL_EXERCISES = Object.freeze([
  { id:'wayfarer-waypoint', action:'waypoint', title:'Chart a destination', guide:'orbit', instruction:'Choose an available nearby Codex entry and select Set waypoint. The archive will close and the real navigation marker will be set. Revisit a terminal to see your result.', continueInArchive:true },
  { id:'wayfarer-equip', action:'equip', title:'Fit your equipment', guide:'gear', instruction:'Close the archive, open Character (I on keyboard, Character on touch), select Equipment, and equip an eligible unequipped piece you already own. If you have none, obtain one normally. Return to a terminal to check your result.' },
  { id:'wayfarer-loadout', action:'loadout', title:'Save an equipment loadout', guide:'gear', instruction:'Open Character, then Equipment and Loadouts. Enter a name and save your current configuration. Use your normal equipment; no practice item is issued. Return to a terminal.' },
  { id:'wayfarer-buy', action:'buy', title:'Complete a merchant purchase', guide:'craft', instruction:'Visit a real merchant, select Buy, inspect the price and purchase a useful item you can afford. Your own credits will be spent and the purchase kept. Odessa’s workshop is one option. Return to a terminal.' },
  { id:'wayfarer-sell', action:'sell', title:'Complete a merchant sale', guide:'gear', instruction:'Visit a real merchant, select Sell, choose an unwanted item you own and confirm the quoted price. The sale is real, so keep essential gear. Return to a terminal.' },
  { id:'wayfarer-craft', action:'craft', title:'Craft at a real workbench', guide:'craft', instruction:'Visit a merchant offering Bench service, such as Odessa. Choose an affordable recipe with materials already in your hold, then make it. This consumes the normal recipe costs and keeps the result. Return to a terminal.' },
].map(Object.freeze));
const definitions = new Map(TUTORIAL_EXERCISES.map(q => [q.id,q]));
export function createTutorialExercises() {
  // Key by the active campaign's actual flags identity; not by slot number or
  // global storage. Switching saves or beginning a new campaign isolates all
  // practice receipts. Weak keys retain neither old campaigns nor 3D assets.
  const sessions = new WeakMap();
  const valid = key => !!key && typeof key === 'object';
  function state(key, create = false) {
    if (!valid(key)) return null;
    let s=sessions.get(key);
    if (!s && create) { s={ active:null, completed:new Set() }; sessions.set(key,s); }
    return s;
  }
  return Object.freeze({
    begin(key,id) {
      if (!valid(key) || !definitions.has(id)) return false;
      const s=state(key,true);
      s.completed.delete(id); s.active=id; return true;
    },
    cancel(key) { const s=state(key); if (s) s.active=null; },
    observe(key,action,receipt) {
      const s=state(key), lesson=definitions.get(s?.active);
      if (!lesson || receipt?.ok !== true || lesson.action !== action) return false;
      s.completed.add(lesson.id); s.active=null; return true;
    },
    progress(key) {
      const s=state(key);
      return { active:s?.active ?? null, completed:[...(s?.completed ?? [])] };
    },
  });
}
export const tutorialExercises = createTutorialExercises();
