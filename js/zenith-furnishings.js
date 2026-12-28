// Forecourt furnishing payload, authored once for physical bounds and a
// single compact active-floor mesh. It is intentionally independent of
// the four leased display slots and disposes immediately on floor/zone exit.
// All dimensions are Zenith-local metres. The permanent collision is small.
import { Kit, mats } from './core.js';
const yOf={undercurrent:-24,meridian:-12,exchange:0,crown:12,grand:60};
const rows=[];
function piece(deck,x,h,z,w,e,d,c,kind='box',solid=true,top=.66){
 rows.push({deck,x,y:yOf[deck]+h,z,w,h:e,d,c,kind,solid,top});
}
for(const s of [-1,1]){
 const x=s*25;
 // Undercurrent: escorted luggage/supply counters, copper-fronted covered
 // freight carts. Every crate is real physical cargo furniture, not loot.
 piece('undercurrent',x,.55,3,7.5,1.1,2.25,0x8b5e35);
 piece('undercurrent',x,1.18,3,7.7,.16,2.4,0xd8ad65);
 for(const dx of [-2.2,0,2.2]){
  piece('undercurrent',x+dx,1.55,3,1.45,.62,1.4,dx?0x9a7650:0x66746b,'taper');
  piece('undercurrent',x+dx,1.78,3,.95,.12,1.45,0xdcb97d,'box',false);
 }
 for(const dx of [-3.4,3.4])piece('undercurrent',x+dx,1.95,4.65,.22,3.9,.22,0x76563c);
 piece('undercurrent',x,4.02,3,7.8,.30,4.25,0xb98955,'taper');
 // Meridian: comfortable angled arcade booth, vivid cabinet inset, stage
 // seats with real collision so a player can stand around the booth.
 piece('meridian',x,.45,3,7.6,.9,1.45,0x57406c);
 piece('meridian',x,1.08,2.38,7.6,.8,.2,0xa05da6,'taper');
 piece('meridian',x,1.28,4.8,2.2,2.56,1.4,0x553974,'taper');
 piece('meridian',x,1.63,5.52,1.75,.85,.05,0x72c6ee,'box',false);
 for(const dx of [-3.1,3.1])piece('meridian',x+dx,1.75,4.8,.25,3.5,.25,0xb65ec1);
 piece('meridian',x,3.65,4.55,7.4,.45,2.8,0x493985,'taper');
 // Exchange: near-entry technology cabinets accent existing real shops,
 // but don't block the center docking apron or market route.
 const ex=s*29;
 piece('exchange',ex,.67,12.5,6.4,1.34,2.1,0x789098,'taper');
 piece('exchange',ex,1.38,12.5,6.6,.12,2.2,0xdce8eb);
 for(const dx of [-2.15,0,2.15]){
  piece('exchange',ex+dx,1.78,12.5,1.25,.68,1.54,0x667b86,'taper');
  piece('exchange',ex+dx,1.97,11.72,1.08,.24,.05,0x76e0f2,'box',false);
 }
 // Crown: ivory basin with faceted green botanical art confined to its
 // footprint. The planted mass makes a true lounge rather than a nightclub.
 const cx=s*27;
 piece('crown',cx,.45,6,3.9,.9,3.9,0xc5c8aa,'taper');
 piece('crown',cx,.92,6,3.45,.22,3.45,0x55755a);
 for(const [dx,dz,h] of [[0,0,1.5],[-.95,.85,.8],[.9,-.85,1.0],[-.85,-.85,.68],[.85,.85,.76]]){
  piece('crown',cx+dx,1.06+h/2,6+dz,.85,h,.85,dx?0x6e9b69:0x407c56,'taper',true,.30);
 }
 for(const dx of [-1.03,1.03])piece('crown',cx+dx,1.20,6+.5,.41,.35,.42,0xefcfae,'taper',false,.35);
 // Grand: substantial platinum columns, royal blue public observation
 // console, low seating; elevated framing contrasts the market awnings.
 piece('grand',x,.4,3,7,.8,2.45,0x3a527f);
 piece('grand',x,.86,3,7.1,.12,2.48,0xd7dfe6);
 for(const dx of [-3.2,3.2]){
  piece('grand',x+dx,2.3,4.4,.9,4.6,.9,0xbccbd8,'taper',true,.75);
  piece('grand',x+dx,4.68,4.4,1.1,.25,1.1,0xdde6eb);
 }
 piece('grand',x,4.95,4.4,7.8,.42,1.2,0xd8e0e7,'taper',true,.81);
 piece('grand',x,1.35,3.2,3.2,.85,1.45,0x405683,'taper');
 piece('grand',x,1.58,2.45,2.8,.16,.06,0xb43f52,'box',false);
}
export const ZENITH_FURNISHING_BOXES=Object.freeze(rows.filter(a=>a.solid).map(a=>({x0:a.x-a.w/2,x1:a.x+a.w/2,y0:a.y-a.h/2,y1:a.y+a.h/2,z0:a.z-a.d/2,z1:a.z+a.d/2})));
export function buildZenithFurnishingDeck(deck){
 const k=new Kit();
 for(const a of rows)if(a.deck===deck){
  if(a.kind==='taper')k.taper(a.x,a.y,a.z,a.w,a.h,a.d,a.top,a.top,a.c,{flat:true});
  else k.box(a.x,a.y,a.z,a.w,a.h,a.d,a.c,{flat:true});
 }
 return k.build({mat:mats.hull,compact:true,cast:false,receive:false});
}
export function createZenithFurnishingDressing(parent){
 let current=null,mesh=null;
 function clear(){if(!mesh)return;mesh.removeFromParent();mesh.traverse(o=>{if(o.isMesh)o.geometry.dispose();});mesh=null;current=null;}
 function update(pos){
  const deck=Math.abs(pos.x)<46&&pos.z>-88&&pos.z<88?Object.keys(yOf).find(id=>Math.abs(pos.y-yOf[id])<5):null;
  if(deck===current)return;clear();if(!deck)return;
  mesh=buildZenithFurnishingDeck(deck);mesh.name='Zenith occupied forecourt '+deck;parent.add(mesh);current=deck;
 }
 return {update,clear,stats:()=>({deck:current,draws:mesh?.children.filter(o=>o.isMesh).length||0,triangles:mesh?.children.reduce((n,o)=>n+(o.geometry?.attributes.position.count||0)/3,0)||0})};
}
