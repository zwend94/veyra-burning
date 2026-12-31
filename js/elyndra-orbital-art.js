// Original unit-sphere geography: separated ocean basin, arc of reef shelves,
// volcanic archipelagos and a green coastal rainforest belt. No third-party
// textures, Earth continents, or copied franchise graphics are used.
import {paintElyndra as old} from './planet-art.js';
import {smoothstep as s} from './celestial.js';
const mix=(a,b,t)=>a+(b-a)*t,fract=x=>x-Math.floor(x);
const hash=(x,y,z)=>fract(Math.sin(x*127.7+y*281.7+z*79.3)*43758.5453);
function n(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=s(0,1,fract(x)),v=s(0,1,fract(y)),w=s(0,1,fract(z));const p=a+1,q=b+1,r=c+1;return mix(mix(mix(hash(a,b,c),hash(p,b,c),u),mix(hash(a,q,c),hash(p,q,c),u),v),mix(mix(hash(a,b,r),hash(p,b,r),u),mix(hash(a,q,r),hash(p,q,r),u),v),w);}
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),low=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const deep=rgb(0x102f3f),sea=rgb(0x236b76),reef=rgb(0x68b1ad),coast=rgb(0x93b192),forest=rgb(0x315f4d),green=rgb(0x548267),mineral=rgb(0x393438),ash=rgb(0x79564a),lava=rgb(0xe78d47),cloud=rgb(0xc1d8cd);
export function paintElyndraBasins(x,y,z,c){
 const warp=n(x*4+6,y*4-21,z*4+2)*.72+n(x*9,y*9,z*9+12)*.28-.5;
 // An oblique ocean plate splits widely spaced island belts; volcanic arcs
 // occupy only one coherent geological field, the opposite belt is forested.
 const plate=x*.68-z*.71+y*.2,other=x*.24+z*.32-y*.916;
 const ridge=1-Math.abs(Math.sin(plate*5.35+warp*2.05)),fold=1-Math.abs(Math.sin(other*7.7-warp*1.7));
 const isles=(ridge*.70+fold*.16+(warp+.5)*.14)*s(-.53,.38,x*.75+y*.29+z*.61);
 const band=(ridge*.52+fold*.32+(warp+.5)*.16)*s(-.18,.65,-x*.83+y*.42-z*.31);
 const volc=s(.53,.75,band),woods=s(.49,.70,isles),land=Math.max(volc,woods);
 const edge=s(.35,.65,Math.max(band,isles))*(1-land),fine=n(x*43+2,y*43,z*43+7);
 let col=low(low(deep,sea,s(.14,.49,Math.max(band,isles))),reef,edge*.9);
 const can=low(forest,green,s(.25,.75,fine));col=low(col,low(can,coast,s(.58,.73,isles)*(1-s(.61,.76,isles))*.91),woods);
 const cracks=s(.78,.94,Math.abs(Math.sin(other*19+warp*8+fine*1.3)))*s(.68,.84,band);
 const volcanic=low(low(mineral,ash,s(.44,.8,fine)),lava,cracks*.72);
 col=low(col,volcanic,volc);
 const mist=s(.70,.91,n(x*7+warp*3,y*2+19,z*7-warp*3))*.14;
 c.setRGB(...low(col,cloud,mist));
 // height for the local globe, sea level at one half: the same two fields that decide land above
 c.terrain=.5+Math.max(band-.64,isles-.595)*3.2;
 return (woods*s(.75,.91,fine)*.13+volc*cracks*.44)*(1-mist);
}
paintElyndraBasins.orbitalArt=Object.freeze({...old.orbitalArt,rimPower:2.9,airDepth:.69,rimStrength:.64,
 detail:Object.freeze({warp:.028,relief:1,grain:.42,sharpen:.9,channels:.14,glint:.24,coast:Object.freeze({sea:0x3f9a9b,land:0x33582f,strength:.6})}),clouds:Object.freeze({cover:.46,opacity:.8,stretch:1.1,drift:.002,color:0xe4efe9})});
