// Draws the planets of the shared sky (celestial.js). Each distant planet is one camera-facing quad that shades a
// sphere per pixel: two triangles, one draw, one small surface map painted the first time it is seen and kept.
// It is a backdrop: drawn over the sky and under everything else, with no depth, so it can never be flown into.
import { THREE, G } from './core.js';
import { STAR, sightings, skipSwell, paintMap } from './celestial.js';
import { graphicsLevel } from './graphics-quality.js';
import { indexStaticBatch } from './static-buffers.js';
import { retireGpuResource } from './gpu.js';
import { LOCAL_SURFACE_GLSL, localSurfaceProfile } from './planet-surface.js';

// Match the established Veyra/Habes near-orbit atmospheric scale, not a broad fog disc.
const HALO_THICKNESS = .028, HALO_MAX = 1 + HALO_THICKNESS * 1.4;
export const atmosphereRadius = depth => 1 + HALO_THICKNESS * Math.min(1.4, Math.max(.1, depth));
// One optical profile for the native shell and its distant analytic counterpart.
const haloGLSL = `
float haloDensity(float h,float depth){
 float edge=1.+${HALO_THICKNESS.toFixed(3)}*clamp(depth,.1,1.4);
 float t=clamp((h-1.)/(edge-1.),0.,1.),d=1.-t;
 return d*d*sqrt(d);
}
vec4 haloColor(float light,vec3 air,vec3 dusk){
 return vec4(mix(dusk,air,smoothstep(-.05,.4,light)),.08+.70*smoothstep(-.35,.25,light));
}`;
const vertexShader = `uniform vec3 uDir; uniform float uSize,uExtent; varying vec3 ray;
void main(){float e=min(uSize*uExtent,.9),q=e/sqrt(1.-e*e);
 vec3 r=normalize(cross(uDir,abs(uDir.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.))),u=cross(r,uDir);
 ray=uDir+(r*position.x+u*position.y)*q*1.04;
 // This background has no world depth. Project the ray at the far plane
 // without adding/subtracting camera translation in world coordinates.
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,0.);
 gl_Position=clip.xyww;}`;
// Shared champagne/opal particulate bands, thin gaps and soft edges. No
// texture, external map, extra remote draw, or change to planet collision.
const ringGLSL=`
vec4 ringSample(float r,vec2 limits){
 float edge=smoothstep(limits.x,limits.x+.028,r)*(1.-smoothstep(limits.y-.045,limits.y,r));
 float gap=1.-.83*(1.-smoothstep(.002,.013,abs(r-mix(limits.x,limits.y,.48))));
 float ridges=.48+.28*sin(r*63.)+.16*sin(r*173.)+.08*sin(r*347.);
 float tint=.5+.5*sin(r*28.+.8);
 vec3 col=mix(vec3(.61,.49,.32),vec3(.88,.80,.67),tint);
 return vec4(col,edge*gap*(.19+.53*clamp(ridges,0.,1.)));
}`;
// uSize is the sine of the angular radius; h is the ray's miss distance from the centre, in planet radii
const fragmentShader = `uniform vec3 uDir,uSun,uAir,uDusk,uGlow; uniform float uSize,uExtent; uniform vec3 uAtmos,uRingNormal; uniform vec2 uRing; uniform sampler2D uMap; varying vec3 ray;
${ringGLSL}
${haloGLSL}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
void main(){vec3 d=normalize(ray);float c=dot(d,uDir);vec3 side=d-uDir*c;float m=length(side),h=m/uSize,px=fwidth(h)+1e-4;
 if(c<=0.||h>uExtent)discard;
 float disc=1.-smoothstep(1.-px,1.+px,h);vec3 col=vec3(0.);float halo=0.;
 if(disc>0.){float z=sqrt(max(0.,uSize*uSize-m*m));vec3 N=normalize(d*(c-z)-uDir);
  vec4 t=texture2D(uMap,vec2(atan(N.z,N.x)*.15915494+.5,asin(clamp(N.y,-1.,1.))*.31830989+.5));
  float mu=dot(N,uSun),day=smoothstep(-.08,.35,mu);
  col=t.rgb*(.12+.96*max(mu,0.));
  float spot=step(.72,h3(floor(N*150.)));
  col+=uGlow*t.a*(1.-day)*(.3+1.5*spot);
  float rim=pow(1.-clamp(dot(N,-d),0.,1.),uAtmos.x);
  col=mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*(day*.7+.1),clamp(rim,0.,uAtmos.z));}
 if(h>1.-px){float mu=dot(side/max(m,1e-6),uSun);vec4 air=haloColor(mu,uAir,uDusk);
  halo=haloDensity(h,uAtmos.y)*air.a*(1.-disc);
  col=mix(col,air.rgb,halo/max(disc+halo,1e-4));}
 float a=disc+halo;
 // Intersect the same physical ring plane in apparent unit-distance space.
 // A far-side ring portion is hidden by the sphere's nearer depth.
 if(uRing.y>uRing.x){
  float dn=dot(d,uRingNormal),rn=dot(uDir,uRingNormal);
  if(abs(dn)>.0001){float t=rn/dn,r=length(d*t-uDir)/uSize;
   if(t>0.&&r>=uRing.x&&r<=uRing.y){
    vec4 ring=ringSample(r,uRing);float z=c-sqrt(max(0.,uSize*uSize-m*m));
    float visible=disc>0.&&t>z?1.-disc:1.,ra=ring.a*visible;
    float combined=ra+a*(1.-ra);col=(ring.rgb*ra+col*a*(1.-ra))/max(combined,.0001);a=combined;
   }
  }
 }
 if(a<=.0001)discard;
 gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`;

const ringFor=sky=>sky.paint?.orbitalArt?.ring;
const ringNormal=ring=>new THREE.Vector3(...(ring?.normal??[0,1,0])).normalize();
const atmosphere=sky=>{const a=sky.paint?.orbitalArt;return new THREE.Vector3(a?.rimPower??2.6,a?.airDepth??1,a?.rimStrength??.85);};
const color = new THREE.Color(), srgb = new THREE.Color();
const byte = value => Math.round(255 * Math.max(0, Math.min(1, value)));
function planetTexture(sky, width) {
  const map = paintMap(sky, width, color, (c, data, k) => {
    srgb.copy(c).convertLinearToSRGB();
    data[k] = byte(srgb.r); data[k + 1] = byte(srgb.g); data[k + 2] = byte(srgb.b);
  });
  const tex = new THREE.DataTexture(map.data, map.width, map.height);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createCelestialView(parent) {
  const group = new THREE.Group(), quad = new THREE.PlaneGeometry(2, 2), made = new Map();
  group.name = 'celestial'; parent.add(group);

  function make(body, width) {
    const sky = body.celestial, ring = ringFor(sky), texture = planetTexture(sky, width);
    const material = new THREE.ShaderMaterial({
      uniforms: { uDir: { value: new THREE.Vector3() }, uSize: { value: 0 }, uExtent:{value:ring?ring.outer+.02:HALO_MAX}, uRing:{value:new THREE.Vector2(ring?.inner??0,ring?.outer??0)},uRingNormal:{value:ringNormal(ring)},uMap: { value: texture },
        uAtmos:{value:atmosphere(sky)}, uSun: { value: new THREE.Vector3().copy(STAR.dir) }, uAir: { value: new THREE.Vector3(...sky.air) },
        uDusk: { value: new THREE.Vector3(...sky.dusk) }, uGlow: { value: new THREE.Vector3(...sky.glow) } },
      vertexShader, fragmentShader, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const mesh = new THREE.Mesh(quad, material);
    mesh.name = 'celestial:' + body.id; mesh.frustumCulled = false;   // drawn between the sky (-100) and the planet below (-90)
    group.add(mesh); made.set(body.id, mesh);
    return mesh;
  }

  // `orbit` is the active orbit zone, or anything else to hide every planet; `skip` is the running skip drive
  function update(orbit, skip) {
    const width = [192, 256, 512, 640][graphicsLevel(G.quality)];
    for (const mesh of made.values()) mesh.visible = false;
    for (const s of sightings(orbit)) {
      const mesh = made.get(s.id) || make(s.body, width), u = mesh.material.uniforms;
      if (u.uMap.value.image.width !== width) {
        const old = u.uMap.value;
        u.uMap.value = planetTexture(s.body.celestial, width);
        old.dispose();
      }
      u.uDir.value.copy(s.dir);
      u.uSize.value = Math.sin(Math.min(.7, s.angle * skipSwell(skip, orbit, s.id)));
      mesh.renderOrder = -95 - s.distance * 1e-7;   // a nearer world passes in front of a farther one
      mesh.visible = true;
    }
  }

  // Private deck walking has its own bounded sky preview. The remote maps
  // and their materials are presentation-only: retire them while that view is
  // active, not just hide them. The shared quad survives so the next live
  // update recreates only the current orbit's actual sightings and quality.
  function suspend() {
    for (const mesh of made.values()) {
      mesh.removeFromParent();
      mesh.material.uniforms.uMap.value.dispose();
      mesh.material.dispose();
    }
    made.clear();
  }
  return { group, update, suspend, materials: () => Array.from(made.values(), mesh => mesh.material) };
}

// A local globe belongs to the loaded orbit. Facility registration and saved
// destinations have a separate lifetime, so they never need to paint it.
export function mountOrbitGlobe(parent, make) {
  let globe=null, level, mounted=false, presentation=true;
  function release(mesh) {
    mesh.removeFromParent();
    // Authored groups such as Habes own their own complete globe lifecycle.
    // The standard globe's surface material owns its atmosphere, map and ring.
    if (typeof mesh.userData?.dispose==='function') mesh.userData.dispose();
    else { if(mesh.geometry)retireGpuResource(mesh.geometry);mesh.material?.dispose(); }
  }
  function clear() {
    if(!globe)return;
    const previous=globe;globe=null;release(previous);
  }
  function replace(nextLevel=graphicsLevel(G.quality)) {
    const next=make(nextLevel);
    try {parent.add(next);}catch(error){release(next);throw error;}
    const previous=globe;globe=next;level=nextLevel;
    if(previous)release(previous);
  }
  return {
    // This is the zone's first-mount receipt, independent of whether its
    // presentation is suspended. Facilities and encounter initialization must
    // still run on a direct Continue into a private ship with no public globe.
    load() {
      if(mounted)return false;
      if(presentation)replace();
      mounted=true;
      return true;
    },
    unload() {
      try{clear();}finally{mounted=false;presentation=true;}
    },
    // Can be set before load, so direct deck recovery never acquires a globe.
    // Repeated calls are no-ops; failed reacquisition stays safely suspended.
    setPresentation(enabled) {
      const next=!!enabled;
      if(next===presentation)return false;
      if(next&&mounted)replace();
      else if(!next)clear();
      presentation=next;
      return true;
    },
    updateQuality() {
      const nextLevel=graphicsLevel(G.quality);
      if(!mounted||!presentation||!globe||level===nextLevel)return;
      replace(nextLevel);
    },
  };
}

// A local globe uses the same unit-sphere texture and light/glow terms as the
// remote disc. One mesh, one map. Caller owns mesh geometry and material;
// disposal of material also disposes the map. Film clones share that lifetime.
export function createLocalGlobe(radius, center, sky, quality = 2) {
  const baseWidth = sky.paint?.orbitalArt?.width ?? 256;
  const tier = graphicsLevel(quality);
  const width = 2 * Math.round(baseWidth * [.5, .75, 1, 1.5][tier] / 2);
  const tex = planetTexture(sky, width);
  const detail=localSurfaceProfile(sky.paint?.orbitalArt,tier);
  const material=new THREE.ShaderMaterial({
    defines:detail?.defines??{},
    uniforms:{...detail?.uniforms,uMap:{value:tex},uAtmos:{value:atmosphere(sky)},uSun:{value:new THREE.Vector3().copy(STAR.dir)},uAir:{value:new THREE.Vector3(...sky.air)},uDusk:{value:new THREE.Vector3(...sky.dusk)},uGlow:{value:new THREE.Vector3(...sky.glow)}},
    vertexShader:'varying vec3 n,w;void main(){n=normalize(position);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 n,w;uniform vec3 uSun,uAir,uDusk,uGlow,uAtmos;uniform sampler2D uMap;
    ${detail?LOCAL_SURFACE_GLSL:''}
    void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float mu=dot(N,uSun),day=smoothstep(-.08,.35,mu);
    vec4 t=texture2D(uMap,vec2(atan(N.z,N.x)*.15915494+.5,asin(clamp(N.y,-1.,1.))*.31830989+.5));
    vec3 painted=t.rgb;
    ${detail?"painted=surfaceDetail(N,painted,uSun,mu,day);":""}
    vec3 col=painted*(.12+.96*max(mu,0.))+uGlow*t.a*(1.-day)*1.15;
    float rim=pow(1.-clamp(dot(N,V),0.,1.),uAtmos.x);
    col=mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*(day*.7+.1),clamp(rim,0.,uAtmos.z));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
  });
  const geometry=new THREE.IcosahedronGeometry(radius,[12, 17, 24, 30][tier]);
  // The globe shader derives its normal and map coordinates from position.
  geometry.deleteAttribute('normal');
  geometry.deleteAttribute('uv');
  const mesh=new THREE.Mesh(indexStaticBatch(geometry),material);
  mesh.position.copy(center);mesh.name='local-planet-globe';
  if(detail)mesh.onBeforeRender=()=>{detail.uniforms.uTime.value=G.time||0;};
  // The physical globe and its geographic paint are unchanged. A modest
  // back-facing shell shades the atmosphere beyond the true solid limb.
  // Depth-testing against the globe keeps its surface colors and all local
  // foreground geometry intact; no new texture or gameplay collision.
  const outer=atmosphereRadius(material.uniforms.uAtmos.value.y);
  const airGeometry=new THREE.IcosahedronGeometry(radius*outer,[8,12,16,20][tier]);
  airGeometry.deleteAttribute('normal');airGeometry.deleteAttribute('uv');
  const airMaterial=new THREE.ShaderMaterial({
    uniforms:{uOuter:{value:outer},uAtmos:material.uniforms.uAtmos,uSun:material.uniforms.uSun,uAir:material.uniforms.uAir,uDusk:material.uniforms.uDusk},
    vertexShader:'varying vec3 n,w;void main(){n=normalize(position);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 n,w;uniform float uOuter;uniform vec3 uAtmos,uSun,uAir,uDusk;${haloGLSL}
    void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float mu=dot(N,V);
      float h=uOuter*sqrt(max(0.,1.-mu*mu)),px=fwidth(h)+1e-4;
      vec3 tangent=N-mu*V;float light=dot(tangent/max(length(tangent),1e-5),uSun);
      vec4 air=haloColor(light,uAir,uDusk);float a=air.a*haloDensity(h,uAtmos.y)*smoothstep(1.-px,1.+px,h);
      if(a<=.001)discard;gl_FragColor=vec4(air.rgb,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false,depthTest:true,side:THREE.BackSide
  });
  const shell=new THREE.Mesh(indexStaticBatch(airGeometry),airMaterial);
  shell.name='local-atmosphere-shell';shell.renderOrder=-1;mesh.add(shell);
  const ring=ringFor(sky);
  let ringMesh=null;
  if(ring){
    const ringMat=new THREE.ShaderMaterial({
      uniforms:{uRing:{value:new THREE.Vector2(ring.inner,ring.outer)},uRadius:{value:radius}},
      vertexShader:'uniform float uRadius;varying vec2 ringPoint;void main(){ringPoint=position.xy/uRadius;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform vec2 uRing;varying vec2 ringPoint;${ringGLSL}
        void main(){gl_FragColor=ringSample(length(ringPoint),uRing);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
      transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide
    });
    ringMesh=new THREE.Mesh(new THREE.RingGeometry(radius*ring.inner,radius*ring.outer,80,1),ringMat);
    ringMesh.name='local-original-ring';ringMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ringNormal(ring));mesh.add(ringMesh);
  }
  let released=false;
  material.addEventListener('dispose',()=>{if(released)return;released=true;tex.dispose();retireGpuResource(shell.geometry);airMaterial.dispose();shell.removeFromParent();if(ringMesh){retireGpuResource(ringMesh.geometry);ringMesh.material.dispose();ringMesh.removeFromParent();ringMesh=null;}});
  return mesh;
}
