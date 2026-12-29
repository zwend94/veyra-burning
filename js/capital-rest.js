// Rest in the bunk aboard an owned corvette: the same recovery as a safehouse bed (health, focus, pulse charges, then a save),
// free and only where the ship is berthed. Loaded on demand by capital-facility.js so Node tests need no renderer modules.
import { G } from './core.js';
import { P } from './player.js';
import { ui } from './ui.js';

export function restAboard() {
  if (G.mode !== 'foot' || !G.player?.alive || G.crossing || G.prologueActive) return false;
  if (G.heat >= 1) { ui.toast('You cannot settle while a patrol is looking for you.', 'bad'); return false; }
  ui.fade(true, .6).then(faded => {
    if (!faded) return;
    P.hp = P.maxHp; P.focus = P.focusMax; P.charges = P.chargeMax ?? 3;
    G.api.save();
    ui.fade(false, 1.2);
    ui.toast('You sleep to the hum of the ship. Rested, and the game is saved.', 'good');
  });
  return true;
}
