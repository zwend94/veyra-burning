// Original deterministic orbital artwork; no travel coordinates, encounter or
// save state. Paint on the unit sphere so the local and remote maps agree.
import { smoothstep as s } from './celestial.js';
const mix=(a,b,t)=>a+(b-a)*t;
const fract=v=>v-Math.floor(v);
function hash(x,y,z){return fract(Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453);}
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=s(0,1,fract(x)),v=s(0,1,fract(y)),w=s(0,1,fract(z));
 const row=(dy,dz)=>mix(hash(i,j+dy,k+dz),hash(i+1,j+dy,k+dz),u);
 return mix(mix(row(0,0),row(1,0),v),mix(row(0,1),row(1,1),v),w);
}
const fb=(x,y,z,f,seed)=>noise(x*f+seed,y*f,z*f)*.62+noise(x*f*2.15,y*f*2.15+seed,z*f*2.15)*.26+noise(x*f*4.31,y*f*4.31,z*f*4.31+seed)*.12;
const rgb=(hex)=>[(hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
// These are deliberately different geographic constructions, not three
// recolors of one thresholded noise. All coordinate fields are continuous on
// the sphere, so the dateline and poles cannot introduce map seams.
const palette=colors=>Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,rgb(v)]));
const E=palette({deep:0x123d64,sea:0x246a93,shelf:0x56c4b7,forest:0x246a49,meadow:0x658b66,rock:0x939e9b,snow:0xe9f2f3,cloud:0xf2f8f4});
const C=palette({deep:0x254d76,sea:0x477c9b,shelf:0x9ac9bd,grass:0x8fa75e,field:0xcbc184,forest:0x466c37,hill:0xb7ad86,snow:0xe8e2cd,cloud:0xf9f3e1});
const H=palette({deep:0x222b67,sea:0x435c89,shelf:0x3aa9a2,forest:0x295e48,park:0x80a965,rock:0xb5a78a,snow:0xe7d8b7,cloud:0xf0dff4});
const dot=(x,y,z,a,b,c)=>x*a+y*b+z*c;
// Temperate archipelagos follow offset volcanic arcs rather than a giant
// uniform continental silhouette. Deep sea, shallow turquoise shelves,
// fjord coastlines and snow-capped isolated highlands.
export function paintElyndra(x,y,z,c){
 const warp=noise(x*3+13,y*3,z*3)-.5;
 const chain=1-Math.abs(Math.sin(3.2*x+2.8*z+1.8*y+warp*2.4));
 const islands=fb(x+warp*.13,y,z-warp*.16,7,13);
 const h=islands*.74+chain*.26,land=s(.59,.64,h),detail=noise(x*37+4,y*37,z*37);
 const shelf=s(.46,.60,h),height=s(.65,.9,h);
 let col=lerp(lerp(E.deep,E.sea,s(.15,.47,h)),E.shelf,shelf*(1-land));
 col=lerp(col,lerp(lerp(E.forest,E.meadow,height),E.rock,s(.64,.9,detail)*height),land);
 const ice=s(.74,.98,Math.abs(y))*(.60+.4*detail);
 col=lerp(col,E.snow,Math.max(ice,land*height*s(.62,.88,detail)));
 const cloud=s(.53,.76,fb(x+warp*.35,y*1.7,z-warp*.3,5,27))*.48;
 c.setRGB(...lerp(col,E.cloud,cloud));return land*(1-height)*s(.77,.92,detail)*.08*(1-cloud);
}
// Three continental lobes with irregular broad coastlines, internal freshwater
// basins and differentiated cultivated lowlands, not a global checkerboard.
export function paintChandra(x,y,z,c){
 const erosion=fb(x,y,z,5.1,29)-.5,detail=noise(x*43+12,y*43,z*43);
 const continents=Math.max(dot(x,y,z,.82,.18,.54)-.41,dot(x,y,z,-.74,.54,.39)-.45,dot(x,y,z,.03,-.44,-.90)-.48)+erosion*.63;
 const lake=Math.max(dot(x,y,z,.89,.05,.45)-.948,dot(x,y,z,-.67,.72,.18)-.963,dot(x,y,z,.04,-.32,-.95)-.965,dot(x,y,z,.12,.08,.989)-.969)+erosion*.045;
 const basin=s(-.012,.012,lake),land=s(-.035,.035,continents)*(1-basin);
 const hill=s(.52,.91,erosion+.5),temperate=1-s(.54,.88,Math.abs(y));
 let col=lerp(C.deep,C.sea,s(-.42,-.04,continents));col=lerp(col,C.shelf,s(-.12,0,continents)*(1-land)*.8);
 col=lerp(col,C.sea,basin);
 const field=s(.35,.8,Math.abs(Math.sin((x+erosion*.05)*76+z*24)*Math.cos((z+erosion*.09)*81-y*19)));
 let soil=lerp(C.grass,C.forest,s(.25,.72,detail)*.65);soil=lerp(soil,C.field,field*temperate*(1-hill)*s(.47,.65,erosion+.5)*.30);soil=lerp(soil,C.hill,hill*.8);
 col=lerp(col,soil,land);col=lerp(col,C.snow,s(.88,.998,Math.abs(y))*.8);
 const cloud=s(.59,.84,fb(x*1.1,y*.72,z,4.2,43))*.29;
 c.setRGB(...lerp(col,C.cloud,cloud));const civic=s(.66,.87,detail)*s(.02,.13,continents)*(1-basin);
 return land*temperate*(1-hill)*civic*.45*(1-cloud);
}
// Habes has curved land belts and sheltered gulfs, coastal jade shelves and
// luxuriant mountainous interiors. Differing broad ridges and indigo ocean
// distinguish the royal archipelago from Elyndra's small icy island chains.
export function paintHabes(x,y,z,c){
 const w=fb(x,y,z,3.5,47)-.5,detail=noise(x*35+17,y*35,z*35);
 const arc1=1-Math.abs(Math.sin(x*2.35-z*1.86+y*.92+w*.6));
 const arc2=1-Math.abs(Math.sin(x*.75+z*2.1-y*1.35-w*.9));
 const belt=Math.max(arc1* .75+arc2*.25,arc2*.7+arc1*.3);
 const h=belt*.53+(w+.5)*.47,land=s(.54,.61,h),height=s(.64,.92,h);
 const shelf=s(.42,.56,h),mountain=(1-Math.abs(2*detail-1))*height;
 let col=lerp(lerp(H.deep,H.sea,s(.2,.58,h)),H.shelf,shelf*(1-land));
 let ground=lerp(H.forest,H.park,s(.25,.67,detail));ground=lerp(ground,H.rock,s(.31,.72,mountain));ground=lerp(ground,H.snow,s(.61,.9,mountain));
 col=lerp(col,ground,land);
 const cloud=s(.57,.81,fb(x+w*.15,y*1.25,z,5,61))*.36;
 c.setRGB(...lerp(col,H.cloud,cloud));return land*(1-height)*s(.62,.86,belt)*s(.64,.91,detail)*.44*(1-cloud);
}
// Shared profile is consumed by both local spheres and remote discs.
paintElyndra.orbitalArt=Object.freeze({width:384,rimPower:2.2,airDepth:1,rimStrength:.88});
paintChandra.orbitalArt=Object.freeze({width:384,rimPower:3.2,airDepth:.63,rimStrength:.68});
paintHabes.orbitalArt=Object.freeze({width:384,rimPower:2.75,airDepth:.8,rimStrength:.78});
const sand=rgb(0xca8b50),pale=rgb(0xf0c58d),rock=rgb(0x743f29),dust=rgb(0xdca36e);
export function paintDesert(x,y,z,c){
 const w=fb(x,y,z,3,71),h=fb(x+w*.2,y,z-w*.1,7,76),strata=fb(x*.85,y*3,z*.85,8,81);
 let col=lerp(sand,pale,s(.3,.73,strata));
 col=lerp(col,rock,s(.52,.78,h)*.95);
 col=lerp(col,dust,s(.57,.8,fb(x*1.4,y*2.2,z,4,87))*.55);
 c.setRGB(...col);return s(.78,.9,fb(x,y,z,22,90))*.18;
}
