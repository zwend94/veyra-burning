// Original, authored native flight/aircar hulls. Every shell is tailored to
// its existing manufacturer/role and gameplay envelope. No extra materials,
// textures, asynchronous loads, scene nodes, physics, or functional fittings.
// Opt-in quality is passed by buildShip as q=0/1/2; before that hook medium
// is the safe deterministic default. All tiers retain the same major shapes.
const quality = q => Math.max(0,Math.min(2,Number.isFinite(q)?Math.trunc(q):1));
const FLAT={flat:true}, GLASS=0x193c4c, METAL=0x68757e, SEAM=0x252b32,
      LIGHT=0xffe4b8, RED=0xef5650, GREEN=0x48db9a;
const S=[-1,1];
export const TIER_HULL_FIDELITY=Object.freeze(['vanguard','atlas','phantom','meridian','viper','sovereign','leviathan','spectre','regent','tempest']);
export function mountTierBuilders(build,{hull,nozzle,skid,GL,BK,LAMP,C}){
 const coat=(k,x,y,z,w,h,d,c,tx=.72,tz=.8)=>k.taper(x,y,z,w,h,d,tx,tz,c,FLAT);
 const line=(k,x,y,z,w,h,d,c)=>k.box(x,y,z,w,h,d,c,FLAT);
 const light=(k,x,y,z,w,h,d,c=LIGHT)=>k.box(x,y,z,w,h,d,c,{glow:1.3});
 // A recessed service grille gives direction to the surface without a texture.
 const grille=(k,x,y,z,w,depth,n,c)=>{
  line(k,x,y,z,w,.075,depth,SEAM);
  const step=depth/(n+1);for(let i=1;i<=n;i++)line(k,x,y+.055,z-depth/2+i*step,w*.88,.04,.06,c);
 };
 const rail=(k,x,y,z,w,l,c)=>coat(k,x,y,z,w,.08,l,c,.72,.92);
 const frame=(k,x,y,z,w,l,c)=>line(k,x,y,z,w,.045,l,c);
 const nav=(k,s,x,y,z)=>light(k,s*x,y,z,.12,.09,.14,s<0?RED:GREEN);
 // Small non-functional panels are batched with the shell. Separate levels
 // select panels before allocation, not hidden meshes after building.
 const hatch=(k,x,y,z,w,d,c)=>{coat(k,x,y,z,w,.08,d,SEAM,.82,.88);coat(k,x,y+.05,z,w*.82,.035,d*.8,c,.88,.92);};
 const door=(k,s,x,y,z,h,d,c)=>{
  line(k,s*x,y,z,.065,h,d,SEAM);
  line(k,s*(x+.032),y,z,.065,h*.86,d*.87,c);
  line(k,s*(x+.065),y+h*.19,z+d*.24,.06,.065,d*.14,METAL);
 };
 // Distinct forward-leaning "Vanguard" shell; shadowed shoulders, faceted
 // belly and stepped wing construction rather than one flat wing polygon.
 build.vanguard=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  const body=[[-6.5,.13,.35,-.18],[-5.62,.48,.48,-.37],[-4,1.05,.66,-.63],[-2.05,1.33,.85,-.79],[.1,1.55,1.02,-.85],[2.42,1.51,.92,-.8],[4.45,1.3,.62,-.65],[5.7,.8,.42,-.38]];
  hull(k,0,body,A);
  hull(k,0,[[-3.2,.28,.5,.2],[-2.42,.54,1.16,.5],[-1.7,.69,1.4,.5],[.1,.64,1.35,.61],[1.15,.36,.74,.56]],GL);
  frame(k,0,1.405,-.82,.045,1.55,A);frame(k,0,1.41,-1.7,.78,.1,D);
  for(const s of S){
   k.plate([[s*1.2,-3],[s*5.8,-4.9],[s*6.5,-1.1],[s*3.2,4.8],[s*1.2,4.6]],.14,.42,B);
   // Thicker alloy leading shoulder with two independently shaped plates.
   k.plate([[s*1.43,-2.73],[s*4.42,-3.82],[s*5.48,-4.11],[s*4.85,-2.05],[s*2.72,-.3],[s*1.45,-.7]],.41,.12,A);
   k.plate([[s*3.7,-2.5],[s*5.53,-4.03],[s*6.05,-1.2],[s*5.52,.18]],.39,.08,E);
   k.plate([[s*1.5,1.35],[s*3.0,.88],[s*4.8,1.13],[s*3.2,4.18],[s*1.5,4.0]],.414,.095,A);
   hull(k,s*3.35,[[-2,.25,.22,-.3],[-.9,.46,.38,-.49],[.7,.71,.62,-.67],[3.75,.73,.68,-.69],[4.4,.71,.62,-.64],[5.65,.55,.48,-.42]],D);
   rail(k,s*3.35,.71,1.72,.65,2.8,B);
   nozzle(k,s*3.35,0,5.65,.52,C.engine);k.box(s*3.8,.05,-4.6,.30,.32,1.4,D);
   skid(k,s*1.65,-.72,2.2,-2.35,1.05);nav(k,s,6.02,.26,-1.9);
   if(q>=1){
    grille(k,s*3.35,.74,2.7,.64,1.32,q===2?7:4,METAL);
    hatch(k,s*2.48,.56,-1.1,.72,.95,D);
    k.plate([[s*2.1,2.0],[s*2.62,1.56],[s*3.0,2.42],[s*2.28,3.45]],.54,.09,E);
   }
   if(q===2){
    for(let i=0;i<3;i++)rail(k,s*(1.88+i*.38),.45,-2.08+i*.21,.11,1.2,METAL);
    hatch(k,s*3.94,.52,-2.14,.54,.72,D);hatch(k,s*1.99,.52,2.96,.43,.53,SEAM);
    line(k,s*1.34,-.68,.3,.1,.11,1.6,METAL);
   }
  }
  skid(k,0,-.5,-3.5,-2.35,1.25);rail(k,0,.85,3.22,.52,2.15,E);
  if(q>=1)grille(k,0,.92,3.16,.34,1.25,q===2?6:3,SEAM);
 };
 // Atlas is an honest box-freighter: recessed cargocase joints, bevelled
 // modules and a central load frame. Its broad freight silhouette is retained.
 build.atlas=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-6.4,.55,.50,-.65],[-5.75,1.05,1.05,-.91],[-4.8,1.5,1.35,-1.1],[-1.8,1.8,1.9,-1.1],[1.65,1.8,1.45,-1.1],[4.9,1.8,1.15,-1.1],[6,.9,.7,-.8]],A);
  hull(k,0,[[-5.9,.25,.75,.35],[-5.25,.72,1.55,.7],[-4.8,1.05,1.85,.75],[-3.5,1.05,1.88,.75],[-2.5,.8,1.3,.75]],GL);
  frame(k,0,1.91,-4.03,.06,1.45,D);frame(k,0,1.91,-3.65,1.32,.09,D);
  for(const s of S){
   // Four major edge rails and three physically separate cases. Each case
   // is a fitted chamfered shell, not a sticker on the original cuboid.
   line(k,s*4.45,-1.07,-1,3.06,.28,7.42,D);
   for(let i=0;i<3;i++){
    const z=-3.42+i*2.42,x=s*4.45;
    hull(k,x,[[z-1.16,1.33,1.08,-1.02],[z-1.06,1.51,1.32,-1.12],[z+1.06,1.51,1.32,-1.12],[z+1.16,1.34,1.08,-1.02]],B);
    coat(k,x,1.42,z,2.42,.17,1.92,A,.89,.86);
    rail(k,x-s*.68,1.54,z,.18,1.91,E);rail(k,x+s*.68,1.54,z,.18,1.91,D);
    door(k,s,5.96,.03,z,1.1,1.45,0x505e63);
    if(q>=1){
     for(const zz of [z-.8,z+.81])line(k,x,1.56,zz,2.06,.055,.09,METAL);
     hatch(k,x,1.56,z,.7,.78,D);
    }
    if(q===2){
     for(const dz of [-.56,-.18,.2,.58])line(k,s*6.06,-.41,z+dz,.055,.58,.12,METAL);
     light(k,s*6,.53,z+.65,.07,.1,.15,C.window);
    }
   }
   hull(k,s*2.8,[[-3.25,.7,.35,-.24],[-2.5,1.38,.43,-.24],[-1.9,.77,.3,-.21]],D);
   hull(k,s*2.8,[[1.38,.7,.35,-.24],[2,1.38,.43,-.24],[2.62,.77,.3,-.21]],D);
   hull(k,s*4.4,[[2.8,.65,.72,-.7],[3.7,.82,.83,-.8],[5.4,.86,.82,-.85],[6.5,.68,.64,-.65]],D);
   if(q>=1)grille(k,s*4.4,.87,4.79,.9,1.35,q===2?7:4,METAL);
   nozzle(k,s*4.4,-.05,6.5,.76,C.engine);
   skid(k,s*3.9,-1.27,-2.4,-2.9,1.35);skid(k,s*3.9,-1.27,3.1,-2.9,1.35);
   nav(k,s,5.88,.72,2.25);
  }
  nozzle(k,0,.2,5.95,.55,C.engine);light(k,0,.52,-6.15,.75,.12,.14,LAMP);
  hatch(k,0,1.55,.32,1.42,1.7,D);if(q>=1)grille(k,0,1.52,2.53,1.32,1.5,q===2?7:4,METAL);
 };
 // Phantom keeps its slim twin-pod sports profile with uninterrupted
 // arc-shaped shoulders and a contrasting recessed centre fairing.
 build.phantom=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-6.7,.07,.08,-.12],[-5.65,.25,.2,-.21],[-4.5,.44,.30,-.26],[-2.5,.6,.46,-.38],[-1.7,.72,.58,-.43],[.6,.73,.58,-.45],[1.6,.7,.55,-.45],[4.8,.41,.31,-.3]],A);
  hull(k,0,[[-2.8,.16,.4,.24],[-2.1,.38,.85,.27],[-1.5,.56,1.0,.3],[.1,.5,.84,.34],[1.0,.3,.54,.3]],GL);
  frame(k,0,1.015,-1.48,.052,1.32,D);
  for(const s of S){
   hull(k,s*1.7,[[-3.7,.15,.22,-.25],[-2.35,.39,.31,-.4],[-1.3,.48,.37,-.51],[.7,.56,.45,-.48],[3.6,.62,.52,-.52],[5.45,.49,.46,-.48]],B);
   k.plate([[s*.65,-1.8],[s*2.1,-3.0],[s*4.9,1.8],[s*3.0,2.6],[s*1.0,1.1]],-.08,.16,E);
   k.plate([[s*1.95,-2.55],[s*4.4,1.65],[s*3.0,2.22],[s*1.52,.75]],.055,.1,A);
   k.plate([[s*2.57,-.88],[s*4.55,1.52],[s*3.02,1.88],[s*2.45,.12]],.12,.06,D);
   hull(k,s*1.7,[[-1.7,.2,.39,.31],[.28,.47,.62,.38],[3.7,.37,.62,.43],[4.15,.24,.5,.4]],A);
   k.tor(s*1.7,0,4.3,.67,.07,D,{seg:12,rs:5});nozzle(k,s*1.7,0,5.45,.52,C.engine);
   skid(k,s*1.7,-.5,2.25,-2.05,1.0);nav(k,s,4.65,.08,1.68);
   if(q>=1){
    grille(k,s*1.7,.67,2.6,.61,1.15,q===2?7:4,SEAM);
    rail(k,s*1.7,.55,-.7,.16,1.28,E);
   }
   if(q===2){
    k.tor(s*1.7,0,4.58,.653,.045,METAL,{seg:14,rs:4});
    hatch(k,s*1.7,.65,1.59,.48,.44,D);
    line(k,s*2.63,.15,-.43,.08,.05,.58,METAL,{ry:s*.4});
   }
  }
  skid(k,0,-.35,-3.4,-2.05,1.05);rail(k,0,.59,2.34,.31,1.6,B);
 };
 // Meridian: enclosed two-pod commuter; continuous beltline, glasshouse
 // divided by actual frames, sculpted fenders and restrained service lamps.
 build.meridian=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-3.15,.58,.07,-.30],[-2.83,.83,.17,-.48],[-2.2,1.12,.3,-.65],[-.8,1.18,.37,-.65],[1.9,1.18,.34,-.64],[2.63,.98,.25,-.57],[3,.77,.16,-.45]],A);
  hull(k,0,[[-1.65,.7,.43,.25],[-1.25,.85,.85,.3],[-.85,1.0,1.22,.3],[1.0,.94,1.23,.3],[1.45,.82,.81,.32],[1.7,.65,.52,.33]],GL);
  hull(k,0,[[-1.1,.69,1.24,1.17],[-.61,.79,1.31,1.2],[.91,.8,1.31,1.2],[1.28,.78,1.24,1.16]],B);
  for(const s of S){
   hull(k,s*1.12,[[-2.4,.18,-.05,-.47],[-1.56,.23,.04,-.62],[.3,.32,.12,-.68],[1.96,.28,.1,-.62],[2.75,.22,-.05,-.5]],D);
   k.plate([[s*.73,-2.78],[s*1.19,-2.16],[s*1.38,-.69],[s*1.12,1.67],[s*.85,1.96]],.29,.11,B);
   rail(k,s*1.12,.36,0,.12,3.12,E);
   light(k,s*.77,.12,-2.82,.42,.15,.12,LAMP);light(k,s*.73,.12,2.8,.3,.1,.08,RED);
   nozzle(k,s*.78,0,2.95,.25,C.engine,10);
   door(k,s,1.12,.05,.17,.44,1.58,B);
   k.box(s*.92,.78,.14,.07,.74,.09,D);
   if(q>=1){
    hatch(k,s*.65,.43,-1.94,.36,.5,D);
    grille(k,s*.67,.35,2.09,.47,.45,q===2?4:2,SEAM);
    k.plate([[s*.98,-1.73],[s*1.16,-1.08],[s*.94,-.7],[s*.82,-1.2]],.42,.08,A);
   }
   if(q===2){
    rail(k,s*.98,.42,.68,.08,1.04,METAL);
    frame(k,s*.96,.35,.88,.06,.3,E);
    line(k,s*1.09,-.23,1.26,.08,.13,.62,METAL);
   }
  }
  k.box(0,-.8,.10,1.6,.12,2.5,D);hatch(k,0,.35,2.3,.79,.7,A);
 };
 // Viper: light street-bike with sculpted saddle, curved (faceted shell)
 // nose and visible twin drive housings; never changes the single-rider pose.
 build.viper=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-2.15,.12,.4,-.13],[-1.76,.26,.57,-.22],[-1.15,.34,.63,-.34],[-.36,.37,.51,-.34],[.2,.37,.46,-.34],[1.08,.31,.44,-.29],[1.65,.28,.41,-.25]],A);
  hull(k,0,[[-.32,.16,.65,.49],[.02,.26,.68,.49],[.78,.26,.61,.48],[1.11,.16,.55,.48]],D);
  hull(k,0,[[-1.46,.15,.7,.48],[-1.18,.28,.77,.48],[-.73,.27,.68,.49]],B);
  k.plate([[-.24,-1.16],[.24,-1.16],[.19,-.75],[-.19,-.75]],.775,.055,GLASS);
  for(const s of S){
   hull(k,s*.42,[[-1.2,.12,.08,-.25],[-.55,.22,.15,-.34],[.55,.27,.2,-.38],[1.5,.24,.15,-.33],[1.85,.19,.15,-.23]],D);
   k.plate([[s*.22,-1.3],[s*.76,-.7],[s*.62,.75],[s*.26,.4]],.08,.10,E);
   hull(k,s*.42,[[-.91,.12,.25,.12],[-.49,.22,.34,.18],[.55,.2,.34,.18],[.87,.13,.28,.16]],B);
   nozzle(k,s*.42,0,1.85,.19,C.engine,10);
   k.box(s*.34,.78,-.62,.12,.08,.36,B);k.box(s*.54,-.23,.55,.26,.07,.5,D);
   if(q>=1)grille(k,s*.44,.39,.02,.28,.68,q===2?5:3,SEAM);
   if(q===2){hatch(k,s*.45,.36,.63,.18,.27,METAL);line(k,s*.48,-.17,.29,.06,.09,.44,E);}
  }
  k.box(0,-.66,.15,.48,.08,1.7,D);light(k,0,.33,-2.02,.22,.12,.06,LAMP);
 };
 // Sovereign: thick long-range service hull. Layered articulated armor panels
 // preserve blunt, broad silhouette and four visible drive apertures.
 build.sovereign=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-7,.3,.38,-.34],[-6.05,.73,.67,-.58],[-3.9,1.6,.9,-.95],[-1.1,1.95,1.09,-1.03],[1.9,2.1,1.15,-1.08],[4.15,1.84,.94,-.93],[6,1.3,.65,-.6]],A);
  hull(k,0,[[-3.6,.35,.6,.35],[-2.64,.63,1.3,.56],[-1.5,.85,1.65,.65],[1,.8,1.56,.65],[2,.44,.93,.58]],GL);
  frame(k,0,1.67,-.9,.06,1.35,A);frame(k,0,1.65,.18,1.06,.09,D);
  for(const s of S){
   k.plate([[s*1.5,-3.8],[s*7.2,-1.2],[s*7.5,2.7],[s*4.1,5.6],[s*2,4.8]],.08,.55,B);
   // Interlocking polygon plates follow the swept wing, with real shoulder mass.
   k.plate([[s*1.8,-3.5],[s*5.59,-1.85],[s*4.5,-.38],[s*2.45,-.6]],.45,.19,A);
   k.plate([[s*4.78,-.7],[s*6.96,-.93],[s*7.17,1.36],[s*5.65,1.84],[s*4.21,.73]],.47,.22,A);
   k.plate([[s*5.66,2.08],[s*7.18,1.76],[s*7.23,2.49],[s*4.23,5.22],[s*3.4,4.42]],.43,.16,A);
   hull(k,s*4.1,[[-1.4,.35,.38,-.5],[.1,.63,.58,-.71],[2,.88,.77,-.8],[4.1,.83,.79,-.8],[5.6,.65,.63,-.7]],D);
   hull(k,s*2.3,[[2,.4,.3,-.45],[3.45,.53,.51,-.58],[6.1,.45,.48,-.4]],D);
   k.wedge(s*4.6,.65,2.2,.35,1.4,2.6,.6,.7,E,{dy:.4});
   rail(k,s*4.1,.88,2.8,.9,1.76,B);
   nozzle(k,s*4.1,0,5.6,.65,C.engine);nozzle(k,s*2.3,0,6.1,.45,C.engine);
   skid(k,s*2.4,-.9,3.3,-2.7,1.2);nav(k,s,7.23,.3,2.51);
   if(q>=1){
    grille(k,s*4.1,.94,3.75,.88,1.05,q===2?6:3,METAL);
    hatch(k,s*2.7,.63,-1.73,.8,.7,D);hatch(k,s*5.2,.68,1.21,.86,.88,D);
   }
   if(q===2){
    for(let i=0;i<3;i++)rail(k,s*(5.74+i*.3),.67,.54+i*.12,.09,.63,E);
    hatch(k,s*3.17,.73,3.23,.62,.47,METAL);line(k,s*2.32,-.86,1.88,.15,.14,.95,SEAM);
   }
  }
  skid(k,0,-.75,-4.1,-2.7,1.4);
  rail(k,0,1.12,3.9,.79,1.42,E);
  if(q>=1)grille(k,0,1.17,3.66,.58,1,q===2?6:3,METAL);
 };
 // Leviathan: original heavy trade barge, six shaped modular freight cases,
 // skeletal dark load frame, asymmetric service cues and a high watch cabin.
 build.leviathan=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-7.8,.48,.45,-.42],[-6.75,.93,1.44,-.66],[-5.7,1.28,1.7,-.85],[-2.5,1.5,1.1,-.95],[1.4,1.76,1.28,-.95],[6.4,1.8,1.3,-.95],[7.8,.85,.65,-.7]],A);
  hull(k,0,[[-7.65,.36,.6,.3],[-6.74,.79,1.67,.66],[-5.8,1.02,1.95,.78],[-3.9,1.2,1.9,.78]],GL);
  hull(k,0,[[-6.48,.61,1.88,1.77],[-5.6,.89,2.04,1.84],[-4.35,.89,2.04,1.84],[-3.94,.78,1.93,1.81]],A);
  for(const s of S){
   line(k,s*5.7,-1.19,-.26,3.15,.27,9.5,D);
   for(let i=0;i<3;i++){
    const z=-3.6+i*3.25,x=s*5.7;
    hull(k,x,[[z-1.37,1.24,1.1,-.97],[z-1.18,1.55,1.36,-1.22],[z+1.18,1.55,1.36,-1.22],[z+1.37,1.29,1.11,-.99]],B);
    coat(k,x,1.47,z,2.71,.2,2.46,A,.83,.9);
    rail(k,x-.86,1.61,z,.2,2.31,E);rail(k,x+.86,1.61,z,.2,2.31,D);
    hull(k,s*3.4,[[z-.38,1.31,.27,-.34],[z,1.39,.4,-.3],[z+.38,1.31,.27,-.34]],D);
    door(k,s,7.25,.09,z,1.24,1.66,0x516067);
    if(q>=1){
     hatch(k,x,1.62,z,.77,1.03,D);
     for(const dz of [-.95,.95])line(k,x,1.64,z+dz,2.0,.09,.13,SEAM);
    }
    if(q===2)for(let j=0;j<5;j++)line(k,s*7.34,-.6,z-.85+j*.39,.085,.49,.14,METAL);
   }
   hull(k,s*5.7,[[3.9,.78,.7,-.8],[4.75,.94,.87,-.92],[6.2,1.05,.85,-1],[7.2,.8,.75,-.82]],D);
   if(q>=1)grille(k,s*5.7,.91,6.01,1.32,.94,q===2?6:3,METAL);
   nozzle(k,s*5.7,0,7.2,.9,C.engine);
   for(const z of [-3.9,3.9])skid(k,s*4.8,-1.27,z,-3.4,1.5);
   nav(k,s,7.23,.35,3.28);light(k,s*2.05,.87,-2.34,.09,.14,.21,C.window);
  }
  nozzle(k,0,0,7.8,.72,C.engine);rail(k,0,1.32,3.22,1.12,2.24,E);
  if(q>=1)grille(k,0,1.39,3.67,.91,1.36,q===2?7:4,SEAM);
 };
 // Spectre: sprint craft, narrow cockpit and a swept manta-like single
 // paired wing. The light alloy outer trailing edge reads as a race surface.
 build.spectre=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-7.3,.06,.06,-.12],[-6.02,.17,.14,-.19],[-4.8,.28,.24,-.24],[-3.13,.47,.39,-.33],[-1.9,.58,.5,-.37],[.2,.74,.67,-.52],[2.3,.78,.77,-.67],[5.26,.87,.77,-.74],[6.25,.84,.77,-.74]],A);
  hull(k,0,[[-3.7,.15,.34,.19],[-2.75,.27,.67,.28],[-1.7,.48,.96,.32],[.1,.47,.92,.32],[.8,.32,.45,.32]],GL);
  frame(k,0,.99,-1.15,.055,1.4,SEAM);
  for(const s of S){
   k.plate([[s*.55,-2.8],[s*5.9,1.2],[s*4.65,3.8],[s*1.3,2.4]],-.16,.18,B);
   k.plate([[s*.67,-2.23],[s*4.62,.85],[s*3.35,2.76],[s*1.1,1.9]],.03,.14,A);
   k.plate([[s*2.5,.8],[s*5.9,1.2],[s*4.65,3.8],[s*3.2,2.55]],.03,.07,E);
   k.plate([[s*4.59,1.42],[s*5.73,1.31],[s*4.59,3.58],[s*4.12,3.21]],.095,.07,D);
   hull(k,s*.76,[[.8,.22,.42,.12],[2.3,.43,.77,.31],[4.65,.42,.7,.27],[5.2,.21,.54,.24]],D);
   skid(k,s*2.1,-.35,2.6,-2.15,1);nav(k,s,5.67,.05,1.34);
   if(q>=1){grille(k,s*.76,.81,3.1,.51,1.12,q===2?7:4,METAL);hatch(k,s*2.48,.17,.92,.5,.72,B);}
   if(q===2){rail(k,s*2.91,.15,2.5,.11,.63,METAL);hatch(k,s*1.45,.18,.37,.49,.45,D);}
  }
  k.tor(0,0,5.4,1.03,.14,D,{seg:18,rs:6});k.tor(0,0,5.75,1.08,.065,E,{seg:18,rs:5});nozzle(k,0,0,6.25,.84,C.engine);
  if(q===2)k.tor(0,0,5.57,1.1,.055,METAL,{seg:18,rs:5});
  skid(k,0,-.3,-4.1,-2.15,1);
 };
 // Regent: long executive car, full-length glazed cabin with side framing,
 // projecting haunches and muted metallic trim rather than just a longer skycar.
 build.regent=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-3.9,.53,.17,-.32],[-3.41,.94,.35,-.48],[-2.75,1.35,.48,-.7],[-.5,1.37,.54,-.73],[2.7,1.4,.51,-.8],[3.18,1.19,.38,-.67],[3.6,.85,.27,-.51]],A);
  hull(k,0,[[-2.6,.5,.52,.3],[-2.11,.89,1.02,.33],[-1.72,1.1,1.38,.35],[1.8,1.12,1.38,.35],[2.24,.86,.98,.35],[2.7,.6,.55,.35]],GL);
  hull(k,0,[[-2.02,.78,1.39,1.28],[-1.35,.93,1.52,1.34],[1.55,.95,1.52,1.34],[2.01,.79,1.4,1.29]],B);
  for(const s of S){
   hull(k,s*1.2,[[-2.7,.23,.02,-.55],[-1.18,.34,.16,-.73],[1.9,.4,.18,-.82],[3.5,.28,.09,-.55]],D);
   k.plate([[s*.91,-3.43],[s*1.3,-2.3],[s*1.53,.23],[s*1.4,2.49],[s*.97,2.71],[s*.79,1.85]],.54,.095,B);
   rail(k,s*1.25,.62,.04,.105,4.32,E);
   for(const z of [-.91,.98]){door(k,s,1.33,.1,z,.51,1.57,A);line(k,s*1.115,.998,z+.75,.085,.63,.1,D);}
   nozzle(k,s*1.2,0,3.5,.28,C.engine,10);light(k,s*.95,.22,-3.35,.53,.12,.09,LAMP);
   light(k,s*.91,.23,3.24,.34,.105,.09,RED);
   if(q>=1){
    hatch(k,s*.68,.56,-2.9,.47,.57,D);
    grille(k,s*.76,.56,2.56,.63,.47,q===2?4:2,METAL);
   }
   if(q===2){rail(k,s*1.34,.53,1.0,.075,1.21,METAL);hatch(k,s*.68,.56,1.98,.24,.33,E);}
  }
  k.box(0,-.8,.3,2,.14,3.3,D);hatch(k,0,.49,-3.05,.78,.62,A);
 };
 // Tempest's wide sprint-bike housing uses overlapping smooth shoulder
 // shells and thin dark channels; entirely different mass from Viper.
 build.tempest=(k,[A,B,E,D],_paint,q)=>{
  q=quality(q);
  hull(k,0,[[-2.6,.10,.30,-.15],[-2.03,.22,.53,-.26],[-1.15,.32,.7,-.35],[-.47,.38,.57,-.35],[.75,.38,.45,-.35],[1.52,.3,.43,-.31],[2,.27,.38,-.28]],A);
  hull(k,0,[[-.43,.18,.62,.48],[-.1,.28,.68,.49],[.87,.28,.65,.46],[1.03,.19,.56,.45]],D);
  hull(k,0,[[-1.56,.13,.69,.52],[-1.23,.27,.81,.53],[-.81,.29,.73,.54]],B);
  k.plate([[-.21,-1.25],[.21,-1.25],[.18,-.85],[-.18,-.85]],.819,.052,GLASS);
  for(const s of S){
   hull(k,s*.72,[[-1.9,.16,.15,-.23],[-1.24,.26,.21,-.31],[-.7,.34,.25,-.41],[.53,.38,.31,-.42],[1.4,.36,.33,-.42],[2.15,.24,.22,-.26]],D);
   k.plate([[s*.22,-1.4],[s*.95,-1.7],[s*.95,1.1],[s*.36,1.9]],.07,.12,E);
   hull(k,s*.72,[[-1.47,.16,.25,.12],[-.78,.32,.43,.18],[.45,.32,.42,.19],[1.42,.26,.38,.21]],B);
   k.box(s*.42,.78,-.68,.13,.08,.41,B);k.box(s*.71,-.32,.52,.26,.11,.55,D);
   nozzle(k,s*.72,0,2.15,.24,C.engine,10);
   if(q>=1){grille(k,s*.72,.48,.39,.36,1,q===2?7:4,SEAM);rail(k,s*.72,.47,-.77,.13,.55,A);}
   if(q===2){hatch(k,s*.72,.48,1.09,.3,.35,METAL);line(k,s*.76,-.24,-.12,.1,.1,.5,SEAM);}
  }
  k.box(0,-.68,.02,.55,.08,1.7,D);light(k,0,.26,-2.35,.21,.12,.08,LAMP);
 };
}
