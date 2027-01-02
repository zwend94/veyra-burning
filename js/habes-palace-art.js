// Original Marrowlight Exchange exterior, part of the shared streamed
// facility Kit. Station collision remains the original conservative envelope;
// the small exterior bevels are away from pedestrian/docking spaces.
// The palace is now a faceted terraced crown with a rhythm of framed gallery
// bays, rather than three undressed rectangular masses and long light strips.
const IV=0xe6dcc4,IV2=0xcac1ad,BR=0xc39a4e,JD=0x2c6e62,JL=0x86e8cc,DARK=0x182f2e;
const O={flat:true};
function terrace(K,x,y,z,w,h,d,cut,color){
 const a=w/2,b=d/2,c=cut;
 K.plate([[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]],y,h,color,{x,z,...O});
}
function crown(K,solid,y,z,w,d,cut,windows,spacing,windowWidth,windowHeight){
 solid(0,y,z,w,18,d);
 terrace(K,0,y,z,w,18,d,cut,IV);
 terrace(K,0,y+9.6,z,w+4,1.4,d+4,cut+1,BR);
 // Projecting broad waist and structural side bays stay within the original
 // roof eave. Recessed dark frames stop glass from looking like bare glyphs.
 const front=z+d/2;
 for(let n=-(windows-1)/2;n<=(windows-1)/2;n++){
  const x=n*spacing;
  K.box(x,y,front-.08,windowWidth+1.2,windowHeight+1.5,.42,DARK,O);
  K.box(x,y,front+.32,windowWidth,windowHeight,.34,JL,{glow:1.4});
  for(const s of [-1,1])K.box(x+s*(windowWidth*.5+.37),y,front+.24,.64,windowHeight+1.8,.44,BR,O);
  K.taper(x,y+windowHeight*.5+.85,front+.10,windowWidth+1.42,1.15,.65,.70,.78,IV2,O);
 }
 for(const s of [-1,1]){
  K.box(s*(w/2-.1),y-5.7,z,.61,1.35,d-cut*3,BR,O);
  K.box(s*(w/2-.12),y+5.8,z,.68,.9,d-cut*3,IV2,O);
  for(let i=0;i<6;i++)K.taper(s*(w/2-.05),y,z+(i-2.5)*(d-cut*4)/6,.82,10.5,3.3,.72,.7,IV2,O);
 }
}
export function dressMarrowlightExterior(K,solid){
 crown(K,solid,62,-60,96,150,4.5,9,10.5,7,7);
 crown(K,solid,80,-70,60,90,3.2,9,6.5,4.5,6);
 // Original central crown spire and associated coarse collision.
 K.cyl(0,118,-70,9,12,58,IV,{seg:16,flat:true});
 K.cyl(0,152,-70,.6,11,12,JD,{seg:16,flat:true});
 K.cyl(0,166,-70,.2,.9,16,BR,{seg:6,flat:true});
 solid(0,123.5,-70,24,69,24);
 for(const s of [-1,1]){
  solid(s*87,0,-50,16,34,190);
  terrace(K,s*87,0,-50,16,34,190,2,IV);
  terrace(K,s*87,17.6,-50,18,1.2,192,2.5,BR);
  // Ten framed gallery elevations in place of the single long bright strip.
  for(let i=0;i<10;i++){
   const z=-126.5+i*17;
   K.box(s*95.12,0,z,.32,9.2,15.7,DARK,O);
   K.box(s*95.3,0,z,.4,6.6,13.6,JL,{glow:1.3});
   K.box(s*95.12,5,z,.56,1.4,15.8,BR,O);
   K.box(s*95.12,-5,z,.56,1.4,15.8,IV2,O);
  }
  for(let i=0;i<=10;i++)K.taper(s*95.12,0,-135+i*17,.56,28,1.1,.72,.64,IV2,O);
  for(const z of [-140,40]){
   K.cyl(s*87,48,z,7,8,62,IV,{seg:12,flat:true});
   K.cyl(s*87,84,z,.4,8,12,JD,{seg:12,flat:true});
   for(const y of [30,50,66])K.cyl(s*87,y,z,8.4,8.4,1.2,BR,{seg:12,flat:true});
   solid(s*87,53.5,z,16,73,16);
  }
 }
}
