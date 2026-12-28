// Save-only schema: no Three.js/renderer/engine dependency.
export const RACER_IDS=Object.freeze(['cinder','reed','salt','copper','indigo']);
export function cleanRaceRecord(o){
 const best={};for(const id of RACER_IDS){const ms=o?.best?.[id];if(Number.isInteger(ms)&&ms>=15000&&ms<=7200000)best[id]=ms;}
 return {best,rewarded:o?.rewarded===true};
}
