// The court grew around a pump regulator. The same graduated brass dial
// appears on the paving, in the suspended register and on the street face.
// Append to the court's two indexed batches. No extra texture or render pass.
const ink=0x15282e, jade=0x21655f, copper=0xc88a4c, gold=0xf4c379;
const milk=0xffdf9c, sea=0x70ece0, blue=0x183e49;
const half=Math.PI/2, turn=Math.PI*2;

export function dressListeningCourt(k,boxes) {
  const box=(x,y,z,w,h,d,c,o)=>k.box(x,y,z,w,h,d,c,{flat:true,...o});
  const rod=(x,y,z,r,h,c,o)=>k.cyl(x,y,z,r,r,h,c,{flat:true,seg:8,...o});
  const ring=(x,y,z,r,t,c,o)=>k.tor(x,y,z,r,t,c,{flat:true,seg:24,rs:4,...o});
  // A double-sided brass and fired-enamel dial above each open lintel.
  function dial(x,y,z,yaw,scale){
    const onFace=(u,v,p,w,h,d,c,o)=>box(x+Math.cos(yaw)*u+Math.sin(yaw)*p,y+v,z-Math.sin(yaw)*u+Math.cos(yaw)*p,w,h,d,c,{ry:yaw,...o});
    for(const [r,t,c,g] of [[1.72,.12,copper],[1.54,.04,sea,.82],[1.09,.085,gold],[.49,.06,milk,1.1]]){
      ring(x,y,z,r*scale,t*scale,c,{ry:yaw,glow:g});
    }
    for(let i=-5;i<=5;i++){
      const h=(1.35-Math.abs(i)*.17)*scale;
      onFace(i*.21*scale,0,-.075,.075,h,.08,i%2?jade:sea,{glow:i%2?0:.55});
    }
    for(const s of [-1,1]) for(let i=0;i<4;i++){
      onFace(s*(2.05+i*.39)*scale,0,0,.15,(2.3-i*.48)*scale,.16,i===0?milk:copper,{glow:i===0?.8:0});
    }
  }
  // Four faces and their inner returns. Preserve all measured openings.
  for(const s of [-1,1]){
    const x=232+s*8,z=19+s*9;
    for(const f of [-1,1]){
      const a=x+f*.61,b=z+f*.61;
      box(a,8.55,19,.27,6.9,8.15,ink);
      box(232,8.96,b,6.55,6.25,.27,ink);
      dial(x+f*.86,8.35,19,f*half,1);
      dial(232,9.35,z+f*.86,f===1?0:Math.PI,.88);
      for(const j of [-1,1]){
        // Glazed vertical banners set into deep stepped frames.
        for(const [depth,width,height,c] of [[.53,3.45,10.8,ink],[.61,2.98,10.36,copper],[.68,2.76,10.14,jade]]){
          box(x+f*depth,6,19+j*6.52,.15,height,width,c);
          box(232+j*5.62,6,z+f*depth,width,height,.15,c);
        }
        for(const i of [-1,0,1]){
          const h=i===0?6.2:3.7;
          box(x+f*.79,7,19+j*6.52+i*.38,.08,h,.11,i?gold:sea,{glow:i ? .52 : .88});
          box(232+j*5.62+i*.38,7,z+f*.79,.11,h,.08,i?gold:sea,{glow:i ? .52 : .88});
        }
        for(const [y,h,c] of [[1,.45,blue],[1.4,.13,gold],[3.3,.1,copper],[10.7,.12,gold]]){
          box(x+f*.8,y,19+j*6.52,.13,h,3.25,c);
          box(232+j*5.62,y,z+f*.8,3.25,h,.13,c);
        }
        // Bound the raised frames, including the low lamp. Each return
        // ends short of the clear width of the adjoining aperture.
        const frame=(x,z,w,d)=>boxes.push({x0:x-w/2,x1:x+w/2,y0:0,y1:11.4,z0:z-d/2,z1:z+d/2});
        frame(x+f*.65,19+j*6.52,1.3,3.45);
        frame(232+j*5.62,z+f*.65,3.45,1.3);
        // Pair of suspended opal lamps at adult eye level.
        for(const [y,r,h,c,g] of [[2.6,.032,1.3,copper,0],[2.12,.26,.15,gold,0],[1.74,.18,.68,milk,1.45],[1.34,.25,.13,copper,0]]){
          rod(x+f*1.04,y,19+j*6.52,r,h,c,{glow:g});
          rod(232+j*5.62,y,z+f*1.04,r,h,c,{glow:g});
        }
      }
    }
    // Reveal the threshold across the square and visually tie the roof down.
    for(const [y,h,d,c] of [[11.6,.42,1.8,blue],[11.92,.13,2.25,milk],[12.28,.56,2.65,jade],[12.65,.2,2.8,copper]]){
      box(x,y,19,d,h,20.4,c,{glow:c===milk?.75:0});
      box(232,y,z,16.8,h,d,c,{glow:c===milk?.75:0});
    }
    for(let i=-6;i<=6;i++){
      box(x+s*.84,11.08,19+i*1.22,.46,.78,.25,copper);
      box(232+i*1.12,11.08,z+s*.84,.25,.78,.46,copper);
    }
    for(const j of [-1,1]){
      const X=232+7.85*s,Z=19+8.95*j;
      rod(X,6,Z,.55,12,blue);
      for(const y of [.45,3.1,10.6,13])rod(X,y,Z,.7,.26,copper);
      k.cyl(X,14.6,Z,.055,.64,3.1,jade,{seg:8,flat:true});
      rod(X,16.27,Z,.105,.58,milk,{glow:1.25});
    }
  }
  // The lantern roof is stepped to remain within the existing tower skyline.
  for(const [y,r,t,h,c] of [[14.8,6.7,5.7,.65,ink],[15.23,5.85,5.8,.21,copper],[16.1,5.5,4.8,1.6,jade],[17.24,5,4.3,.68,copper],[17.85,4.45,3,.82,blue],[18.65,3,1.1,.86,jade],[19.62,1.3,.3,1.2,gold]]){
    k.cyl(232,y,19,t,r,h,c,{seg:20,flat:true});
  }
  ring(232,21.55,19,1.49,.15,copper);
  ring(232,21.55,19,.98,.066,sea,{glow:1});
  // Suspended graduated pipes, with a plumb at the centre. Lowest point
  // stays above the player and the gate sightline.
  for(const [y,r,t,c,g] of [[9.6,3.4,.16,copper],[9.32,3.28,.057,milk,1],[6.35,2.95,.09,gold],[6.18,2.9,.046,sea,1],[5.72,1.82,.082,copper]]){
    ring(232,y,19,r,t,c,{rx:half,glow:g});
  }
  for(let i=0;i<24;i++){
    const a=turn*i/24,x=232+3.28*Math.cos(a),z=19+3.28*Math.sin(a),h=1.25+1.53*Math.cos(a*3)**2;
    rod(x,9.35-h/2,z,.093,h,i%2?gold:copper);
    rod(x,9.24-h,z,.102,.22,milk,{glow:1.18});
    if(i%4===0)rod(x,10.8,z,.04,2.4,copper);
  }
  rod(232,8.8,19,.055,6.4,gold);
  for(const s of [-1,1])k.cyl(232,5.1+s*.6,19,s>0?.02:.42,s>0?.42:.02,1.2,sea,{seg:6,glow:1.1});
  // Thin floor inlay with a brass index pointing to each successive walk.
  for(const [r,t,c,g] of [[4.85,.064,copper],[4.57,.025,sea,.85],[3.53,.045,gold],[1.92,.05,copper],[1.7,.025,sea,.9]]){
    ring(232,.035,19,r,t,c,{rx:half,glow:g,seg:48});
  }
  for(let i=0;i<48;i++){
    const a=turn*i/48;
    box(232+4.08*Math.sin(a),.035,19+4.08*Math.cos(a),i%4 ? .052 : .16,.03,i%4 ? .32 : .78,i%4?copper:milk,{ry:a,glow:i%4?0:.72});
  }
  for(const x of [207,236,250]){
    const z=x===207?33:x===236?5:9;
    ring(x,.046,z,1.46,.045,gold,{rx:half});
    ring(x,.047,z,1.68,.03,sea,{rx:half,glow:.82});
  }
}
