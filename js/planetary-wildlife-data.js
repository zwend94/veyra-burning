// Original fauna field register. Coordinates are in the existing native surface
// metre grids, not a separate scene. Every species has its own anatomy and habitat.
export const SPECIES = Object.freeze([
 {id:'saltback',name:'Saltback strider',zone:'kharuun',habitat:'Ashwater dry scrub',center:[-145,-90],radius:22,count:2,locomotion:'walk',temper:'territorial',pace:.75,observe:20,scale:1.15,body:[1.85,2.2],rarity:'Uncommon',xp:14,
  description:'Six broad, padded limbs distribute its weight over crusted salt. Overlapping shoulder plates shield a narrow breathing hood; it pushes that hood into the shade at noon. Small groups browse scrub and retreat before the wind changes.'},
 {id:'sedgecrest',name:'Sedgecrest runner',zone:'kharuun',habitat:'Aureate–Highwater spring country',center:[1790,550],radius:24,count:3,locomotion:'walk',temper:'shy',pace:1.25,observe:18,scale:.88,body:[1.75,2.18],rarity:'Common',xp:10,
  description:'A spring-fed grassland browser with enormous rear tendons and a short hooked bill. Its double throat sail dissipates heat while moving. The crest stiffens when a herd is disturbed; local growers leave open lanes between the gardens.'},
 {id:'veilgrazer',name:'Veil grazer',zone:'habes',habitat:'Silverfall foothills',center:[263,-346],radius:23,count:2,locomotion:'walk',temper:'calm',pace:.62,observe:21,scale:1.12,body:[1.53,2.90],rarity:'Uncommon',xp:14,
  description:'A tall, slow browser with a delicate suspended membrane beneath its neck and polished hooves. Its crown leaves are sensory structures, not antlers. Gardens that border the hills keep their rare flowers behind woven screens.'},
 {id:'ribbonkite',name:'Copper-ribbon kite',zone:'habes',habitat:'Southern passenger coastline',center:[475,385],radius:28,count:3,locomotion:'fly',temper:'shy',pace:4.5,observe:34,scale:.94,body:[2.52,.5],rarity:'Common',xp:10,
  description:'A narrow coastal flier that sweeps minute invertebrates from rising air. Three articulated fins at each wingtip alter the camber; its curling copper tail fans out above harbour breezes.'},
 {id:'glasswake',name:'Glasswake glider',zone:'elyndra',habitat:'Shattered Coast reef shelf',center:[680,-678],radius:14,count:1,locomotion:'swim',temper:'calm',pace:2.6,observe:42,scale:2.2,body:[3.1,1.25],rarity:'Rare',xp:20,
  description:'A deep-bodied filter feeder with a flattened crescent head and broad pleated fins. It travels just beneath the surface of the tidal shelf, revealing a blue-grey back and six bright sensory nodules as it rolls. Observe from dry shore; do not follow it into water.'},
 {id:'cinderfunnel',name:'Cinder funnelback',zone:'elyndra',habitat:'Cinder Steps outer basalt terraces',center:[-744,660],radius:16,count:2,locomotion:'walk',temper:'territorial',pace:.68,observe:18,scale:.95,body:[1.35,1.8],rarity:'Uncommon',xp:14,
  description:'A squat volcanic detritivore with a segmented shell and upward exhaust funnel. It prefers warm mineral gravel, not molten rock. Its fine mouth combs scrape bacterial crusts; at close approach it backs away into sheltered crevices.'},
 {id:'slatehopper',name:'Slatehopper',zone:'chandra',habitat:'Western Fold lower woodland',center:[-470,-60],radius:14,count:2,locomotion:'hop',temper:'shy',pace:1.1,observe:16,scale:1.18,body:[1.17,1.05],rarity:'Common',xp:10,
  description:'A six-limbed plated insect whose twin sensing rods fold down over its carapace. Its oversized hind legs launch it between slate outcrops. It turns leaf mould into fertile soil and falls silent when disturbed.'},
 {id:'ambergait',name:'Ambergait',zone:'chandra',habitat:'Margin Grove outer hillside',center:[-370,-200],radius:19,count:2,locomotion:'walk',temper:'calm',pace:.82,observe:20,scale:1.05,body:[1.56,2.19],rarity:'Uncommon',xp:14,
  description:'A four-legged understorey grazer with a broad, split facial shield and a fringed mane under the jaw. Its broad feet and mobile ears suit steep mineral soil and dense foliage. It leaves ancient stones untouched; its presence explains no mysteries.'},
].map(Object.freeze));
export const SPECIES_BY_ID=Object.freeze(Object.fromEntries(SPECIES.map(s=>[s.id,s])));
export const WILDLIFE_ZONES=Object.freeze(['kharuun','habes','elyndra','chandra']);
const EMPTY=Object.freeze([]),WORLD_SPECIES=Object.freeze(Object.fromEntries(WILDLIFE_ZONES.map(z=>[z,Object.freeze(SPECIES.filter(s=>s.zone===z))])));
export const byZone=zone=>WORLD_SPECIES[zone]??EMPTY;
export const MAX_ACTIVE=3, ACTIVATE=58, RETIRE=78, OBSERVE_SECONDS=2.2;
export const distance=(x,z,a,b)=>Math.hypot(x-a,z-b);
export function habitatY(s,terrain,x,z){
 const g=terrain(x,z);
 if(!Number.isFinite(g))return null;
 if(s.locomotion==='swim')return g<-3?-.12:null; // surface only; never on dry ground
 if(s.locomotion==='fly')return Math.max(0,g)+5;
 if(s.zone==='elyndra'&&g<1 || s.zone==='chandra'&&g<-2)return null;
 const dx=Math.abs(terrain(x+.9,z)-terrain(x-.9,z)),dz=Math.abs(terrain(x,z+.9)-terrain(x,z-.9));
 return Math.max(dx,dz)>.85?null:g;
}
export function withinHabitat(s,x,z,terrain){
 return distance(x,z,...s.center)<=s.radius&&habitatY(s,terrain,x,z)!==null;
}
// A deterministic local flock phase, no dependence on save, global randomness or FPS.
export function phaseSeed(id,i){
 let n=i+17;for(const c of id)n=(n*31+c.charCodeAt(0))>>>0;return (n%100003)/100003*Math.PI*2;
}
export function decision(s,dist,moving,previous,clock){
 if(s.temper==='shy'&&dist<6&&moving)return 'flee';
 if(s.temper==='territorial'&&dist<5)return 'warn';
 if((previous==='flee'||previous==='warn')&&dist<10)return previous;
 if(s.locomotion==='fly'||s.locomotion==='swim')return 'travel';
 return clock%19<7?'rest':'wander';
}
