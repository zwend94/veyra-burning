import {harbourHeight} from './elyndra-harbour-data.js';
import {archipelagoHeight,archipelagoVolcanic,archipelagoHot} from './elyndra-archipelago.js';
// Native surveyed coastal and geothermal terraces; no new globe, movement or save engine.
// The same height function drives triangles, ordinary walking, ground vehicles, and flight.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const COAST=Object.freeze({x:94,z:72,y:8});
export const EMBER=Object.freeze({x:-700,z:712,y:18,coneX:-875,coneZ:792});
const capsule=(x,z,cx,z0,z1,w,y,fall)=>Math.abs(x-cx)>=w+fall?-29:-29+(y+29)*(1-smooth((Math.hypot(x-cx,z-clamp(z,z0,z1))-w)/fall));
export function extensionHeight(x,z){
 const coastalFall=29+8*Math.sin(z*.041)+4*Math.sin(z*.017);
 const coast=capsule(x,z,94,36,142,68,8,coastalFall);
 // Submerged curved shoals and rock shelves are part of the measured
 // terrain, never additional solid platforms. Existing public walk remains
 // within the unchanged 68m core.
 const shoal=Math.abs(x-188)*.9>=57?-29:-29+27*(1-smooth(Math.hypot((x-188)*.9,z-155)/57));
 const bank=Math.abs(x-176)*1.3>=37?-29:-29+25*(1-smooth(Math.hypot((x-176)*1.3,z-98)/37));
 const path=capsule(x,z,-700,614,767,36,18,42);
 const far=Math.abs(x-EMBER.coneX)>=176||Math.abs(z-EMBER.coneZ)>=176;
 if(far)return Math.max(-29,coast,path,shoal,bank);
 const d=Math.hypot(x-EMBER.coneX,z-EMBER.coneZ);
 // A low shield cone and collapsed inner rim, not an isolated scenic prop.
 let cone=-29+148*(1-smooth((d-48)/128));
 cone-=76*(1-smooth((d-22)/31));
 cone+=d>30&&d<155?(Math.sin(Math.atan2(z-EMBER.coneZ,x-EMBER.coneX)*6+d*.06)*4)*(1-smooth((d-75)/80)):0;
 return Math.max(-29,coast,path,cone,shoal,bank);
}
export function flattenExtension(x,z,base){
 const coastBlend=Math.abs(x-94)>=97?0:1-smooth((Math.hypot(x-94,z-clamp(z,36,142))-68)/29);
 const ridgeBlend=Math.abs(x+700)>=78?0:1-smooth((Math.hypot(x+700,z-clamp(z,614,767))-36)/42);
 const modified=base*(1-coastBlend)+8*coastBlend;
 return harbourHeight(x,z,archipelagoHeight(x,z,Math.max(extensionHeight(x,z),modified*(1-ridgeBlend)+18*ridgeBlend)));
}
export function volcanic(x,z){
 return Math.max(archipelagoVolcanic(x,z),1-smooth((Math.hypot(x-EMBER.coneX,z-EMBER.coneZ)-105)/80),(1-smooth((Math.hypot(x+700,z-clamp(z,650,770))-24)/52))*smooth((z-630)/45));
}
// The molten depression is a marked hazardous landscape, not a parking pad.
export const hotGround=(x,z)=>Math.hypot(x-EMBER.coneX,z-EMBER.coneZ)<28||archipelagoHot(x,z);
export const EXPEDITION_SPOTS=Object.freeze({
 researcher:[98,8,68], dock:[126,8,94], suite:[76,8,104], barometer:[-700,18,673],
 witness:[-700,18,701], steward:[-700,18,749], archive:[-684,18,720], overlook:[-717,18,764]
});
