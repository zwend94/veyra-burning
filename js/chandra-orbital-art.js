// Original Chandra western upland features at world scale. Distinct mineral
// forest geography and named civic valleys. Retains the shared champagne
// ring, including exactly the established local/remote geometry and radii.
import {paintChandra as formerArt} from './planet-art.js';
import {smoothstep as s} from './celestial.js';
const mix=(a,b,t)=>a+(b-a)*t,fract=x=>x-Math.floor(x);
const hash=(x,y,z)=>fract(Math.sin(x*141.73+y*189.21+z*81.73)*43758.5453);
function n(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=s(0,1,fract(x)),v=s(0,1,fract(y)),w=s(0,1,fract(z));const p=a+1,q=b+1,r=c+1;return mix(mix(mix(hash(a,b,c),hash(p,b,c),u),mix(hash(a,q,c),hash(p,q,c),u),v),mix(mix(hash(a,b,r),hash(p,b,r),u),mix(hash(a,q,r),hash(p,q,r),u),v),w);}
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const pale=rgb(0xd7b795),stone=rgb(0x786281),shadow=rgb(0x443151),grove=rgb(0x594368),sea=rgb(0x514668),deep=rgb(0x322c46),shore=rgb(0x9b839d),haze=rgb(0xc5b0cc),low=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
export function paintChandraHighlands(x,y,z,c){
 const warp=n(x*4+6,y*4-21,z*4+2)*.7+n(x*8,y*8,z*8+14)*.3-.5;
 // Two interlocking curved ridges and an oblique depression, not a global
 // noise threshold or an Earth-like continental/ocean pair.
 const faultA=1-Math.abs(Math.sin((x*.63+z*.72+y*.29)*6+warp*1.6));
 const faultB=1-Math.abs(Math.sin((x*.79-z*.43+y*.39)*3.8-warp*2.3));
 const basins=s(.46,.79,n(x*2+39,y*2-5,z*2+13)+.18*Math.sin(y*3-z*4));
 const range=(faultA*.51+faultB*.30+(warp+.5)*.19)*(1-.37*basins);
 const land=s(.23,.40,range),ridge=s(.50,.83,range),grit=n(x*33+7,y*33,z*33+6);
 const terraces=s(.62,.88,n(x*12-7,y*12+13,z*12+24))*s(.42,.69,range)*(1-ridge*.5);
 let ground=low(shadow,grove,s(.18,.78,grit));ground=low(ground,stone,ridge*.88);ground=low(ground,pale,terraces*1.1);
 let color=low(low(deep,sea,s(.11,.39,range)),shore,s(.22,.34,range)*(1-land)*.7);
 color=low(color,ground,land);
 const wisps=s(.66,.90,n(x*7+warp*3,y*2+19,z*7-warp*3))*.42;
 c.setRGB(...low(color,haze,wisps));
 // height for the local globe, sea level at one half: the same field that decides land above
 c.terrain=.5+(range-.315)*1.5;
 return land*terraces*s(.74,.92,grit)*.42*(1-wisps);
}
paintChandraHighlands.orbitalArt=Object.freeze({...formerArt.orbitalArt,rimPower:2.9,airDepth:.68,rimStrength:.61,
 detail:Object.freeze({warp:.026,relief:1.15,grain:.44,sharpen:.9,channels:.18,glint:.07,coast:Object.freeze({sea:0x2c2450,land:0xbda3b4,strength:.6})}),clouds:Object.freeze({cover:.38,opacity:.62,stretch:1.22,drift:.0015,color:0xe6d8ea})});
