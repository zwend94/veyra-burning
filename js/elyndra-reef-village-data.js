// A sheltered working settlement on the newly walkable Pelagic headland.
// Metres in the existing native planet; no separate zone or transport.
export const REEF_VILLAGE=Object.freeze({id:'pelagic-terrace',name:'Pelagic Terrace',x:364,z:226,y:21});
export const VILLAGE_SPOTS=Object.freeze({
 hall:{id:'pelagic-terrace-hall',name:'Tide Assembly Hall',x:347,z:226,y:21,blurb:'A vaulted public assembly hall for the fishing and survey crews.'},
 lab:{id:'pelagic-terrace-lab',name:'Reef Calibration House',x:381,z:220,y:21,blurb:'A glazed instrument house checking the actual tide and nursery charts.'},
 kitchen:{id:'pelagic-terrace-court',name:'Mooring Kitchen',x:372,z:241,y:21,blurb:'A shaded shared table and supply counter for the remote settlement.'}
});
export const VILLAGE_ROUTE=Object.freeze({id:'pelagic-terrace-walk',points:[[368,193,19],[367,207,21],[356,213,21],[356,226,21],[364,226,21],[369,222,21],[375,220,21],[369,228,21],[369,234,21],[372,241,21]]});
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
// Existing field route and Ria's approach retain exactly their protected
// terrain datum. The new terrace grades into its actual surveyed hill.
export function reefVillageHeight(x,z,old,trailDistance){
 if(x<=317||x>=406||z<=190||z>=263)return old;
 const d=Math.hypot(Math.max(332-x,0,x-391),Math.max(205-z,0,z-248));
 if(d>=15||trailDistance<7||Math.hypot(x-368,z-193)<8)return old;
 const f=(1-smooth(d/15))*smooth((trailDistance-7)/7)*smooth((Math.hypot(x-368,z-193)-8)/7);
 return old+(21-old)*f;
}
export const villageFootprint=(x,z)=>x>329&&x<396&&z>202&&z<251;
