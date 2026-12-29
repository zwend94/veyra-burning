// Save-facing Habes entries for commerce, housing, relationships and journal.
import { V3 } from './core.js';
import { CODEX } from './journal.js';
import { registerMerchant } from './merchants.js';
import { registerMarket } from './economy.js';
import { registerContact } from './relations.js';
import { registerResidence } from './safehouse.js';
import { HABES_LANDMARKS } from './habes-landmarks.js';
import { HZONE, POINTS, height } from './habes-data.js';
import { isleHeight, spotXZ } from './corrowmere-data.js';

export const point=k=>{const [x,z]=POINTS[k];return V3(x,height(x,z),z);};
export const SHOP='habes-glassmere-stores';
for(const [id,name] of [['habes-dara','Dara Vos'],['habes-sena','Archivist Sena Rell'],['habes-mirren','Regent Mirren Ashvale'],['habes-vey','Envoy Vey Arlan'],['habes-neris','Envoy Neris Venn']])registerContact(id,name,'Habes');
export const RESIDENCE='habes-glassmere-residence';
registerResidence({id:RESIDENCE,zone:HZONE,name:'Glassmere Garden Residence',price:1400,blurb:'A private furnished room overlooking the public gardens. It shares the offworld inventory stash.'});
registerResidence({id:'habes-silverfall-suite',zone:HZONE,name:'Silverfall Overlook Suite',price:2600,blurb:'An independent hill retreat beside the waterfall. Its sealed lockers use the shared stash.'});
registerResidence({id:'habes-tessivar-berth',zone:HZONE,name:'Tessivar Coastal Residence',price:2100,blurb:'A quiet room near the passenger quay, independent of house membership.'});
export const QUAY='habes-quay-stores';
registerMarket({who:SHOP,world:HZONE,zone:HZONE,place:'glassmere',name:'Glassmere Atelier',mul:{silk:1.27,spice:1.16,lumen:1.22}});
registerMarket({who:QUAY,world:HZONE,zone:HZONE,place:'tessivar-quay',name:'Tessivar Passenger Stores',mul:{coolant:.82,filters:.95,medgel:1.12}});
registerMarket({who:'habes-aulren-garden',world:HZONE,zone:HZONE,place:'aulren-terrace',name:'Aulren Public Garden Supply',mul:{saltroot:.8,silk:.9,medgel:1.02}});
registerMerchant({id:SHOP,who:SHOP,name:'Glassmere Atelier',spec:'boutique',goods:true,place:'glassmere',zone:HZONE,world:HZONE,spot:point('market').toArray(),faction:'traders',mul:1.08,purse:1600,buys:['apparel','food','drink','medical','component','material','collectible'],stock:[['glass_candy',5],['sunfruit',5],['bitterleaf',6],['weave_fibre',8],['coag_spray',3]]});
registerMerchant({id:QUAY,who:QUAY,name:'Tessivar Passenger Stores',spec:'general',goods:true,place:'tessivar-quay',zone:HZONE,world:HZONE,spot:point('tessivar').clone().add(V3(0,0,8)).toArray(),faction:'traders',mul:1.02,purse:1400,buys:['material','utility','food','drink','component'],stock:[['repair_kit',4],['night_coffee',4],['compass_pie',4],['circuit',4],['dock_resin',6]],services:['repair','craft']});
registerMerchant({id:'habes-aulren-garden',who:'habes-aulren-garden',name:'Aulren Public Garden Supply',spec:'general',goods:true,place:'aulren-terrace',zone:HZONE,world:HZONE,spot:point('aulrenMarket').toArray(),faction:'traders',mul:1,purse:1000,buys:['food','medical','material'],stock:[['botanicals',8],['bitterleaf',6],['sunfruit',6],['weave_fibre',5]],services:[]});
registerMerchant({id:'habes-quiet-isle-salon',who:'habes-quiet-isle-salon',name:'Quiet Isle Resort Stores',spec:'food',place:'quiet-isle',zone:HZONE,world:HZONE,spot:point('resortShop').toArray(),faction:'traders',mul:1.05,purse:900,buys:['food','drink','medical','apparel'],stock:[['sunfruit',6],['compass_pie',5],['bitterleaf',5],['culvert_tea',4]],services:['food']});
Object.assign(CODEX,{
 habes:{id:'habes',cat:'places',title:'Habes',text:'A wealthy charter monarchy. The large houses maintain roads, reservoirs and passenger fleets. Any resident can petition the Crown; the question is whether it has to answer.'},
 glassmere:{id:'glassmere',cat:'places',title:'Glassmere',text:'The Kept Crown stands at the end of a garden avenue. Its public office keeps a second copy of every court register.'},
 'habes-charter':{id:'habes-charter',cat:'factions',title:'Charter Office',text:'A registrar, an auditor and a second key. None is permitted to inherit the office.'},
 'marrowlight-exchange':{id:'marrowlight-exchange',cat:'places',title:'Marrowlight Exchange',text:'A public passenger terminal housed in a ceremonial orbital palace. Independent travellers use the same dock as house envoys.'}
});
for(const d of HABES_LANDMARKS)CODEX[d.id]={id:d.id,cat:'places',title:d.title,text:d.text};

const islePoint = key => {
  const [x, z] = spotXZ(key);
  return V3(x, isleHeight(x, z) ?? 0, z);
};
for (const [id, name] of [['habes-ansa', 'Ansa Corrow'], ['habes-perrin', 'Perrin Lathe'], ['habes-imre', 'Doctor Imre Sallow'], ['habes-cathal', 'Cathal Ashvale'], ['habes-juno', 'Juno Tarrant'], ['habes-vesna', 'Vesna Holt'], ['habes-tully', 'Tully Marr'], ['habes-ines', 'Ines Roake']]) registerContact(id, name, 'Habes');
export const LOFT = 'habes-lanthorn-loft', CHANDLERY = 'habes-lanthorn-chandlery', KETTLE = 'habes-roll-and-kettle', CELLAR = 'habes-sallow-cellar';
registerResidence({ id: LOFT, zone: HZONE, name: 'Pilots\u2019 Loft', price: 1750, blurb: 'Two rooms on Lanthorn\u2019s second street, over the harbour. The last tenant left the kettle and a very detailed chart of the ceiling cracks.' });
registerMarket({ who: CHANDLERY, world: HZONE, zone: HZONE, place: 'lanthorn', name: 'Corrow Chandlery', mul: { lumen: .84, coolant: .95, filters: 1.1, silk: 1.12 } });
registerMarket({ who: CELLAR, world: HZONE, zone: HZONE, place: 'emberwell', name: 'Sallow Cellar', mul: { spice: 1.18, saltroot: 1.2, medgel: .92 } });
const shop = (id, name, spec, place, spot, more) => registerMerchant({ id, who: id, name, spec, place, zone: HZONE, world: HZONE, spot: islePoint(spot).toArray(), faction: 'traders', ...more });
shop(CHANDLERY, 'Corrow Chandlery', 'general', 'lanthorn', 'chandlery', { goods: true, mul: .98, purse: 1500, buys: ['material', 'utility', 'component'], stock: [['repair_kit', 5], ['dock_resin', 8], ['circuit', 4], ['weave_fibre', 6], ['boost_charge', 2]], services: ['repair', 'craft'] });
shop(KETTLE, 'The Roll and Kettle', 'food', 'lanthorn', 'inn', { mul: 1, purse: 700, buys: ['food', 'drink'], stock: [['compass_pie', 8], ['night_coffee', 6], ['culvert_tea', 6], ['sunfruit', 4]], services: ['food'] });
shop(CELLAR, 'Sallow Cellar', 'general', 'emberwell', 'cellar', { goods: true, mul: 1.04, purse: 1100, buys: ['food', 'drink', 'medical', 'material'], stock: [['bitterleaf', 8], ['botanicals', 6], ['sunfruit', 8], ['quiet_salts', 3]], services: [] });

const place = (id, title, text) => (CODEX[id] = { id, cat: 'places', title, text });
place('corrowmere', 'Corrowmere', 'The pilots\u2019 isle, joined to Habes proper by the Long Mole. For nine generations its families read the Lantern Drift from memory, and were paid for it. Then the charter opened the register, and they were thanked.');
export const FIND = {
  maze: ['ashvale-maze-heart', 'The Lost Child\u2019s Sundial', 'Read the sundial', 'The dial at the heart of the Ashvale maze has no hour marks. It says: "Mirren, aged seven, asked not to be found until supper." Someone has kept the brass polished.'],
  struckline: ['struck-names', 'The Struck Line', 'Read the cut stone', 'Nine lines of names, each cut away with one straight stroke. The mason who did it signed the back, and under the signature carved all nine lines again, very small.'],
  wreck: ['last-crossing', 'The Last Crossing', 'Search the wreck', 'Not a storm wreck. The keel is worn flat from being hauled up the same beach for sixty years. The family rowed her out once more after the register closed, then left her where the tide would notice.'],
  grotto: ['answering-water', 'The Answering Water', 'Listen at the grotto', 'Say a word here and it comes back a half-tone lower. Pilots\u2019 children were brought to learn the lamp calls, on the theory that a rock would correct them more patiently than a parent.'],
  etched: ['wardens-tally', 'The Warden\u2019s Tally', 'Read the scratches on the wall', 'Eleven wardens have kept a tally on this wall of nights the Struck Quay lamp did not burn. The marks run to ten thousand and stop. Below, in Juno\u2019s hand: "Started again at one. Felt better."'],
};
for (const [id, title, , text] of Object.values(FIND)) place(id, title, text);
place('dark-lamp', 'The Dark Lamp', 'The Struck Quay lamp was unlit for thirty years while its levy was collected in full. The money kept eight beds open in Lanthorn. Both facts are now on the same page of the register.');
