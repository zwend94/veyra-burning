// Sevenbridge's stable save-facing catalogue registers before any scene imports.
// Authored IDs, prices, stocks, contacts, residence and Codex are unchanged.
import { V3 } from './core.js';
import { CODEX } from './journal.js';
import { registerMerchant } from './merchants.js';
import { registerMarket } from './economy.js';
import { registerContact } from './relations.js';
import { registerResidence } from './safehouse.js';
import { ZONE, height } from './chandra-data.js';
import { spotXZ, PLACES } from './chandra-seven-data.js';

const ground = ([x, z]) => V3(x, height(x, z), z), at = k => ground(spotXZ(k));
export const MARKET = 'chandra-lantern-stalls', TEA = 'chandra-mirabel-tea', TILES = 'chandra-osk-tiles', BOATS = 'chandra-quist-boats', FLAT = 'chandra-canal-flat';
export const WHO = { ottoline: 'Ottoline Crake', berit: 'Berit Osk', nela: 'Nela Quist', cosimo: 'Cosimo Hallander', hestia: 'Hestia Moor', anselm: 'Anselm Tidewell', wren: 'Wren Alcott', mirabel: 'Mirabel Shaw', teodor: 'Teodor Finch' };
for (const [id, name] of Object.entries(WHO)) registerContact('chandra-' + id, name, 'Chandra');
registerResidence({ id: FLAT, zone: ZONE, name: 'Last Light Flat', price: 2100, blurb: 'Ground floor on the Kiln Canal, by the last bridge. The ceiling moves all evening with light off the water. The previous owner says you stop noticing. They are lying, and they miss it.' });
registerMarket({ who: MARKET, world: ZONE, zone: ZONE, place: PLACES[1].id, name: 'Lantern Market', mul: { silk: .86, spice: .9, coolant: 1.14 } });
registerMarket({ who: BOATS, world: ZONE, zone: ZONE, place: PLACES[0].id, name: 'Quist Boats', mul: { filters: 1.12, saltroot: .9, lumen: 1.08 } });
const shop = (id, name, spec, place, spot, more) => registerMerchant({ id, who: id, name, spec, place, zone: ZONE, world: ZONE, spot: at(spot).toArray(), faction: 'traders', mul: 1, ...more });
shop(MARKET, 'Lantern Market', 'general', PLACES[1].id, 'jun', { goods: true, mul: .97, purse: 1500, buys: ['material', 'utility', 'food', 'medical'], stock: [['glass_candy', 8], ['sunfruit', 6], ['weave_fibre', 6], ['medkit', 3], ['repair_kit', 4]], services: [] });
shop(TEA, 'The Upstream Tea House', 'food', PLACES[0].id, 'mirabel', { purse: 700, buys: ['food', 'drink'], stock: [['culvert_tea', 9], ['night_coffee', 6], ['compass_pie', 5], ['quiet_salts', 2]], services: ['food'] });
shop(TILES, 'Osk Tileworks', 'general', PLACES[2].id, 'tilework', { mul: .98, purse: 1300, buys: ['material', 'component', 'salvage'], stock: [['circuit', 5], ['dock_resin', 6], ['shield_cell', 3], ['scrap', 10]], services: ['repair', 'craft'] });
shop(BOATS, 'Quist Boats', 'general', PLACES[0].id, 'ferrywoman', { goods: true, mul: 1.02, purse: 1100, buys: ['material', 'utility'], stock: [['dock_resin', 6], ['boost_charge', 4], ['repair_kit', 5]], services: ['repair'] });

const place = (id, title, text) => (CODEX[id] = { id, cat: 'places', title, text });
place('sevenbridge', 'Sevenbridge', 'Four banks, two canals and a cut, joined by seven bridges that were built by seven committees. The city holds that you can cross them all once each, without repeating, if you begin in the right place. It does not say where. It considers this a civic service.');
CODEX.sevenbridge.map = [ZONE, 'chandra-sevenbridge']; // the codex can point its own waypoint here
export const FIND = {
  kilnmark: ['sevenbridge-first-white', 'The First White', 'Look at the oldest tile', 'Set into the kiln wall at knee height, a tile the color of old teeth. "Osk, firing nine hundred. Near enough." Every white in the city has been matched against it since, and every one of them is better.'],
  highwater: ['sevenbridge-high-water', 'The High Water Mark', 'Read the marks on the quay', 'Eleven floods, each cut in the stone with its year and its height. Above them all somebody has scratched a twelfth line, at head height, dated next year. It is dated next year every year. A mason comes to change it.'],
  trapdoor: ['sevenbridge-star-trap', 'The Star Trap', 'Look under the stage trap', 'Below the trapdoor there is a mattress, a lamp and forty years of names in chalk. Actors who were supposed to vanish and had to wait for the interval. "Bring a book," says the oldest.'],
  signal: ['sevenbridge-drowned-crane', 'The Drowned Crane', 'Look into the clay pit', 'The pumps failed on a holiday and nobody came until Monday. The digger is still down there, under very clear water, with its cab light on. It should not be. The ward pays its power bill, on the grounds that someone might need to find the way out.'],
};
for (const [id, title, , text] of Object.values(FIND)) place(id, title, text);
place('sevenbridge-goodnight', 'The Goodnight Tree', 'For six years a retired tram driver climbed the hill at dusk and drew a cloth across the oldest glasswood, three times, for somebody in a high window of the infirmary at Lakecrest. The ward has a word for people who are found out in a kindness. It is "neighbour".');
