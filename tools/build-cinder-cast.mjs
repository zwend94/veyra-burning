// Original local Cinder Dock sighting: one working compact freight craft and
// two miniature rigid-joint civilian rigs. Project geometry, no external IP,
// textures, combat equipment or proprietary reference. Metres, floor y=0.
import {writeFileSync} from 'node:fs';
import * as T from '../js/vendor/three/build/three.module.min.js';
import {make} from './asset-profile.mjs';
import {workshop,METAL,GLOW} from './asset-shapes.mjs';
const output=(p,b)=>{if(process.argv.includes('--quality-variants')===/crooked-lantern-(medium|high)$/.test(p))writeFileSync(new URL('../assets/'+p+'.glb',import.meta.url),b);};
const colors={ivory:0xbfa98e,moss:0x537872,slate:0x253b40,metal:0x778b88,copper:0xaf694c,signal:0x81e1cc,glass:0x264e54,light:0xffd995,deep:0x203039};
function lantern(tier=0){
 const w=workshop('crooked-lantern','Crooked Lantern courier freighter',{shared:true}),p=w.pen(),c=colors;
 // Elongated upright cargo spine, tapered bow, raised port cockpit and
 // unequal outboard containers. No disc hull, forked prow or gun fittings.
 p.prism('y',[[-1.5,-6.7],[.8,-6.7],[2.05,-4.35],[2.25,4.8],[.9,6.65],[-1.7,5.55],[-2.15,-3.65]],1.05,2.9,c.ivory);
 p.prism('y',[[-1.8,-5.4],[.6,-5.9],[1.4,-3.85],[1.55,3.8],[-1.5,3.8]],2.9,3.35,c.moss);
 p.box(-1.25,1.35,.85,1.4,-5.0,5.45,c.slate,{bevel:.22,bucket:METAL});
 // Asymmetric tall port-side cab: faceted brow, three glazed front panels.
 p.prism('y',[[-4.15,-4.8],[-2.9,-6.45],[-1.45,-5.7],[-1.22,-3.25],[-3.96,-2.65]],1.6,3.8,c.moss);
 p.prism('z',[[-4.02,3.05],[-3.63,3.83],[-2.52,3.83],[-2.2,3.05]],-5.6,-4.28,c.glass);
 p.quad([-3.97,3.05,-5.605],[-2.23,3.05,-5.605],[-2.56,3.8,-5.605],[-3.59,3.8,-5.605],c.glass,{bucket:METAL,both:true});
 for(const x of [-3.65,-3.12,-2.59])p.box(x,x+.075,3.1,3.73,-5.64,-5.58,c.ivory,{bucket:METAL});
 p.box(-3.95,-2.17,2.9,3.03,-5.67,-5.54,c.copper);
 // Starboard freight rack with vertical cages, visibly unequal capacity.
 p.box(1.8,4.35,1.02,1.35,-3.4,4.65,c.slate,{bucket:METAL,bevel:.17});
 for(const [z0,z1,h,col] of [[-3.2,.65,3.05,0xa48358],[.86,4.38,2.58,0x768b75]]){
  p.box(2.08,4.2,1.44,h,z0,z1,col,{bevel:.24});
  for(const z of [z0+.25,z1-.26])p.box(2,4.3,1.35,h+.09,z-.11,z+.11,c.slate,{bucket:METAL});
  for(let z=z0+.65;z<z1-.25;z+=.8)p.box(4.22,4.31,1.63,h-.23,z,z+.3,c.copper);
 }
 // Distinct offset tall radiator and low stub engine, copper exhaust baffles.
 p.prism('x',[[2.1,1.1],[3.55,1.4],[4.55,4.2],[3.3,5.15],[2.08,4.9]],-2.15,-1.7,c.slate);
 for(let y=2.7;y<4.5;y+=.35)p.box(-2.24,-1.67,y,y+.11,2.05,4.9,c.copper,{bucket:METAL});
 p.prism('z',p.ngon(-1.65,2.02,1.2,8),4.7,6.7,c.metal,{bucket:METAL});
 p.prism('z',p.ngon(-1.65,2.02,.77,8),6.7,6.85,c.signal,{bucket:GLOW});
 p.prism('z',p.ngon(.55,1.78,.79,8),4.9,6.7,c.metal,{bucket:METAL});
 p.prism('z',p.ngon(.55,1.78,.51,8),6.7,6.85,c.signal,{bucket:GLOW});
 // Cargo tie rails, inspection hatches, work lamps, fold-down feet.
 for(const z of [-3,-.6,1.8,4.0]){
  p.box(-1.95,-1.83,1.65,2.47,z-.65,z+.55,c.slate,{bucket:METAL,bevel:.05});
  p.box(-1.98,-1.92,1.98,2.08,z-.48,z+.35,c.copper);
 }
 for(const [x,z] of [[-2.7,-3.8],[1.55,-3.75],[-1.9,3.65],[2.8,3.4]]){
  p.box(x-.14,x+.14,.18,1.17,z-.14,z+.14,c.metal,{bucket:METAL});
  p.box(x-.48,x+.48,0,.19,z-.4,z+.4,c.slate,{bevel:.06});
 }
 for(const [x,z] of [[-3.75,-4.8],[1.75,-4.5],[4.15,.2],[2.1,4.7]])p.box(x-.08,x+.08,2.3,2.44,z-.12,z+.12,c.light,{bucket:GLOW});
 // Hand-painted irregular copper service stripe and staggered ivory panel caps.
 p.box(-1.55,.45,3.36,3.39,-4.75,-4.46,c.copper);
 p.box(-1.2,.8,3.36,3.39,-4.18,-4.02,c.copper);
 for(let z=-1.2;z<3.4;z+=1.05)p.box(-1.28,.45,3.36,3.4,z,z+.48,z%2?0x9a9a81:0xaeb09a,{bevel:.03});
 if(tier>0){
  // Cinder's complete simultaneous freighter-and-two-person vignette must
  // stay within the original 7,500 triangle / 224 KiB / 13 draw guard.
  // Keep the original complete hull, not a lower-fidelity proxy or culled
  // actor; use surface-attached extruded ribs with only their buried faces
  // omitted. Large readable shapes matter more than microscopic bevels.
  for(const [z0,z1,h] of [[-3.2,.65,3.05],[.86,4.38,2.58]]){
   for(const z of [z0+.48,z1-.48]){
    p.box(4.19,4.335,1.64,h-.22,z-.085,z+.085,c.slate,{bucket:METAL,open:['-x']});
    p.box(4.21,4.34,1.80,1.98,z-.15,z+.15,c.ivory,{open:['-x']});
   }
   // Broad physical straps over the loaded panel roof; feet intersect the
   // original sheet, so there is no unnecessary hidden bottom surface.
   for(const z of [z0+.24,z1-.24])p.box(2.24,4.13,h-.025,h+.045,z-.075,z+.075,c.metal,{bucket:METAL,open:['-y']});
  }
  for(const z of [-4.2,-.8,2.6])p.box(-1.35,-.72,3.35,3.44,z,z+.36,c.slate,{bucket:METAL,open:['-y']});
  // Front-facing window perimeter, not a new material or changed canopy.
  p.box(-3.95,-2.2,3.05,3.13,-5.66,-5.585,c.metal,{bucket:METAL,open:['+z']});
  if(tier>1){
   // High adds genuine repeated frame ribs over both unequal cargo panels.
   // Their copper foot and silver face remain visually readable at the
   // same ordinary close view, with the exact existing collision envelope.
   for(const [z0,z1,h] of [[-3.2,.65,3.05],[.86,4.38,2.58]]){
    for(let z=z0+.85;z<z1-.72;z+=.62){
     p.box(4.19,4.34,1.63,h-.22,z-.052,z+.052,c.metal,{bucket:METAL,open:['-x']});
     // Flush-colored fastening face on the physical rib (not a floating
     // texture plane), two triangles instead of a full hidden bolt cube.
     p.quad([4.341,1.74,z-.049],[4.341,1.89,z-.049],[4.341,1.89,z+.049],[4.341,1.74,z+.049],c.copper);
    }
    p.box(4.19,4.34,h-.36,h-.30,z0+.32,z1-.32,c.slate,{bucket:METAL,open:['-x']});
   }
   for(const z of [-2.5,.9])p.box(-1.31,-.75,3.35,3.44,z,z+.36,c.copper,{open:['-y']});
   p.box(-3.66,-2.51,3.72,3.81,-5.64,-5.58,c.metal,{bucket:METAL,open:['+z']});
  }
 }

 return w.encode();
}

const ball=new T.SphereGeometry(.5,10,7),small=new T.SphereGeometry(.5,6,4),cube=new T.BoxGeometry(1,1,1);
const tube=new T.CylinderGeometry(.35,.5,1,8),cone=new T.ConeGeometry(.5,1,7);
function cast(id,title,alien){
 const m=make(title,{shortColour:true}),r=m.group(id),hip=m.group('hips',[0,.79,0],r),head=m.group('head',[0,.62,0],hip),
   aL=m.group('left arm',[.225,.44,0],hip),aR=m.group('right arm',[-.225,.44,0],hip);
 const put=(n,g,p,s,c,o)=>m.add(n,g,...p,...s,c,o);
 const c=alien?{skin:0x55817c,coat:0x9b7348,hair:0xd8d1ad,boots:0x263c3d,leg:0x3f4b4e,trim:0x29494a,eyes:0xffbc65,accent:0x71b9aa}:
 {skin:0x99694c,coat:0x2d5476,hair:0x352a3a,boots:0x2d394b,leg:0x9e805a,trim:0x36535b,eyes:0x9fbdc5,accent:0xb36f5b};
 const BW=alien?1.22:1;
 for(const side of [-1,1]){
  const x=side*.105*BW;
  put(r,tube,[x,.43,0],[.17*BW,.58,.18],c.leg);
  put(r,tube,[x,.16,0],[.14*BW,.22,.16],c.boots);
  put(r,ball,[x,.07,.073],[.17*BW,.14,.29],c.boots);
  put(r,cube,[x,.026,.065],[.17*BW,.035,.25],c.trim);
  put(r,cube,[x,.42,.083],[.12*BW,.14,.032],side<0?c.trim:c.coat);
 }
 put(hip,ball,[0,.29,0],[.45*BW,.58,.32],c.coat);
 put(hip,ball,[0,.08,0],[.36*BW,.2,.31],c.leg);
 put(hip,cube,[0,.08,.137],[.35*BW,.055,.035],c.trim);
 put(hip,cube,[0,.08,.158],[.06,.066,.03],c.accent);
 for(const s of [-1,1]){
  put(hip,ball,[s*.17*BW,.45,0],[.19,.16,.18],c.trim);
  put(hip,cube,[s*.12*BW,.24,.162],[.15,.18,.035],alien?0x786049:0x436680);
  put(hip,cube,[s*.12*BW,.33,.183],[.13,.027,.02],c.accent);
 }
 // Mechanic's folded bib and tool loops; pilot's offset flight jacket collar.
 put(hip,cube,[alien?0:-.08,.39,.16],[alien?.21:.135,.2,.048],alien?0x725438:0x8594a3,{rz:alien?0:-.3});
 put(hip,cube,[.14*BW,.04,.16],[.095,.16,.08],c.trim);
 for(let i=0;i<3;i++)put(hip,cube,[.105*BW+i*.033,.136,.208],[.017,.14,.025],i===1?c.accent:0xaeb2a9,{rz:.08*i});
 put(hip,tube,[0,.548,0],[.14,.085,.125],c.trim);
 for(const [n,s] of [[aL,1],[aR,-1]]){
  put(n,ball,[s*.025,-.12,.01],[.15*BW,.29,.17],c.coat,{rz:s*.12});
  put(n,tube,[s*.05,-.31,.015],[.12*BW,.23,.13],c.trim,{rz:s*.12});
  put(n,ball,[s*.075,-.465,.018],[.115*BW,.17,.13],c.skin);
  put(n,cube,[s*.052,-.38,.07],[.10,.075,.038],c.accent);
 }
 put(head,tube,[0,-.065,0],[.12,.15,.12],c.skin);
 put(head,ball,[0,.065,0],[alien?.28:.214,alien?.29:.24,.23],c.skin);
 put(head,ball,[0,.0,.043],[alien?.21:.16,.13,.16],c.skin);
 for(const s of [-1,1]){
  put(head,small,[s*.048,.085,.105],[.052,.037,.029],alien?0x182b2b:0xc6b8a1);
  put(head,small,[s*.047,.084,.12],[.023,.026,.014],c.eyes);
  put(head,small,[s*.047,.084,.126],[.011,.012,.007],0x172626);
  put(head,cube,[s*.05,.113,.119],[.055,.016,.016],alien?0x436460:c.hair,{rz:s*.12});
 }
 put(head,small,[0,.054,.13],[alien?.065:.043,.05,.047],alien?0x38615e:c.skin);
 put(head,cube,[0,-.018,.126],[alien?.065:.058,.015,.013],0x453f3f);
 if(alien){
  // Shaggy pale cheek and crown tufts with a visible teal face, asymmetrical
  // ventilated ear fins and a copper repair headset, not a fur-covered clone.
  for(const s of [-1,1]){
   put(head,ball,[s*.135,.075,-.018],[.105,.19,.145],c.hair);
   for(let j=0;j<5;j++){
    put(head,cone,[s*(.12+j*.006),.105-j*.04,.033-j*.013],[.075,.11,.086],j%2?0xbcbca0:0xe1d8b6,{rz:s*(.52+j*.19)+Math.PI});
   }
   put(head,cone,[s*.16,.154,-.01],[.074,.15,.07],c.skin,{rz:-s*1.12});
  }
  for(let j=0;j<7;j++){
   const a=j/6*Math.PI*1.35+.2;put(head,cone,[Math.cos(a)*.105,.195+.025*Math.sin(a),-.035+Math.sin(a)*.072],[.086,.16,.09],j%2?0xbdbb9e:c.hair,{rz:-Math.cos(a)*.7,rx:.2+Math.sin(a)*.35});
  }
  put(head,small,[-.15,.09,-.006],[.065,.094,.08],0x9c6947);
  put(head,cube,[-.117,.045,.103],[.026,.018,.14],c.trim,{ry:-.28});
 }else{
  // Original asymmetric cropped violet-black hair and a blue flight scarf.
  put(head,ball,[0,.163,-.035],[.225,.13,.198],c.hair);
  for(let j=0;j<5;j++)put(head,ball,[-.07+j*.034,.155,.063-j*.009],[.056,.09,.064],c.hair,{rz:-.42});
  put(head,small,[.102,.064,-.009],[.036,.075,.047],c.skin);
  put(head,small,[-.104,.065,-.009],[.036,.075,.047],c.skin);
  put(head,cube,[.106,.022,.012],[.015,.037,.017],c.accent);
  put(hip,cube,[.033,.49,.148],[.12,.095,.037],0xac6072,{rz:.26});
 }
 const idle=alien?[[0,0,0],[.04,.06,.025],[0,0,0]]:[[0,0,0],[-.035,-.05,-.025],[0,0,0]];
 m.clips.push({name:'Idle',times:[0,1.35,2.7],tracks:[[head,'rotation',idle],[aL,'rotation',[[0,0,.04],[alien?-.16:-.04,0,.07],[0,0,.04]]],[aR,'rotation',[[0,0,-.04],[alien?-.24:-.08,0,-.09],[0,0,-.04]]]]});
 m.clips.push({name:'Consult',times:[0,.6,1.2,2.4],tracks:[[head,'rotation',[[0,0,0],[.08,-.16,.02],[.09,-.1,.03],[0,0,0]]],[aR,'rotation',[[0,0,0],[-.4,0,-.1],[-.65,0,-.15],[0,0,0]]]]});
 return m.encode();
}
output('ships/crooked-lantern',lantern());
for(const [tier,label] of [[1,'medium'],[2,'high']])output('ships/crooked-lantern-'+label,lantern(tier));
output('characters/sefna-arel',cast('sefna-arel','Sefna Arel, dock mechanic',true));
output('characters/ilan-oss',cast('ilan-oss','Ilan Oss, independent courier',false));
