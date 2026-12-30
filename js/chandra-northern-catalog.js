// Save-facing records of the northern watershed: its keeper, market, merchant
// and Codex entries. Registered at boot; the activities arrive with the surface.
import {V3} from './core.js';
import {height} from './chandra-data.js';
import {NORTHERN_SITES as S} from './chandra-northern-data.js';
import {REFLECTION_CODEX} from './chandra-reflection.js';
import {registerContact} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {CODEX} from './journal.js';
export const MERCHANT='chandra-watershed-provisions',KEEPER='chandra-north-mira';
const ZONE='chandra';
export const at=k=>V3(S[k][0],height(...S[k]),S[k][1]);
registerContact(KEEPER,'Mira Solen','Chandra');
registerMarket({who:MERCHANT,world:ZONE,zone:ZONE,place:'chandra-watershed-hamlet',name:'Watershed Refuge Supplies',mul:{quiet_salts:.88,weave_fibre:.9}});
registerMerchant({id:MERCHANT,who:MERCHANT,zone:ZONE,world:ZONE,place:'chandra-watershed-hamlet',name:'Watershed Refuge Supplies',spot:at('village').toArray(),spec:'general',goods:true,faction:'traders',purse:650,mul:1,buys:['utility','food','medical','material'],stock:[['quiet_salts',5],['medkit',4],['weave_fibre',4],['sunfruit',6]],services:['food']});
export const observations={
 ridge:[1,'Amethyst Ridge','Slate bands thick enough to mark with a thumb separate younger woodland roots from a weathered mineral face. The public survey records the bands, not an ancient origin.'],
 shelter:[2,'Slate Hollow','The overhanging stone shelters a recent repair and an older, unsigned tablet. Neither is proof of the tablet’s origin. The caretakers mark the safe approach for winter visitors.'],
 village:[4,'Watershed Hamlet','A common table holds the seasonal path and watershed ledger. Some visitors wish to publish the route to the fragile stone; the caretakers ask that the observations be public but the vulnerable site remain unadvertised.']
};
for(const [k,[,title,content]] of Object.entries(observations))CODEX['chandra-north-'+k]={id:'chandra-north-'+k,cat:'places',title,text:content};
CODEX['chandra-north-village'].map=['chandra','chandra-watershed-hamlet'];
CODEX[REFLECTION_CODEX]={id:REFLECTION_CODEX,cat:'places',title:'The Watershed observation circuit',text:'Caretakers practice ground, shade and open sky in a deliberate sequence. Their contemporary public exercise makes no claim about the older stones or the origin of the Hush.'};
