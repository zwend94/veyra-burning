// Original unit-sphere geography: separated ocean basin, arc of reef shelves,
// volcanic archipelagos and a green coastal rainforest belt. No third-party
// textures, Earth continents, or copied franchise graphics are used.
import {paintElyndra as old} from './planet-art.js';
import {smoothstep as s} from './celestial.js';
const mix=(a,b,t)=>a+(b-a)*t,fract=x=>x-Math.floor(x);
const hash=(x,y,z)=>fract(Math.sin(x*127.7+y*281.7+z*79.3)*43758.5453);
// Five fields sample adjacent texels of the same integer lattice. Cache
// only their last eight corner values (320 bytes of numeric backing), not
// a texture, map or any geography. Identical hash arithmetic and order.
const corners=Array.from({length:5},()=>({a:NaN,b:NaN,c:NaN,v:new Float64Array(8)}));
function n(x,y,z,slot){
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=s(0,1,fract(x)),v=s(0,1,fract(y)),w=s(0,1,fract(z)),cache=corners[slot],q=cache.v;
 if(cache.a!==a||cache.b!==b||cache.c!==c){
  cache.a=a;cache.b=b;cache.c=c;const p=a+1,r=b+1,t=c+1;
  q[0]=hash(a,b,c);q[1]=hash(p,b,c);q[2]=hash(a,r,c);q[3]=hash(p,r,c);
  q[4]=hash(a,b,t);q[5]=hash(p,b,t);q[6]=hash(a,r,t);q[7]=hash(p,r,t);
 }
 return mix(mix(mix(q[0],q[1],u),mix(q[2],q[3],u),v),mix(mix(q[4],q[5],u),mix(q[6],q[7],u),v),w);
}
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),low=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const deep=rgb(0x102f3f),sea=rgb(0x236b76),reef=rgb(0x68b1ad),coast=rgb(0x93b192),forest=rgb(0x315f4d),green=rgb(0x548267),mineral=rgb(0x393438),ash=rgb(0x79564a),lava=rgb(0xe78d47),cloud=rgb(0xc1d8cd);
export function paintElyndraBasins(x,y,z,c){
 const warp=n(x*4+6,y*4-21,z*4+2,0)*.72+n(x*9,y*9,z*9+12,1)*.28-.5;
 // An oblique ocean plate splits widely spaced island belts; volcanic arcs
 // occupy only one coherent geological field, the opposite belt is forested.
 const plate=x*.68-z*.71+y*.2,other=x*.24+z*.32-y*.916;
 const ridge=1-Math.abs(Math.sin(plate*5.35+warp*2.05)),fold=1-Math.abs(Math.sin(other*7.7-warp*1.7));
 const isles=(ridge*.70+fold*.16+(warp+.5)*.14)*s(-.53,.38,x*.75+y*.29+z*.61);
 const band=(ridge*.52+fold*.32+(warp+.5)*.16)*s(-.18,.65,-x*.83+y*.42-z*.31);
 const volc=s(.53,.75,band),woods=s(.49,.70,isles),land=Math.max(volc,woods);
 const edge=s(.35,.65,Math.max(band,isles))*(1-land),fine=n(x*43+2,y*43,z*43+7,2);
 let col=low(low(deep,sea,s(.14,.49,Math.max(band,isles))),reef,edge*.9);
 const can=low(forest,green,s(.25,.75,fine));col=low(col,low(can,coast,s(.58,.73,isles)*(1-s(.61,.76,isles))*.91),woods);
 const cracks=s(.78,.94,Math.abs(Math.sin(other*19+warp*8+fine*1.3)))*s(.68,.84,band);
 const volcanic=low(low(mineral,ash,s(.44,.8,fine)),lava,cracks*.72);
 col=low(col,volcanic,volc);
 // Fine coastal contours, wind-rippled deep water and relief within existing
 // forests / volcanic slopes. The authored ocean plates, islands, shelf,
 // rainforest, caldera and lava masks above are unchanged.
 const ripple=Math.sin(other*47+warp*10+Math.sin(plate*19)*2.2);
 const current=Math.sin(plate*68+warp*7+ripple*.8);
 const fineFlow=n(x*62+warp*5,y*47+7,z*62-warp*4,3)-.5;
 const shelfLine=.5+.5*Math.sin(Math.max(band,isles)*94+warp*3+1.6*fine);
 const shoals=edge*(s(.56,.9,shelfLine)-.31)*.35;
 const shade=1+(1-land)*(.11*ripple+.075*current+.23*fineFlow)+woods*(fine-.5)*.65+volc*(fine-.5)*.5;
 for(let i=0;i<3;i++)col[i]=Math.max(0,Math.min(1,(col[i]+(reef[i]-col[i])*shoals)*shade));
 const mist=s(.70,.91,n(x*7+warp*3,y*2+19,z*7-warp*3,4))*.35;
 // Keep its original coverage and light mask: chalky filaments now live
 // within the existing cloud banks rather than repainting their boundaries.
 const cloudShade=1+.35*fineFlow+.09*ripple;
 c.setRGB(...col.map((v,i)=>v*(1-mist)+cloud[i]*mist*cloudShade));
 return (woods*s(.75,.91,fine)*.13+volc*cracks*.44)*(1-mist);
}
paintElyndraBasins.orbitalArt=Object.freeze({...old.orbitalArt,width:512,rimPower:2.9,airDepth:.69,rimStrength:.64,localDetail:Object.freeze({relief:1.05,grain:.44,clouds:Object.freeze([.46,.55,1.1,.002]),color:0xe4efe9})});
