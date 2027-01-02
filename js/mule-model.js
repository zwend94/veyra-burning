// Original fictional industrial hauler artwork. Cosmetic components only:
// existing r, rest, engines, seat and four gameplay emitter records are
// left with VEH.mule. Every tier has the same four visible swivel housings.
export const MULE_VISUAL_COMPONENTS = Object.freeze([
  Object.freeze({id:'dorsal-port',x:-.45,y:2.75,z:-2.4,upper:true}),
  Object.freeze({id:'dorsal-starboard',x:.45,y:2.75,z:-2.4,upper:true}),
  Object.freeze({id:'chin-port',x:-1.9,y:-.9,z:-6.6,upper:false}),
  Object.freeze({id:'chin-starboard',x:1.9,y:-.9,z:-6.6,upper:false}),
]);
export function buildMuleBody(k,[A,B,E,D],quality,{hull,nozzle,skid,C,BK,GL,LAMP,RED}) {
  const q=Math.max(0,Math.min(2,quality|0)), mid=q>=1, high=q===2, H=Math.PI/2;
  const paint=(x,y,z,w,h,d,c,o={})=>k.box(x,y,z,w,h,d,c,{flat:true,...o});
  // Broad load-bearing silhouette with a tapered cab and discernible
  // stepped lower chassis; visual panels share the original footprint.
  hull(k,0,[[-4.75,1.45,.76,-1.09],[-3.6,2.14,1.36,-1.42],[-2.0,2.5,1.65,-1.5],[2.65,2.5,1.65,-1.5],[4.25,2.42,1.56,-1.44],[5.4,1.96,1.25,-1.12]],A);
  hull(k,0,[[-6.3,.72,-.22,-.94],[-5.65,1.29,.18,-1.12],[-4.75,1.55,.76,-1.38]],B);
  hull(k,0,[[-4.36,1.02,.78,-1.65],[-3.2,1.39,-.52,-1.86],[2.4,1.45,-.52,-1.86],[4.96,.97,-.54,-1.48]],D);
  // Actual sculpted cabin shell, glazing and thick surrounding frame.
  hull(k,0,[[-4.91,.72,.86,.40],[-4.24,1.27,1.98,.76],[-3.66,1.37,2.21,1.04],[-2.43,1.42,2.25,1.32],[-1.77,1.0,1.70,1.39]],B);
  for(const s of [-1,1]){
    const x=s*.63;
    paint(x,1.56,-4.49,.88,.68,.10,BK,{rx:-.57});
    paint(x,1.55,-4.555,.72,.48,.035,C.window,{rx:-.57,glow:.85});
    paint(s*1.39,1.77,-3.19,.07,.43,1.22,GL);
    paint(s*1.437,1.77,-3.19,.025,.28,.91,C.window,{glow:.75});
    hull(k,s*2.34,[[-3.35,.16,.92,.17],[-2.77,.31,1.29,-.11],[-.79,.31,1.29,-.11],[-.46,.18,1.03,.13]],B);
    hull(k,s*2.34,[[.08,.18,1.09,.09],[.58,.32,1.31,-.18],[3.48,.32,1.24,-.18],[4.03,.15,.95,.08]],B);
    // Separate narrow accent, cargo doors and recessed service course.
    paint(s*2.66,.61,-1.62,.06,.18,1.72,E);
    paint(s*2.675,.55,1.86,.06,.18,2.35,E);
    paint(s*2.57,-.56,1.48,.08,.36,4.52,BK);
    paint(s*2.62,-.57,-.47,.06,.16,.86,C.steel);
    paint(s*2.62,-.57,3.11,.06,.16,.86,C.steel);
    // Bright industrial hauling markers and landing gear, not extra weaponry.
    paint(s*.78,.32,-5.76,.47,.08,.48,E,{rx:-.24});
    paint(s*1.16,-.17,-6.05,.26,.15,.08,LAMP,{glow:1.7});
    for(const z of [-3.0,3.4]){
      skid(k,s*1.8,-1.3,z,-2.6,1.4);
      paint(s*1.8,-2.49,z,.58,.18,1.42,D);
      if(mid){paint(s*1.8,-2.33,z,.38,.12,1.05,C.steel);paint(s*1.8,-1.86,z,.28,.22,.44,B);}
    }
    // Four chunky thrust housings keep the existing exhaust positions and
    // characteristic wide industrial silhouette. Lower tiers omit fine fins.
    for(const [end,r,len] of [[-1.55,.62,3.0],[5.75,.72,3.3]]){
      const x=s*4.7, front=end-len, back=end-r*.65, ctr=(front+back)*.5, w=r*1.27;
      hull(k,x,[[front,.41*w,.24,-.49],[front+.39,w,-.1+w,-.1-w],[back-.42,w,-.1+w,-.1-w],[back,.72*w,.45,-.61]],A);
      hull(k,s*3.32,[[ctr-.57,.46,.31,-.16],[ctr-.36,.91,.39,-.28],[ctr+.42,.91,.39,-.28],[ctr+.69,.45,.24,-.16]],D);
      paint(x,-.1+w+.016,ctr,.58,.06,len*.49,B);
      paint(x+s*w,.02,ctr,.05,.44,len*.44,E);
      paint(x,.03,front+.025,.56,.36,.065,GL);
      nozzle(k,x,-.1,end,r,C.engine,q===0?8:12);
      if(mid){
        for(let i=0;i<3;i++)paint(x,-.1+w+.044,ctr-.35+i*.31,.37,.055,.14,C.steel);
        paint(x+s*(w+.015),-.21,ctr,.068,.14,len*.56,D);
      }
      if(high)for(const zz of [front+.49,back-.47]){
        paint(x,-.1+w+.03,zz,.62,.10,.12,C.steel);
        paint(x-s*(w+.02),-.35,zz,.065,.23,.24,B);
      }
      paint(x,.12,front+.032,.19,.10,.06,s<0?RED:0x45ff8a,{glow:1.5});
    }
    nozzle(k,s*.9,.1,5.75,.36,C.engine,8);
    if(mid){paint(s*1.35,1.675,4.0,.52,.06,.51,BK);for(let i=0;i<3;i++)paint(s*1.35,1.714,3.85+i*.18,.41,.045,.06,C.steel);}
    if(high){for(let i=0;i<4;i++)paint(s*2.665,.02,.5+i*.48,.045,.34,.05,C.steel);paint(s*1.39,2.19,-3.16,.12,.09,1.22,E);}
  }
  // Four independent, stylized *visible* modules. Positions refer only to
  // the original game's abstract emitter coordinates; no new game weapon
  // geometry, aiming, rate, damage or hit/target logic is introduced.
  for(const p of MULE_VISUAL_COMPONENTS){
    const x=p.x;
    if(p.upper){
      hull(k,x,[[-2.35,.19,2.81,2.29],[-2.02,.34,3.02,2.21],[-1.35,.34,3.02,2.22],[-1.08,.21,2.86,2.22]],D);
      paint(x,2.875,-1.7,.48,.16,.68,B);
      paint(x,2.66,-2.37,.24,.17,.05,E);
      paint(x,2.76,-2.405,.13,.09,.07,C.kinGlow,{glow:1.25});
      if(mid)paint(x,3.07,-1.56,.36,.045,.29,C.steel);
      if(high)paint(x,2.48,-1.10,.32,.08,.08,E);
    }else{
      hull(k,x,[[-6.58,.19,-.56,-1.21],[-6.19,.35,-.34,-1.39],[-5.12,.46,-.22,-1.48],[-4.76,.29,-.39,-1.26]],D);
      paint(x,-.58,-5.36,.59,.24,.62,B);
      paint(x,-.92,-6.565,.25,.14,.07,E);
      paint(x,-.9,-6.56,.13,.085,.04,C.kinGlow,{glow:1.25});
      if(mid)paint(x,-.27,-5.31,.52,.05,.31,C.steel);
      if(high)paint(x+Math.sign(x)*.37,-.87,-5.48,.05,.22,.38,E);
    }
  }
  // Occupied cargo deck, bands and door seams discernible at gameplay scale.
  for(const [x,z,tint] of [[-1.13,2.11,E],[.1,3.54,B],[1.15,2.22,C.rust]]){
    hull(k,x,[[z-.59,.38,2.17,1.65],[z-.43,.52,2.34,1.64],[z+.42,.52,2.34,1.64],[z+.59,.38,2.17,1.65]],tint);
    for(const z0 of [z-.35,z+.35])paint(x,2.375,z0,1.02,.08,.12,D);
    if(mid)paint(x,2.2,z+.60,.42,.18,.035,C.steel);
  }
  for(const s of [-1,1])paint(s*1.6,1.68,4.65,.56,.14,.62,B);
  paint(0,1.74,4.48,1.05,.09,.52,BK);
  if(high){for(let i=0;i<3;i++)paint(0,1.81,4.25+i*.18,.77,.04,.07,C.steel);}
  return k;
}
