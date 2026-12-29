// Additional original native art for the individually player-accessible
// legacy designs. Kestrel and Mule are intentionally out of this module.
// Does not alter traffic instances, stats, physics, controls, or equipment.
const qval=q=>Math.max(0,Math.min(2,Number.isFinite(q)?Math.trunc(q):1));
const F={flat:true}, S=[-1,1], SEAM=0x252a32, STEEL=0x7b8790, GLOSS=0x294c60,
      RED=0xd44d43, GREEN=0x52d49a, WARM=0xffdfac, WHITE=0xf4f4ef;
const panel=(k,x,y,z,w,h,d,c)=>k.taper(x,y,z,w,h,d,.84,.85,c,F);
const inset=(k,x,y,z,w,d,c)=>{panel(k,x,y,z,w,.065,d,SEAM);panel(k,x,y+.042,z,w*.82,.038,d*.82,c);};
const grille=(k,x,y,z,w,d,n,c=STEEL)=>{
 k.box(x,y,z,w,.055,d,SEAM,F);
 for(let i=1;i<=n;i++)k.box(x,y+.036,z-d/2+i*d/(n+1),w*.83,.04,.055,c,F);
};
const lamp=(k,x,y,z,w,h,d,c=WARM)=>k.box(x,y,z,w,h,d,c,{glow:1.2});
const nav=(k,s,x,y,z)=>lamp(k,s*x,y,z,.09,.08,.13,s<0?RED:GREEN);
export const LEGACY_SHIP_DETAIL_TYPES=Object.freeze(['stiletto','heron','skycar','wasp','finch']);
// Only ships.js should install these wrappers. No builder other than the
// listed original non-Mule player hulls is captured or changed.
export function mountLegacyFidelity(build,{hull,C}){
 const wrap=(id,detail)=>{
  const base=build[id];if(typeof base!=='function')throw Error('Missing legacy hull '+id);
  build[id]=(k,cols,paint,q)=>{base(k,cols,paint);detail(k,cols,qval(q),paint);};
 };
 wrap('finch',(k,_cols,q)=>{
  // Compact Kindling scout: an original layered airframe retaining the
  // existing aperture, single engine, fin, attach points and major bounds.
  const A=C.kinHull,T=C.kinTrim,D=C.dark;
  hull(k,0,[[-3.45,.09,.02,-.12],[-2.72,.36,.32,-.17],[-2.15,.52,.45,-.18],[-1.99,.46,.4,-.19]],T);
  hull(k,0,[[.92,.22,.95,.69],[1.42,.5,.94,.67],[2.49,.52,.98,.67],[2.74,.33,.79,.63]],A);
  k.box(0,1.15,-.12,.047,.039,.58,T,F);
  k.box(0,1.06,-1.07,.67,.045,.075,T,F);
  for(const side of S){
   // Angled wing shoulders/surface access panels, purely visual.
   k.plate([[side*.8,-.11],[side*1.58,.32],[side*2.64,.91],[side*2.48,1.65],[side*.94,1.89]],-.16,.08,D);
   k.plate([[side*.96,.13],[side*1.53,.43],[side*2.42,.99],[side*2.29,1.42],[side*1.1,1.71]],-.09,.055,A);
   hull(k,side*1.04,[[.39,.15,.29,.05],[.74,.23,.37,.03],[1.47,.24,.37,.02],[1.79,.17,.28,.09]],T);
   nav(k,side,2.74,.15,1.68);
   if(q>=1){inset(k,side*.38,.83,2.09,.24,.52,D);grille(k,side*1.04,.42,1.15,.26,.64,q===2?5:3,D);}
   if(q===2){k.plate([[side*1.1,.39],[side*1.64,.65],[side*2.02,1.11],[side*1.51,1.28]],-.023,.035,T);inset(k,side*.47,.5,-2.04,.2,.36,STEEL);}
  }
  if(q>=1)inset(k,0,.99,1.76,.34,.56,T);
 });
 wrap('stiletto',(k,[A,B,E,D],q)=>{
  // Slender upper keel and a two-section canopy visor, original ring retained.
  hull(k,0,[[-5.8,.08,.2,.06],[-4.15,.32,.44,.27],[-2.68,.38,.58,.39],[-2.4,.18,.51,.38]],B);
  hull(k,0,[[1.08,.23,.64,.47],[1.83,.42,.94,.55],[3.95,.36,.91,.54],[4.55,.2,.62,.5]],A);
  k.box(0,.997,-.82,.045,.04,1.2,D,F);k.box(0,.975,-1.17,.55,.045,.08,B,F);
  for(const s of S){
   // Fin-root saddle and layered curved-ring casing, kept outside cockpit.
   k.plate([[s*.47,.75],[s*1.48,1.24],[s*1.38,1.76],[s*.46,2.25]],.59,.14,SEAM);
   k.plate([[s*.52,.97],[s*1.18,1.31],[s*1.12,1.57],[s*.52,1.92]],.69,.07,E);
   hull(k,s*2.75,[[.68,.21,.35,.22],[1.07,.32,.45,.22],[2.64,.28,.45,.22],[2.91,.21,.32,.17]],A);
   nav(k,s,2.93,.32,2.12);
   if(q>=1){grille(k,s*2.75,.49,1.79,.31,.82,q===2?5:3);inset(k,s*.38,.77,3.8,.25,.7,D);}
   if(q===2){k.plate([[s*.53,-2.28],[s*.88,-1.71],[s*.81,-1.3],[s*.54,-1.63]],-.24,.07,E);inset(k,s*2.75,.49,2.49,.22,.25,STEEL);}
  }
  if(q>=1)inset(k,0,.96,2.89,.41,1.2,D);
 });
 wrap('heron',(k,[A,B,E,D],q)=>{
  // The courier's long keel and gull wings carry true tapered fairings and
  // courier pannier panels; the dorsal fin and existing wing engines remain.
  hull(k,0,[[-6.1,.08,.29,.08],[-5.09,.25,.51,.26],[-3.88,.46,.78,.48],[-3.55,.2,.73,.48]],B);
  hull(k,0,[[.33,.34,.96,.66],[.98,.65,1.13,.76],[3.66,.63,1.07,.73],[4.74,.21,.92,.69]],A);
  k.box(0,1.2,-2.15,.048,.05,1.48,D,F);k.box(0,1.18,-1.39,.7,.05,.1,A,F);
  for(const s of S){
   k.plate([[s*.75,1.13],[s*2.9,1.98],[s*3.2,3.42],[s*1.06,4.26]],-.02,.2,B,{rz:-s*.23});
   k.plate([[s*.87,1.45],[s*2.55,2.13],[s*2.8,2.49],[s*.99,2.03]],.06,.055,E,{rz:-s*.23});
   hull(k,s*3.4,[[1.82,.15,-1.09,-1.36],[2.47,.3,-.83,-1.22],[4.53,.38,-.88,-1.31],[5.19,.25,-1.06,-1.32]],B);
   k.box(s*.57,-.78,1.16,.075,.12,2.7,SEAM,F);
   k.box(s*.63,-.73,1.26,.09,.29,1.17,A,F);
   nav(k,s,4.85,-.89,3.82);
   if(q>=1){grille(k,s*3.4,-.8,3.73,.46,1.15,q===2?7:4);inset(k,s*.36,1.14,2.31,.28,.84,D);}
   if(q===2){for(const z of [.8,1.24,1.76])k.box(s*.71,-.64,z,.06,.09,.12,STEEL,F);inset(k,s*3.4,-.8,2.71,.31,.32,STEEL);}
  }
  if(q>=1)inset(k,0,-.98,1.55,.64,1.3,D);
 });
 wrap('skycar',(k,[A,B,E,D],q)=>{
  // Open cockpit remains open; the body gains contoured front and rear
  // bolsters, sculpted side shells, an accessible-looking low door sill.
  hull(k,0,[[-2.65,.37,.02,-.11],[-2.14,.67,.36,.02],[-1.65,.78,.46,.13],[-.88,.81,.46,.22]],A);
  hull(k,0,[[1.16,.77,.49,.18],[1.85,.83,.61,.2],[2.32,.6,.42,.12]],B);
  for(const s of S){
   hull(k,s*1.14,[[-1.69,.17,.04,-.23],[-.85,.34,.16,-.3],[1.29,.32,.13,-.32],[2.14,.19,.04,-.23]],D);
   k.plate([[s*.89,-1.86],[s*1.15,-1.63],[s*1.42,-.55],[s*1.4,1.06],[s*1.16,1.54],[s*.94,1.13]],.14,.09,A);
   k.box(s*.85,.39,.14,.095,.32,1.54,SEAM,F);k.box(s*.89,.4,.14,.09,.26,1.33,B,F);
   k.box(s*.94,.45,.58,.055,.055,.15,STEEL,F);
   panel(k,s*.42,.23,.33,.52,.17,.51,C.rust);
   panel(k,s*.42,.64,.78,.48,.41,.11,0xa18b6c);
   nav(k,s,1.4,.16,1.23);
   if(q>=1){grille(k,s*1.15,.21,1.76,.32,.52,q===2?4:2,SEAM);inset(k,s*.45,.49,-1.64,.34,.51,D);}
   if(q===2){lamp(k,s*.66,.39,-.59,.1,.037,.12,C.engine);k.box(s*.91,.44,-.27,.06,.05,.27,STEEL,F);}
  }
  if(q>=1)inset(k,0,.64,1.85,.8,.53,A);
 });
 wrap('wasp',(k,[A,B,E,D],q,paint)=>{
  // Exposed single turbine stays visible. The new shell is a compact
  // fairing around the existing nose/saddle with contrasting service faces.
  const color=paint?A:0xe8b42c;
  hull(k,0,[[-1.5,.065,.305,.2],[-1.08,.31,.6,.36],[-.72,.35,.61,.43],[-.4,.22,.49,.38]],color);
  hull(k,0,[[.68,.19,.49,.35],[1.01,.25,.68,.36],[1.28,.17,.48,.29]],D);
  for(const s of S){
   hull(k,s*.34,[[-.88,.09,.13,-.09],[-.5,.17,.24,-.16],[-.08,.15,.2,-.13],[.22,.11,.12,-.09]],color);
   k.plate([[s*.31,.65],[s*.45,.74],[s*.62,1.29],[s*.6,1.49],[s*.32,1.27]],.21,.085,D);
   panel(k,s*.35,.4,.87,.22,.12,.47,color);nav(k,s,.54,.19,1.45);
   if(q>=1)grille(k,s*.35,.28,-.35,.17,.44,q===2?4:2,SEAM);
   if(q===2){inset(k,s*.35,.49,.87,.1,.2,E);k.box(s*.37,.08,.3,.045,.1,.28,STEEL,F);}
  }
  if(q>=1)inset(k,0,.65,-.89,.27,.32,D);
 });
}

// Owned legacy garage cars retain the old numeric indices and native scale.
// Caller supplies the existing Kit and production hull helper, using neutral
// white base paint (old buildCar color material still applies). Do not call
// this from trafficGeos: NPC instances retain their exact lightweight models.
export const LEGACY_CAR_FIDELITY=Object.freeze(['sedan','van','bus','truck','coupe']);
export function buildOwnedLegacyCar(k,model,q,{hull,C}){
 q=qval(q);
 const SHELL=WHITE,TRIM=0xc6ccd0,DARK=0x30363e,GLASS=0x2a4559;
 const band=(x,y,z,w,h,d,c=SEAM)=>k.box(x,y,z,w,h,d,c,F);
 const trim=(s,x,y,z,h,d)=>{band(s*x,y,z,.055,h,d,SEAM);band(s*(x+.025),y,z,.055,h*.85,d*.88,TRIM);};
 const door=(s,x,y,z,h,d)=>{trim(s,x,y,z,h,d);band(s*(x+.057),y+h*.23,z+d*.22,.04,.055,.17,STEEL);};
 const hood=(from,to,w,y,c=SHELL)=>hull(k,0,[[from,w*.58,y-.11,y-.25],[from+(to-from)*.26,w,y+.06,y-.19],[to-(to-from)*.14,w*.96,y+.1,y-.18],[to,w*.77,y,y-.17]],c);
 const under=(x,z,y,length)=>{
  for(const side of S)for(const dz of [-z,z])hull(k,side*x,[[dz-length*.5,.17,y+.08,y-.06],[dz-length*.32,.3,y+.12,y-.13],[dz+length*.35,.31,y+.12,y-.13],[dz+length*.5,.22,y+.06,y-.1]],DARK);
 };
 const hatch=(x,y,z,w,d)=>inset(k,x,y,z,w,d,TRIM);
 const common=(w,half,floor)=>{
  for(const s of S){
   lamp(k,s*w*.3,-.05,-half-.02,w*.18,.14,.06);lamp(k,s*w*.32,.02,half+.02,w*.17,.13,.06,RED);
   k.box(s*w*.32,-.12,-half,.34,.23,.07,DARK,F);
  }
  lamp(k,0,floor,0,w*.5,.05,half*1.1,C.engine);
 };
 switch(model){
 case 0: {
  // Sedan: low four-door transit shell with distinct front, cabin and trunk.
  hull(k,0,[[-2.4,.7,.05,-.3],[-2.03,.89,.19,-.39],[-1.5,1,.25,-.45],[-.15,1.04,.31,-.43],[1.7,1,.3,-.45],[2.4,.82,.2,-.3]],SHELL);
  hood(-2.31,-.99,.84,.23,TRIM);hood(1.35,2.29,.86,.28,TRIM);
  hull(k,0,[[-1,.7,.3,.2],[-.62,.79,.68,.2],[-.35,.82,.85,.2],[.9,.82,.85,.2],[1.35,.76,.49,.2],[1.6,.7,.35,.2]],GLASS);
  hull(k,0,[[-.61,.59,.87,.78],[-.25,.71,.93,.81],[.84,.71,.93,.81],[1.08,.58,.86,.78]],SHELL);
  for(const s of S){
   for(const z of [-.53,.72]){door(s,1.02,.02,z,.34,1.19);band(s*.8,.57,z+.55,.06,.57,.07,DARK);}
   panel(k,s*.97,.24,.07,.15,.11,2.69,TRIM);if(q>=1)hatch(s*.47,.34,-1.54,.45,.63);
   if(q===2){grille(k,s*.56,.36,1.91,.38,.27,3);band(s*.94,-.18,.96,.12,.11,.45,STEEL);}
  }
  under(.88,1.42,-.4,1);common(2,2.4,-.55);break;
 }
 case 1: {
  // Van: utility cargo enclosure, independent cab glass and recessed rear doors.
  hull(k,0,[[-2.7,.85,.2,-.5],[-2.28,1.03,.76,-.58],[-1.9,1.1,1.3,-.65],[.55,1.1,1.32,-.65],[2.5,1.1,1.3,-.65],[2.7,1,1.15,-.55]],SHELL);
  hull(k,0,[[-2.54,.66,.18,-.2],[-2.14,.92,1.17,.52],[-1.81,.92,1.3,.67]],GLASS);
  hull(k,0,[[-1.81,.91,1.32,1.18],[-1.3,.98,1.4,1.21],[2.15,.94,1.4,1.21],[2.6,.81,1.21,1.1]],TRIM);
  for(const s of S){
   band(s*1.115,.76,-1.35,.06,.57,1.0,GLASS);
   door(s,1.11,.22,-1.3,.65,1.02);door(s,1.11,.33,.58,1.04,2.58);
   band(s*1.16,.03,.39,.065,.14,3.24,DARK);
   if(q>=1){for(const dz of [-.6,.5,1.56])panel(k,s*.83,1.44,dz,.15,.1,.84,TRIM);grille(k,s*.72,1.44,-.7,.29,.72,q===2?5:3,DARK);}
   if(q===2){band(s*1.17,.24,.73,.046,.38,.13,STEEL);hatch(s*.56,1.42,.6,.58,.77);}
  }
  for(const s of S){panel(k,s*.48,.55,2.725,.83,1.05,.065,TRIM);band(s*.04,.56,2.77,.06,1.0,.045,SEAM);}
  under(.93,1.6,-.6,1.05);common(2.2,2.7,-.75);break;
 }
 case 2: {
  // Bus: row-by-row passenger windows, recognizable broad glass front,
  // passenger entrance side and actual long load-bearing sill. Decorative
  // doors do not claim an accessible new interior or boarding mechanic.
  hull(k,0,[[-4.8,1,.9,-.7],[-4.37,1.18,1.28,-.79],[-4,1.3,1.6,-.85],[-1.8,1.31,1.61,-.85],[4.4,1.3,1.6,-.85],[4.8,1.15,1.45,-.75]],SHELL);
  hull(k,0,[[-4.7,.8,.75,.2],[-4.28,1.13,1.45,.48],[-4.03,1.18,1.49,.47]],GLASS);
  hull(k,0,[[-3.87,.89,1.61,1.45],[-3.48,1.04,1.7,1.49],[4.05,1.06,1.67,1.49],[4.45,.9,1.58,1.37]],TRIM);
  for(const s of S){
   for(let i=0;i<7;i++){
    const z=-3.25+i*1.03;
    band(s*1.313,.8,z,.055,.71,.89,GLASS);
    band(s*1.351,.41,z,.05,.075,.88,TRIM);
    if(q===2)band(s*1.35,.61,z,.05,.032,.72,STEEL);
   }
   door(s,1.32,-.2,-2.96,.43,1.1);door(s,1.32,-.22,1.72,.44,1.08);
   band(s*1.351,.32,.16,.055,.13,7.5,DARK);
   if(q>=1){for(let z=-2.35;z<=2.8;z+=1.2)panel(k,s*.75,1.74,z,.46,.08,.86,TRIM);grille(k,s*.54,1.74,3.25,.53,.96,q===2?5:3,DARK);}
   if(q===2)for(const z of [-3.05,-.06,2.96])band(s*1.35,-.16,z,.06,.08,.96,STEEL);
  }
  panel(k,0,1.36,-4.67,1.39,.26,.1,DARK);lamp(k,0,1.45,-4.73,1.08,.11,.06,C.kinGlow);
  under(1.13,3.05,-.8,1.47);common(2.6,4.8,-1);break;
 }
 case 3: {
  // Truck: physically separate cab, narrow chassis rail, and reinforced
  // goods box. Faceted container, door seals and handling seams, not guns.
  hull(k,0,[[-4.2,.83,.2,-.55],[-3.88,1.01,.66,-.59],[-3.4,1.15,1.2,-.65],[-2,1.15,1.2,-.65]],SHELL);
  hull(k,0,[[-4.05,.65,.45,.1],[-3.69,.96,1.18,.64],[-3.43,1.0,1.22,.65]],GLASS);
  hull(k,0,[[-3.59,.8,1.22,1.08],[-3.24,1.05,1.29,1.11],[-2.25,1.04,1.25,1.11]],TRIM);
  hull(k,0,[[-3.82,.91,-.28,-.61],[-2.1,.8,-.28,-.64],[4.0,.76,-.28,-.64]],DARK);
  hull(k,0,[[-1.55,1.05,1.17,-.19],[-1.33,1.21,1.45,-.36],[3.68,1.21,1.45,-.36],[4.02,1.05,1.17,-.19]],TRIM);
  for(const s of S){
   band(s*1.161,.76,-2.74,.055,.56,.93,GLASS);door(s,1.16,.16,-2.87,.43,.99);
   for(const z of [-1.24,.52,2.26,3.78]){
    band(s*1.223,.53,z,.055,1.54,.115,DARK);
    panel(k,s*.87,1.51,z,.3,.1,.21,SHELL);
   }
   band(s*1.24,-.17,1.18,.065,.19,4.9,DARK);
   if(q>=1){for(let z=-.74;z<3.5;z+=.54)band(s*1.245,.51,z,.06,1.24,.11,SHELL);}
   if(q===2)for(const z of [-1.03,1.13,3.21])hatch(s*.53,1.52,z,.57,.69);
  }
  panel(k,-.48,.52,4.044,.91,1.31,.08,SHELL);panel(k,.48,.52,4.044,.91,1.31,.08,SHELL);
  band(0,.52,4.09,.07,1.26,.045,SEAM);under(1.02,2.78,-.65,1.26);common(2.4,4.2,-.95);break;
 }
 case 4: {
  // Coupe: low sports roof, pronounced front and rear haunches, not a
  // sedan recolour. Spoiler remains mechanical body art only.
  hull(k,0,[[-2.5,.45,-.1,-.3],[-2.04,.81,.02,-.34],[-1.2,1.05,.14,-.36],[-.25,.99,.17,-.34],[1.4,1.1,.3,-.36],[2.5,.9,.3,-.22]],SHELL);
  hood(-2.3,-.76,.88,.14,TRIM);
  hull(k,0,[[-.8,.45,.2,.1],[-.28,.59,.52,.1],[.15,.62,.66,.1],[.89,.58,.61,.1],[1.3,.45,.35,.1]],GLASS);
  hull(k,0,[[-.45,.48,.55,.48],[.1,.53,.72,.62],[.67,.5,.68,.59],[1.02,.45,.51,.44]],SHELL);
  for(const s of S){
   k.plate([[s*.59,-1.95],[s*1,-1.15],[s*.94,-.45],[s*.91,.65],[s*1.075,1.33],[s*.97,2.02]],.23,.08,TRIM);
   door(s,1.02,-.06,.08,.32,1.53);
   panel(k,s*.85,.38,2.09,.22,.38,.31,DARK);
   if(q>=1){grille(k,s*.53,.29,1.66,.36,.61,q===2?5:3,DARK);hatch(s*.39,.25,-1.42,.39,.37);}
   if(q===2){panel(k,s*.91,.3,1.2,.12,.08,.56,SEAM);band(s*.96,-.16,.86,.08,.08,.49,STEEL);}
  }
  k.plate([[-1.05,1.96],[1.05,1.96],[.98,2.45],[-.98,2.45]],.65,.1,SHELL);
  under(.91,1.32,-.32,.97);common(2.1,2.5,-.45);break;
 }
 default:return false;
 }
 return true;
}
