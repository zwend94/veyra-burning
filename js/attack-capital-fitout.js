// Actual native deck construction using the same private Ship and buildDock
// constructors as registered capital hulls. No registration side-effects.
import { buildDeck } from './capital-deck.js';
import { hullProbe } from './capital-hulls.js';
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
import { authorAttackCapitalHull } from './attack-capital-art.js';
export { ATTACK_CAPITAL_DEFS,applyAttackCapitalRole,applyAttackCapitalMounts } from './attack-capital-definitions.js';

export function buildAttackCapitalFitout(id,quality,Ship,buildDock){
 const d=ATTACK_CAPITAL_DEFS[id];if(!d)throw new RangeError('Unknown higher-tier attack hull: '+id);
 const P=d.palette, S=new Ship(d.seed,-Math.round(d.length*.28));
 // Reuse density cap and actual connected native room/service system.
 S.dens=Math.min(.42,210/d.length);
 const dock=buildDeck(S,buildDock(S,0,30,P,'owned-deck'),d.plan,P);
 dock.hullFrom=S.boxes.length;
 if(!dock.spots.briefCapitalHangar||!dock.spots.briefCapitalNav||!dock.spots[d.station])
  throw new Error('Missing native service for '+id);
 hullProbe.exterior?.(S,dock);
 authorAttackCapitalHull(S,id,quality,dock);
 return Object.assign(S.out(d.length,dock),{palette:P});
}
