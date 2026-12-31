// Save-facing records of Chandra's working towns: shops, the rooms to let, the
// Codex marks and the saved table. Registered at boot; the buildings and people
// arrive with the surface.
import { CODEX } from './journal.js';
import { registerMerchant } from './merchants.js';
import { registerResidence } from './safehouse.js';
import { registerSavedTable } from './saves.js';
import { ZONE, CAPITAL, height } from './chandra-data.js';
import { SHOP, GARRET, MARKS, building, keeperSpot, cleanTowns } from './chandra-towns-data.js';

registerSavedTable('chandraTowns', cleanTowns);

const shop = (key, name, spec, place, stock, buys, services = []) => {
  const [x, z] = keeperSpot(key);
  registerMerchant({ id: SHOP[key], who: SHOP[key], name, spec, place, zone: ZONE, world: ZONE, spot: [x, height(x, z), z], faction: 'traders', mul: 1, purse: 600, stock, buys, services });
};
shop('dispensary', building('dispensary').name, 'medical', CAPITAL, [['medkit', 4], ['coag_spray', 6], ['knit_gel', 3], ['chandra_patch', 4]], ['medical'], []);
shop('bakery', building('bakery').name, 'food', CAPITAL, [['steam_bun', 10], ['chandra_infusion', 6], ['chandra_meal', 4], ['culvert_tea', 6]], ['food', 'drink'], ['food']);
shop('supply', building('supply').name, 'general', CAPITAL, [['weave_fibre', 6], ['circuit', 5], ['repair_kit', 3], ['dock_resin', 4]], ['material', 'utility', 'component'], ['repair']);
shop('press', building('press').name, 'food', 'chandra-orchard', [['sunfruit', 10], ['chandra_ration', 6], ['bitterleaf', 4], ['chandra_brew', 4]], ['food', 'drink'], ['food']);
shop('boathouse', building('boathouse').name, 'food', 'chandra-lakecrest', [['smoked_eel', 6], ['sunfruit', 5], ['night_coffee', 5], ['compass_pie', 3]], ['food', 'drink'], ['food']);

registerResidence({ id: GARRET, zone: ZONE, name: 'Orchard Study Rooms', price: 1600, blurb: 'Two quiet rooms over the academy lane, with a shared locker, a bed and a window on the working orchard.' });

export const markCodex = id => 'chandra-mark-' + id;
for (const m of MARKS) CODEX[markCodex(m.id)] = { id: markCodex(m.id), cat: 'places', title: m.name, text: m.text };
