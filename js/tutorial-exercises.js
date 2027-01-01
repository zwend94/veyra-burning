// Replayable, optional Wayfarer practice. These receipts never grant items,
// credits, XP or campaign progression. Only a successful ordinary UI action
// witnesses a lesson; reading an entry or pressing Start cannot complete it.
export const TUTORIAL_EXERCISES = Object.freeze([
  { id:'wayfarer-waypoint', action:'waypoint', title:'Chart a destination', guide:'codex', instruction:'Choose an available nearby Codex entry and select Set waypoint. The archive will close and the real navigation marker will be set. Revisit a terminal to see your result.', continueInArchive:true },
  { id:'wayfarer-equip', action:'equip', title:'Fit your equipment', guide:'gear', instruction:'Close the archive, open Character (I on keyboard, Character on touch), select Equipment, and equip an eligible unequipped piece you already own. If you have none, obtain one normally. Return to a terminal to check your result.' },
  { id:'wayfarer-loadout', action:'loadout', title:'Save an equipment loadout', guide:'gear', instruction:'Open Character, then Equipment and Loadouts. Enter a name and save your current configuration. Use your normal equipment; no practice item is issued. Return to a terminal.' },
  { id:'wayfarer-buy', action:'buy', title:'Complete a merchant purchase', guide:'trade', instruction:'Visit a real merchant, select Buy, inspect the price and purchase a useful item you can afford. Your own credits will be spent and the purchase kept. Odessa’s workshop is one option. Return to a terminal.' },
  { id:'wayfarer-sell', action:'sell', title:'Complete a merchant sale', guide:'trade', instruction:'Visit a real merchant, select Sell, choose an unwanted item you own and confirm the quoted price. The sale is real, so keep essential gear. Return to a terminal.' },
  { id:'wayfarer-craft', action:'craft', title:'Craft at a real workbench', guide:'craft', instruction:'Visit a merchant offering Bench service, such as Odessa. Choose an affordable recipe with materials already in your hold, then make it. This consumes the normal recipe costs and keeps the result. Return to a terminal.' },
  { id:'wayfarer-skill', action:'skill', title:'Invest a skill point', guide:'progression', instruction:'Open Character and Skills. Select an eligible skill that suits your build, then Learn. This spends one real earned skill point; if none are available, gain a level normally first. Return to a terminal.' },
  { id:'wayfarer-apply-loadout', action:'apply-loadout', title:'Restore an equipment loadout', guide:'gear', instruction:'In Character, open Equipment and Loadouts. Use a configuration you saved earlier; change an equipped slot, then Apply that saved configuration to restore the prior equipment. Simply pressing Apply on an unchanged configuration is not enough. Return to a terminal.' },
  { id:'wayfarer-appearance', action:'appearance', title:'Change your Stillblade appearance', guide:'stillblade', instruction:'After earning the Stillblade and obtaining another hue, open Character and Equipment to find the Stillblade workshop. Select an owned hue different from the currently equipped color. This is cosmetic and grants no new color. Return to a terminal.' },
  { id:'wayfarer-upgrade', action:'upgrade', title:'Improve owned equipment', guide:'gear', instruction:'Choose a real merchant offering Equipment workshop, such as Odessa. Select a non-unique owned piece, review the credit and scrap quote, and Improve it. This is a real upgrade with normal costs. Return to a terminal.' },
  { id:'wayfarer-quick-slot', action:'quick-slot', title:'Assign an item to quick use', guide:'inventory-controls', instruction:'Open Character and Inventory, then Consumables. Choose an owned usable item and select an unassigned Quick slot 1, 2 or 3 (or replace another assignment). Clearing a slot does not complete the exercise. Return to a terminal.' },
  { id:'wayfarer-quick-use', action:'quick-use', title:'Use a quick item during play', guide:'inventory-controls', instruction:'Assign a useful remedy or gadget to a quick slot. Back in ordinary play, when the item can actually help, use B, 5 or 6 on keyboard or the matching visible touch quick-use button. A full-health medkit or other refused use does not count. A successful use consumes your own item. Return to a terminal.' },
  { id:'wayfarer-consumable', action:'consumable', title:'Use a consumable from the pack', guide:'inventory-controls', instruction:'Open Character and Inventory, then Consumables. Find an item you own whose effect is useful right now, and choose Use. The real effect takes place and consumes the item; refused or unavailable use does not count. Return to a terminal.' },
  { id:'wayfarer-stow', action:'stow', title:'Store an item safely aboard your ship', guide:'owned-homes', instruction:'Stand near your owned small craft, or aboard a capital ship with a private locker. Open Character, Inventory and the applicable locker tab. Choose a non-quest item that is not equipped and Stow it; the item moves into real persistent storage. Return to a terminal.' },
  { id:'wayfarer-retrieve', action:'retrieve', title:'Retrieve a stored item', guide:'owned-homes', instruction:'Return to a reachable ship locker where you have stored something. Open Character and Inventory, choose the locker tab, and Take an item if there is space in your pack. The genuine transfer must succeed. Return to a terminal.' },
  { id:'wayfarer-buyback', action:'buyback', title:'Buy back a sold item', guide:'trade', instruction:'At a real merchant, first sell an unwanted eligible item if their Buy back tab is empty. Open Buy back, inspect the listed item and its price, then reclaim the one you sold. The genuine transaction spends your credits and returns the item to your possession. Return to a terminal.' },
  { id:'wayfarer-dismantle', action:'dismantle', title:'Recover scrap from spare equipment', guide:'gear', instruction:'Visit a merchant offering Equipment workshop, such as Odessa. Select a non-unique, eligible unequipped spare piece that you do not need. Review its dismantle quote, then confirm Dismantle. This permanently consumes the piece and yields the actual listed scrap. Return to a terminal.' },
  { id:'wayfarer-repair', action:'repair', title:'Repair or rearm your own craft', guide:'repair', instruction:'When your owned small spacecraft is damaged or needs ammunition, visit a mechanic offering a paid repair service. Open Services, inspect the quoted price and choose Repair and rearm. Your credits pay for the actual hull or ammunition improvement; a sound craft does not complete this lesson. Return to a terminal.' },
  { id:'wayfarer-gift', action:'gift', title:'Strengthen a contact relationship', guide:'standing', instruction:'Meet an eligible contact through normal play, then open Character, Factions and Gifts and favors. Select the person and choose an owned item they would like and have not received before. Giving consumes the actual item (and any listed courier fee); only a genuine relationship improvement counts. Return to a terminal.' },
  { id:'wayfarer-deck-marker', action:'deck-marker', title:'Chart a route aboard your ship', guide:'capital-helm', instruction:'Aboard your own deployed capital ship, open Deck (0 on keyboard or the Deck button). Choose a station other than the one already marked, such as the helm or your hangar. Confirm the real marked destination and close the plan. Use the marker to find your way. Return to a terminal.' },
  { id:'wayfarer-capital-helm', action:'capital-helm', title:'Take command from the captain’s chair', guide:'capital-helm', instruction:'Board your deployed owned capital ship and find its captain’s chair on the bridge. Approach the Take the helm prompt and use it to occupy the working helm. Merely opening the navigation menu or reading the guide does not count. Return to a terminal.' },
  { id:'wayfarer-capital-release', action:'capital-release', title:'Relinquish command safely on the deck', guide:'capital-helm', instruction:'Take the helm aboard your own capital ship. Use Leave the wheel, the ordinary helm exit control, or the normal pre-passage handoff. Your ship remains under its existing orders; you must return safely to the walkable bridge beside the chair. Return to a terminal.' },
  { id:'wayfarer-capital-passage', action:'capital-passage', title:'Complete an interplanetary capital passage', guide:'capital-helm', instruction:'Park your selected owned shuttle aboard your flagship, ensure you have enough fleet stores and no urgent combat, then use the actual bridge navigation to jump to another planet’s orbit. A successful arrival aboard the same ship with your shuttle carried along completes the lesson. The passage spends the normal stores. Return to a terminal.' },
  { id:'wayfarer-orbital-docking', action:'orbital-dock', title:'Dock at an inhabited orbital station', guide:'orbit-docking', instruction:'Fly your craft to an eligible public orbital station, such as Cinder Dock. Approach until the ordinary Dock prompt appears, use it, and wait for the docking computer to park your craft and return you to the station deck. Opening the chart, a refused approach or beginning the docking animation alone does not count.' },
  { id:'wayfarer-surface-landing', action:'surface-land', title:'Make a real surface landing', guide:'flight', instruction:'Fly a spacecraft over solid land on one of the planets, slow near safe level ground and use Land when the prompt appears. Wait for the precise touchdown and disembarkation. A refused landing or opening the map does not count.' },
  { id:'wayfarer-ground-drive', action:'ground-drive', distance:8, title:'Drive on the surface', guide:'surface-vehicles', instruction:'Board an eligible existing surface vehicle through its normal approach or hire service. Drive across at least eight metres of clear ground using real movement controls. Idling, opening a garage or merely boarding does not count.' },
  { id:'wayfarer-ground-exit', action:'ground-exit', title:'Park and dismount a surface vehicle', guide:'surface-vehicles', instruction:'Use a ground vehicle and bring it to a clear stop. Choose Get out through the ordinary interaction. A blocked exit does not count: your vehicle must be parked, and you must stand on nearby walkable ground.' },
  { id:'wayfarer-fleet-formation', action:'fleet-formation', title:'Change an escort formation', guide:'capital-escorts', instruction:'With a deployed owned flagship and at least one sailing escort, open Fleet command and Formation. Choose a formation different from the current one, such as Forward screen. The existing fleet configuration must actually change.' },
  { id:'wayfarer-escort-order', action:'escort-order', title:'Give an escort a protective order', guide:'capital-escorts', instruction:'With an escort assigned to a deployed owned flagship, open Fleet command, Escort orders, and select the vessel or All escorts. Choose a different protective order, such as Defend the flagship. Repeating the unchanged order does not count.' },
  { id:'wayfarer-fighter-launch', action:'fighter-launch', title:'Launch one commissioned craft', guide:'capital-wings', instruction:'With an eligible berthed fighter on your deployed flagship, open Fleet command, Fighter orders and the correct flight deck. Choose the individual craft and Launch. The craft must actually leave its berth within normal capacity.' },
  { id:'wayfarer-fighter-recall', action:'fighter-recall', title:'Order one flying craft to return', guide:'capital-wings', instruction:'Open the same Fighter orders flight deck while a commissioned craft is actually flying. Select that craft and choose Recall. The existing flight controller must accept a new return order; a repeated recall already in progress does not count. Keep the area clear until recovery.' },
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
    if (!s && create) { s={ active:null, completed:new Set(), travelled:0 }; sessions.set(key,s); }
    return s;
  }
  return Object.freeze({
    begin(key,id) {
      if (!valid(key) || !definitions.has(id)) return false;
      const s=state(key,true);
      s.completed.delete(id); s.active=id; s.travelled=0; return true;
    },
    cancel(key) { const s=state(key); if (s) {s.active=null;s.travelled=0;} },
    observe(key,action,receipt) {
      const s=state(key), lesson=definitions.get(s?.active);
      if (!lesson || lesson.distance || receipt?.ok !== true || lesson.action !== action) return false;
      s.completed.add(lesson.id); s.active=null; return true;
    },
    observeDistance(key,action,metres) {
      const s=state(key), lesson=definitions.get(s?.active);
      if (!lesson?.distance || lesson.action!==action || !Number.isFinite(metres) || metres<=0) return false;
      s.travelled=Math.min(lesson.distance,s.travelled+metres);
      if(s.travelled<lesson.distance)return false;
      s.completed.add(lesson.id);s.active=null;s.travelled=0;return true;
    },
    progress(key) {
      const s=state(key);
      return { active:s?.active ?? null, completed:[...(s?.completed ?? [])] };
    },
  });
}
export const tutorialExercises = createTutorialExercises();

// Ordinary successful capital UI actions only. Never witness a historical
// memory action, title screen or an unavailable capital control.
export function observeCapitalPractice(state,action,ok) {
  return state?.prologueActive!==true && ok===true &&
    tutorialExercises.observe(state?.flags,action,{ok:true});
}

// Travel exercises are ordinary native control results, never prologue-stage
// completions. A driving witness measures horizontal displacement inside
// the actual controller update, not elapsed time, keys, or teleportation.
export function observeTravelPractice(state,action,ok,metres=0) {
  if(state?.prologueActive===true||ok!==true)return false;
  return action==='ground-drive'?tutorialExercises.observeDistance(state?.flags,action,metres):tutorialExercises.observe(state?.flags,action,{ok:true});
}
