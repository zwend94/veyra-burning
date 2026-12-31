// Ashwater as a living settlement: the data only. Rules are in settlement.js,
// the mounted surface in settlement-life.js. Every place here is an existing
// door, stall, cabin or fixture of the town khscene.js already builds.
import { defineSettlement, registerSettlement } from './settlement.js';
import { SITES } from './khland.js';
import { G } from './core.js';
import { TOWNS, tank, tankWord } from './local-work.js';

const S = text => text.split(' ').map(t => { const [id, n] = t.split(':'); return [id, +n || 1]; });
const stock = (spec, mul, purse, buys, list, more) => ({ spec, mul, purse, buys: buys.split(' '), stock: S(list), ...more });

export const ASHWATER = defineSettlement({
  id: 'ashwater', world: 'kharuun', zone: 'kharuun', place: 'ashwater', name: 'Ashwater',
  // the main street, between the two rows of house fronts
  walk: { x: [-42, 60], z: [-11, 14], step: 5.5 }, folk: 6, seed: 931,
  neighbours: ['nim'],
  services: [
    { id: 'ashwater_ladle', kind: 'counter', name: 'The Last Ladle', label: 'Order at the Last Ladle', sign: 'HOT COUNTER',
      wall: [38.5, -22], face: [-1, 0], keeper: ['Brin Okkal', 'canteen cook'],
      merchant: stock('food', 1.05, 350, 'food drink', 'steam_bun:8 culvert_tea:8 noodle_bowl:6 saltroot_stew:5 compass_pie:3', { services: ['food'] }),
      greeting: ['Hot food off the road side. Eat before you drive out.', 'Back again. The pot has not moved.'] },
    { id: 'ashwater_clinic', kind: 'counter', name: 'Ashwater Clinic', label: 'Visit the Ashwater Clinic', sign: 'CLINIC',
      wall: [-18.2, 18.1], face: [0, -1], keeper: ['Sahra Pell', 'settlement medic'],
      merchant: stock('medical', 1.08, 400, 'medical', 'coag_spray:6 medkit:4 knit_gel:2 stim:2'),
      greeting: ['Dust cough, burns, cuts. Tell me which before I guess.', 'You are walking. That is a good sign.'] },
    { id: 'ashwater_goods', kind: 'counter', name: 'Ashwater Dry Goods', label: 'Browse Ashwater Dry Goods', sign: 'DRY GOODS',
      wall: [29, 18.5], face: [0, -1], keeper: ['Tovi Rhun', 'outfitter'],
      merchant: stock('outfitter', 1.05, 500, 'utility material', 'duster work_boots dust_goggles work_coat weave_fibre:8 boost_charge:3'),
      greeting: ['Cloth, straps and boots. The sand takes all three.', 'The goggles holding up? Most bring them back scratched.'] },
    { id: 'ashwater_stall', kind: 'counter', name: 'West Street Stall', label: 'Browse the West Street Stall', sign: 'WATER & PRODUCE',
      at: [-12, 11.8], signAt: [-12, 3.05, 12.1], face: [0, -1],
      merchant: stock('food', 1, 250, 'food drink', 'culvert_tea:12 bitterleaf:6 sunfruit:4 steam_bun:6'),
      greeting: ['Terrace fruit when the trucks get through. Tea when they do not.', 'Same stall, same shade. What will it be?'] },
    { id: 'ashwater_rest', kind: 'rest', name: 'Gate Rest House', label: 'Ask for a cot at the Gate Rest House', sign: 'REST HOUSE',
      wall: [45, 14.6], face: [0, -1], signAt: [45, 3.22, 10.95], // on the front edge of the awning there
      sub: 'Cots by the gate', text: 'A cot, a basin and quiet until you are on your feet.',
      keeper: ['Marta Dray', 'rest house keeper'], cost: 30 },
    { id: 'ashwater_crew', kind: 'board', name: 'Water Crew Office', label: 'Read the water crew board', sign: 'WATER CREWS',
      wall: [-27, -34], face: [1, 0], keeper: ['Iri Vantor', 'crew chief'],
      sub: 'Daily upkeep', more: () => `Road tanks: ${Object.keys(TOWNS).map(k => `${TOWNS[k][0]} ${tankWord(tank(k))}`).join(', ')}. The water round starts at the pump.` },
  ],
  // Juno Karsh already stands in her yard; her shelf opens from her dialogue.
  parts: { id: 'ashwater_parts', name: 'Karsh Yard Parts', label: 'Browse the parts shelf', at: [19, -26],
    merchant: stock('mechanic', 1.05, 600, 'material component module ship', 'repair_kit:4 cool_gel:4 boost_charge:3 dock_resin:6 circuit:5 scrap:12', { services: ['repair'] }),
    greeting: ['Parts on the bench, yard work on your ship. Pay for what you take.', 'Still in one piece. So is the bench.'] },
  rounds: {
    stops: {
      ladle: [[35.8, -20], 'the Last Ladle'], clinic: [[-18.2, 12], 'the clinic'], goods: [[29, 12], 'the dry goods hatch'],
      stall: [[-12, 8], 'the west stall'], well: [[SITES.well.x, SITES.well.z], 'the cistern'], lodge: [[45, 7], 'the rest house'], crew: [[-22, -9], 'the crew office'],
    },
    profiles: {
      water: { test: /well|water|pump|fitter|technician/, work: ['well', 'crew'], rest: ['ladle', 'stall'], say: 'I read the tanks before the heat does it for me. A dry gauge is easier to fix at dawn.' },
      freight: { test: /freight|clerk|driver|courier/, work: ['goods', 'crew'], rest: ['ladle', 'lodge'], say: 'Loads come in by the gate and get counted twice. Once by me, once by whoever paid.' },
      errands: { test: /./, work: ['stall', 'goods'], rest: ['clinic', 'ladle'], say: 'Stall, hatch, clinic, pot. A small town is a short round walked often.' },
    },
  },
  upkeep: {
    contact: 'hadda', perDay: 3, pay: { right: 40, wrong: 10, bonus: 40 }, title: 'Crew round',
    log: 'Kept Ashwater\'s pumps and tanks in order.', praise: 'A clean round; the crews noticed.',
    points: [
      { name: 'West windpump', at: [-46, -14.4] }, { name: 'Condenser', at: [-44, -29] },
      { name: 'North tank', at: [-37, -9.8] }, { name: 'Yard pump', at: [36, -25.6] }, { name: 'East tank', at: [58, 27.4] },
    ],
    // what the fitting shows, what answers it, and why
    faults: [
      ['Sand packed into the intake screen', 'clear', 'A choked screen starves the line. Clear it and the flow comes back.'],
      ['A dark stain spreading under one joint', 'seal', 'It was weeping at the joint. A new seal stops the loss.'],
      ['A dry squeal on every turn of the shaft', 'grease', 'The bearing was running dry. Grease, not force.'],
      ['The gauge needle stuck while the pipe runs warm', 'tap', 'The needle had seized. Free the gauge before trusting it.'],
      ['Steady note, clean screen, no drip', 'leave', 'It was sound. Leave a working fitting alone.'],
    ],
    fixes: { clear: 'Clear the screen', seal: 'Replace the seal', grease: 'Grease the bearing', tap: 'Free the gauge', leave: 'Log it and leave it' },
  },
  errand: {
    title: 'Salvage run', from: [436, -226], to: [19, -26], credits: 170, items: [['scrap', 4]],
    open: () => (G.flags.kharuun?.step || 0) >= 3,
    ask: 'Any salvage work today?', accepted: 'Juno: another coupling off the Broken Back, today if you can.',
    fromLabel: 'Strip a flow coupling from the Broken Back', fetch: 'Strip a coupling at the Broken Back',
    collected: 'Coupling unbolted. Take it back to Juno Karsh in the yard.', carry: 'Take the coupling to Juno Karsh',
    handOver: 'Hand over the coupling', paid: credits => `Juno pays ${credits} cr and some scrap.`, log: 'Brought Juno Karsh a flow coupling from the Broken Back.',
  },
});
registerSettlement(ASHWATER);
