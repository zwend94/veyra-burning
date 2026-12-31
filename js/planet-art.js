// Original deterministic orbital artwork; no travel coordinates, encounter or
// save state. Paint on the unit sphere so the local and remote maps agree.
import { smoothstep as s } from './celestial.js';
const mix=(a,b,t)=>a+(b-a)*t;
const fract=v=>v-Math.floor(v);
function hash(x,y,z){return fract(Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453);}
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=s(0,1,fract(x)),v=s(0,1,fract(y)),w=s(0,1,fract(z));
 const p=i+1,q=j+1,r=k+1;
 return mix(mix(mix(hash(i,j,k),hash(p,j,k),u),mix(hash(i,q,k),hash(p,q,k),u),v),mix(mix(hash(i,j,r),hash(p,j,r),u),mix(hash(i,q,r),hash(p,q,r),u),v),w);
}
const fb=(x,y,z,f,seed)=>noise(x*f+seed,y*f,z*f)*.62+noise(x*f*2.15,y*f*2.15+seed,z*f*2.15)*.26+noise(x*f*4.31,y*f*4.31,z*f*4.31+seed)*.12;
const rgb=(hex)=>[(hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
// These are deliberately different geographic constructions, not three
// recolors of one thresholded noise. All coordinate fields are continuous on
// the sphere, so the dateline and poles cannot introduce map seams.
const palette=colors=>Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,rgb(v)]));
// Original color and geography profiles. The three inhabited worlds differ
// in both visual language and geographic construction; no external maps.
const E=palette({deep:0x102e32,sea:0x21564f,shelf:0x4c8d6c,forest:0x194829,canopy:0x40783d,moss:0x91a35b,rock:0x596945,mist:0xabc9a7});
const C=palette({deep:0x354c43,sea:0x68836a,shelf:0xb0b69b,jade:0x779b72,field:0xc6ae73,ivory:0xe1d5aa,hill:0xa98958,mist:0xf3dfb2});
const H=palette({deep:0x1e1748,sea:0x44326f,shelf:0x8977a1,grove:0x355e59,park:0x779586,rock:0x9b799d,opal:0xd4b1bc,mist:0xb9a3cb});
const dot=(x,y,z,a,b,c)=>x*a+y*b+z*c;

// Elyndra: forested coastal provinces and broad, winding archipelagos. Large
// connected canopies, smaller islands and opaque dark teal seas preserve its
// coastal geography without the pale polar caps or ocean-blue Earth palette.
export function paintElyndra(x,y,z,c){
 const warp=fb(x,y,z,3.2,13)-.5,detail=noise(x*47+4,y*47,z*47);
 const arc=1-Math.abs(Math.sin(2.8*x+2.3*z+1.4*y+warp*2.1));
 const landLobe=Math.max(dot(x,y,z,.78,.34,-.52),dot(x,y,z,-.48,-.18,.86));
 const seams=noise(x*7+5,y*7+19,z*7-8);
 const h=.42*arc+.34*(warp+.5)+.24*landLobe+(seams-.5)*.17;
 const land=s(.35,.41,h),shelf=s(.25,.39,h),high=s(.57,.85,h);
 const canopy=lerp(E.forest,E.canopy,s(.25,.72,detail));
 const wood=lerp(canopy,E.moss,high*(.22+.42*seams));
 const peaks=lerp(wood,E.rock,high*s(.62,.92,detail)*.76);
 let col=lerp(lerp(E.deep,E.sea,s(.1,.34,h)),E.shelf,shelf*(1-land));
 col=lerp(col,peaks,land);
 // Warm wet canopy haze, not white polar caps or a global cloud blanket.
 const fog=s(.64,.91,noise(x*5+warp*3,y*2.5+23,z*5-warp*2))*s(.2,.7,h)*.25;
 c.setRGB(...lerp(col,E.mist,fog));return land*(1-high)*s(.78,.94,detail)*.10*(1-fog);
}

// Chandra: two broad civic highland rims encircle inland jade basins.
// Warm mineral coasts and mosaic farming terraces look cultivated but not
// artificially gridded. Low champagne mist follows the radial topography.
export function paintChandra(x,y,z,c){
 const a=dot(x,y,z,.80,.36,.48),b=dot(x,y,z,-.52,-.27,-.81);
 const erosion=fb(x,y,z,4.7,29)-.5,detail=noise(x*39+12,y*39,z*39);
 const rimA=1-Math.abs(a-.46)*1.48,rimB=1-Math.abs(b-.34)*1.60;
 const broad=Math.max(rimA,rimB)+erosion*.52;
 const basin=s(.75,.93,Math.max(a,b)+erosion*.12),land=s(.31,.44,broad)*(1-basin);
 const ridge=s(.63,.94,broad),warm=s(.34,.76,erosion+.5);
 const terrace=s(.36,.83,noise(x*18+18*a,y*18+11*b,z*18-14*a));
 let col=lerp(C.deep,C.sea,s(.02,.43,broad));col=lerp(col,C.shelf,s(.23,.43,broad)*(1-land)*.8);
 let ground=lerp(C.jade,C.field,.42+.58*warm);
 ground=lerp(ground,C.ivory,ridge*(.38+.45*terrace));
 ground=lerp(ground,C.hill,s(.66,.92,detail)*ridge*.42);
 col=lerp(col,ground,land);
 const haze=s(.69,.92,noise(x*4+erosion*2,y*4+37,z*4))* .21;
 c.setRGB(...lerp(col,C.mist,haze));return land*ridge*s(.57,.86,detail)*.44*(1-haze);
}

// Habes: distinct opal-rose mountain belts, indigo-violet royal seas and
// jade coastal garden provinces separated by long sheltered channels.
export function paintHabes(x,y,z,c){
 const w=fb(x,y,z,3.5,47)-.5,detail=noise(x*35+17,y*35,z*35);
 const arc1=1-Math.abs(Math.sin(x*2.35-z*1.86+y*.92+w*.9));
 const arc2=1-Math.abs(Math.sin(x*.75+z*2.1-y*1.35-w*1.1));
 const belt=Math.max(arc1*.75+arc2*.25,arc2*.7+arc1*.3);
 const h=belt*.54+(w+.5)*.46,land=s(.50,.58,h),height=s(.63,.91,h);
 const shelf=s(.43,.57,h),mountain=(1-Math.abs(2*detail-1))*height;
 let col=lerp(lerp(H.deep,H.sea,s(.2,.57,h)),H.shelf,shelf*(1-land)*.86);
 let ground=lerp(H.grove,H.park,s(.23,.69,detail));ground=lerp(ground,H.rock,s(.25,.67,mountain));ground=lerp(ground,H.opal,s(.58,.87,mountain));
 col=lerp(col,ground,land);
 const mist=s(.64,.87,noise(x*4+w*2,y*5+61,z*4))* .27;
 c.setRGB(...lerp(col,H.mist,mist));return land*(1-height)*s(.62,.86,belt)*s(.62,.91,detail)*.43*(1-mist);
}
// Shared profiles are consumed by both local spheres and remote discs. Only
// Chandra has a ring; the same fixed original plane and radii apply near/far.
paintElyndra.orbitalArt=Object.freeze({width:384,rimPower:2.7,airDepth:.66,rimStrength:.64});
paintChandra.orbitalArt=Object.freeze({width:384,rimPower:3.4,airDepth:.55,rimStrength:.54,
 ring:Object.freeze({inner:1.28,outer:1.82,normal:Object.freeze([.24,.86,.45])})});
paintHabes.orbitalArt=Object.freeze({width:384,rimPower:3.05,airDepth:.68,rimStrength:.64});
const sand=rgb(0xca8b50),pale=rgb(0xf0c58d),rock=rgb(0x743f29),dust=rgb(0xdca36e);
export function paintDesert(x,y,z,c){
 const w=fb(x,y,z,3,71),h=fb(x+w*.2,y,z-w*.1,7,76),strata=fb(x*.85,y*3,z*.85,8,81);
 let col=lerp(sand,pale,s(.3,.73,strata));
 col=lerp(col,rock,s(.52,.78,h)*.95);
 col=lerp(col,dust,s(.57,.8,fb(x*1.4,y*2.2,z,4,87))*.55);
 c.setRGB(...col);c.terrain=.66+.34*s(.5,.8,h);return s(.78,.9,fb(x,y,z,22,90))*.18;
}
