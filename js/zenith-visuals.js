// Static Zenith architectural dressing. All additions are kept on existing shell,
// wall, ceiling, and floor surfaces; the established collision/docking registry
// remains authoritative. Kit merges all lit and emissive geometry into two batches.
import { mats } from './core.js';
export const ZENITH_DECK_STYLE=Object.freeze({
  undercurrent:{accent:0xcaa66b,metal:0x564334,floor:0x655443},
  meridian:{accent:0xc879dd,metal:0x44335d,floor:0x514365},
  exchange:{accent:0x87dce1,metal:0x657b86,floor:0x303b42},
  crown:{accent:0x9cd0ac,metal:0x42685b,floor:0x59736a},
  grand:{accent:0x94b9ed,metal:0x435c87,floor:0x303a50},
});
// Zenith-only diffuse hull finish. Keep the existing procedural panel/metal
// shading, and apply a small deck-specific ambient floor to the actual
// horizontal walking/ceiling planes, in Zenith-local coordinates. This is
// one existing surface batch with no extra lights, draws, textures or mesh.
export const zenithDeckMaterial=mats.hull.clone();
zenithDeckMaterial.name='Zenith interior deck contrast';
zenithDeckMaterial.customProgramCacheKey=()=> 'zenith-deck-contrast-v1';
zenithDeckMaterial.onBeforeCompile=shader=>{
  mats.hull.onBeforeCompile(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  if(abs(vOP.x)<45.5 && vOP.z>-87.0 && vOP.z<18.0){
    vec3 ambient=vec3(0.0);
    if(vON.y>0.85){
      if(abs(vOP.y+24.0)<0.075) ambient=diffuseColor.rgb*0.24+vec3(0.008,0.006,0.004);
      else if(abs(vOP.y+12.0)<0.075) ambient=diffuseColor.rgb*0.25+vec3(0.007,0.005,0.011);
      else if(abs(vOP.y-12.0)<0.075) ambient=diffuseColor.rgb*0.18+vec3(0.009,0.012,0.010);
    } else if(vON.y<-0.85){
      if(abs(vOP.y+14.0)<0.075) ambient=diffuseColor.rgb*0.15+vec3(0.014,0.010,0.006);
      else if(abs(vOP.y+2.0)<0.075) ambient=diffuseColor.rgb*0.16+vec3(0.012,0.008,0.018);
      else if(abs(vOP.y-26.0)<0.075) ambient=diffuseColor.rgb*0.16+vec3(0.022,0.020,0.015);
      else if(abs(vOP.y-71.0)<0.075) ambient=diffuseColor.rgb*0.14+vec3(0.009,0.013,0.020);
    }
    totalEmissiveRadiance+=ambient;
  }`);
};

export function zenithArchitecture(k, districts){
  const flat={flat:true}, warm=0xffdbac, silver=0x9aa9bb, dark=0x253541, ivory=0xcbd1c7;
  const b=(x,y,z,w,h,d,c,o=flat)=>k.box(x,y,z,w,h,d,c,o);
  const g=(x,y,z,w,h,d,c=warm)=>b(x,y,z,w,h,d,c,{glow:1.35});
  // Stepped observation/crown envelope: angled fascias give the existing
  // station a readable, layered orbital silhouette. No changes to mouth/pads.
  for(const x of [-1,1]){
    k.wedge(x*31,32,-45,16,8.3,45,.72,.75,ivory,{flat:true});
    k.taper(x*36,48,1,12.2,18,26.2,.74,.78,silver,flat);
    b(x*36,56.4,1,7,.8,18,dark);g(x*36,56.85,1,5,.08,14,0x8eddff);
    for(const z of [-64,-32,0,32,64,80]){
      // Exterior panel seams, repeating service gaskets and occupied windows.
      b(x*47.15,24.2,z,.35,2.4,11,silver);
      b(x*47.4,24.2,z,.2,1.2,9,dark);g(x*47.56,24.2,z,.08,.58,8,warm);

    }
    for(const z of [-70,-18,8]){
      b(x*44.15,65,z,.35,6.4,.9,silver);
      g(x*44.4,68.15,z,.2,.2,9,0x9bc9ec);
    }
    // Bay frame remains entirely outside the existing 90m flight aperture.
    k.taper(x*45.2,13,87,3.1,25.3,3.0,.62,.85,silver,flat);
    g(x*43.5,15,87.7,.22,16,.14,0xc6effa);
    for(const z of [38,54,70]){b(x*44.75,5.3,z,.35,8,1.0,silver);g(x*44.42,8,z,.12,.18,8,0xc6effa);}
  }
  b(0,25.3,89,91,2.1,.48,silver); g(0,24.25,89.3,84,.12,.12,0xc6effa);
  // Upper roof ribs and a broad band of observation glazing without altering
  // the established panoramic panes or the walkable observation floor.
  for(const z of [-78,-50,-22,6]){
    b(0,71.65,z,87,.45,1.9,silver);
    g(0,71.94,z,68,.07,.18,warm);
  }
  // Arrival atrium: marble-coloured inlay and architectural ceiling ribbons.
  // Flush floor inlay has no collision and never masks the landing pad lights.
  for(const x of [-12,12]){
    b(x,.018,-24,.7,.025,77,ivory);
    b(x*2,.018,-24,.19,.025,77,0x8aa4af);
  }
  for(const z of [-60,-38,-16,6]){
    b(0,.02,z,23,.026,.28,silver);
    // Ceiling-height only; open central corridor and merchant interaction aprons.
    b(0,9.62,z,34,.45,1.0,ivory);g(0,9.36,z,28,.08,.24,warm);
    for(const x of [-34,34]){
      b(x,8.7,z,14,.45,1.0,silver);g(x,8.43,z,12,.08,.2,warm);
      b(x*1.29,5.55,z,.45,9.1,.78,ivory);
    }
  }
  // The five deck identities are distinct material bands, floor motifs and
  // occupied light pools. Stay flush with established floor/perimeter surfaces.
  for(const d of districts){
    const s=ZENITH_DECK_STYLE[d.id],y=d.y;
    // Floor-specific inlays are actual distinct shapes/material motifs. Each
    // uses the same four compact primitives as the old identical stripes.
    if(d.id==='undercurrent')for(const x of [-5,5]){
      b(x,y+.024,-32,.75,.03,79,s.metal);g(x,y+.05,-32,.12,.025,75,s.accent);
    }else if(d.id==='meridian')for(const z of [-55,-18]){
      b(0,y+.024,z,10,.03,10,s.metal,{flat:true,ry:Math.PI/4});
      g(0,y+.05,z,8,.025,.12,z===-55?0x429dff:s.accent);
    }else if(d.id==='exchange')for(const z of [-58,-13]){
      b(0,y+.024,z,16,.03,2.6,0x929da1);g(0,y+.05,z,13,.025,.13,s.accent);
    }else if(d.id==='crown')for(const z of [-65,-36]){
      b(0,y+.024,z,9.2,.03,9.2,0xc6c6a9,{flat:true,ry:Math.PI/4});
      b(0,y+.05,z,6.5,.025,6.5,s.metal,{flat:true,ry:Math.PI/4});
    }else{
      b(0,y+.024,-36,12,.03,80,0x263b68);
      for(const x of [-5.8,5.8])b(x,y+.038,-36,.28,.03,78,0xac3a4d);
      g(0,y+.05,-36,.18,.025,76,0xe1e6ec);
    }
    // Directly visible lift portal framing, without blocking the doors.
    for(const x of [-5,5]){b(x-2.2,y+2.1,-80.5,.25,4.1,.22,s.metal);
      b(x+2.2,y+2.1,-80.5,.25,4.1,.22,s.metal);
      g(x,y+4.36,-80.35,4.6,.16,.12,s.accent);}
  }
}
