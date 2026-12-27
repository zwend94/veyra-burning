// Reusable explorable boarding site. A dock model supplies floors and interior
// anchors; departing or respawning removes only this encounter's actors.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { addItem, itemFits, addXp, def } from './rpg.js';
import { note } from './journal.js';
import { advanceOperation, operationStage, encounterCleared } from './orbital-ledger.js';

export function createBoardingSite({ zone, id, title, loot, guards, locker, xp }) {
  let handle, place, roster = [];
  const rewardName = def(loot)?.name || loot;
  const stage = () => operationStage(G.flags, zone, id);
  const inside = () => !G.prologueActive && G.zone === zone && G.mode === 'foot' && G.player?.alive && G.api.dockedAt() === id;
  const clear = () => { G.api.removeEnts(roster); roster = []; };
  const here = ([x, z]) => V3(x + place.pos.x, place.y, z + place.pos.z);
  function collect() {
    if (!inside() || stage() !== 2 || G.player.pos.distanceTo(handle.pos) > 3.6) return;
    if (!itemFits(loot)) return ui.toast('Make a slot in your pack for the salvage.', 'info');
    if (!addItem(loot)) return;
    if (!advanceOperation(G.flags, zone, id, 'recover') || !advanceOperation(G.flags, zone, id, 'turnIn')) return;
    addXp(xp, title);
    note(`Recovered ${rewardName} from ${title}.`);
    G.api.save();
    ui.banner('Lockbox recovered', `${rewardName} · +${xp} XP`);
  }
  function load() {
    if (handle) return;
    place = G.places.find(p => p.zone === zone && p.id === id);
    if (!place) return;
    handle = G.api.interact({ zone: '', footOnly: true, pos: here(locker), r: 3, label: 'Check the cargo lockbox', f: collect });
  }
  function update() {
    if (G.prologueActive || !handle) return;
    if (!inside()) { handle.zone = ''; if (roster.length) clear(); return; }
    if (!stage()) advanceOperation(G.flags, zone, id, 'accept');
    if (stage() === 1) {
      if (encounterCleared(roster)) {
        clear();
        if (advanceOperation(G.flags, zone, id, 'secure')) G.api.save();
      } else if (!roster.length || roster.some(t => t.removed)) {
        clear();
        roster = G.api.spawnTroops('thug', 'pirate', guards.map(here), { alert: true });
      }
    }
    handle.zone = stage() === 2 ? zone : '';
  }
  function unload() { clear(); handle?.remove(); handle = null; place = null; }
  function marker() {
    if (!handle || !inside() || stage() >= 4) return null;
    const threat = roster.find(t => t.alive);
    return { pos: stage() === 1 && threat ? threat.pos : handle.pos, zone, kind: 'job', title, label: stage() === 2 ? 'Check the cargo lockbox' : 'Clear the boarded hold' };
  }
  return { load, unload, update, refresh: clear, marker };
}
