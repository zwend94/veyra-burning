// Draws the planets of the shared sky (celestial.js). Each distant planet is one camera-facing quad that shades a
// sphere per pixel: two triangles, one draw, one small surface map painted the first time it is seen and kept.
// It is a backdrop: drawn over the sky and under everything else, with no depth, so it can never be flown into.
import { THREE, G } from './core.js';
import { STAR, sightings, skipSwell, paintMap } from './celestial.js';

const FAR = 60000, HALO = 1.16;   // drawn inside the camera's far plane; HALO is the atmosphere's reach in radii
const vertexShader = `uniform vec3 uDir; uniform float uSize; varying vec3 w;
void main(){float e=min(uSize*${HALO.toFixed(2)},.9),q=e/sqrt(1.-e*e);
 vec3 r=normalize(cross(uDir,abs(uDir.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.))),u=cross(r,uDir);
 w=cameraPosition+uDir*${FAR.toFixed(1)}+(r*position.x+u*position.y)*q*${(FAR * 1.04).toFixed(1)};
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
// uSize is the sine of the angular radius; h is the ray's miss distance from the centre, in planet radii
const fragmentShader = `uniform vec3 uDir,uSun,uAir,uDusk,uGlow; uniform float uSize; uniform vec3 uAtmos; uniform sampler2D uMap; varying vec3 w;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
void main(){vec3 d=normalize(w-cameraPosition);float c=dot(d,uDir);vec3 side=d-uDir*c;float m=length(side),h=m/uSize,px=fwidth(h)+1e-4;
 if(c<=0.||h>${HALO.toFixed(2)})discard;
 float disc=1.-smoothstep(1.-px,1.+px,h);vec3 col=vec3(0.);float halo=0.;
 if(disc>0.){float z=sqrt(max(0.,uSize*uSize-m*m));vec3 N=normalize(d*(c-z)-uDir);
  vec4 t=texture2D(uMap,vec2(atan(N.z,N.x)*.15915494+.5,asin(clamp(N.y,-1.,1.))*.31830989+.5));
  float mu=dot(N,uSun),day=smoothstep(-.08,.35,mu);
  col=t.rgb*(.12+.96*max(mu,0.));
  float spot=step(.72,h3(floor(N*150.)));
  col+=uGlow*t.a*(1.-day)*(.3+1.5*spot);
  float rim=pow(1.-clamp(dot(N,-d),0.,1.),uAtmos.x);
  col=mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*(day*.7+.1),clamp(rim,0.,uAtmos.z));}
 if(h>1.-px){float k=clamp((h-1.)/(${(HALO - 1).toFixed(2)}*uAtmos.y),0.,1.),mu=dot(side/max(m,1e-6),uSun);
  halo=(1.-k)*(1.-k)*(.14+.66*smoothstep(-.35,.25,mu))*(1.-disc);
  col=mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*.75,halo/max(disc+halo,1e-4));}
 float a=disc+halo;
 gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`;

const atmosphere=sky=>{const a=sky.paint?.orbitalArt;return new THREE.Vector3(a?.rimPower??2.6,a?.airDepth??1,a?.rimStrength??.85);};
export function createCelestialView(parent) {
  const group = new THREE.Group(), quad = new THREE.PlaneGeometry(2, 2), made = new Map(), color = new THREE.Color(), srgb = new THREE.Color();
  group.name = 'celestial'; parent.add(group);
  const write = (c, data, k) => { srgb.copy(c).convertLinearToSRGB(); data[k] = Math.round(Math.min(1, srgb.r) * 255); data[k + 1] = Math.round(Math.min(1, srgb.g) * 255); data[k + 2] = Math.round(Math.min(1, srgb.b) * 255); };

  function make(body) {
    const sky = body.celestial, map = paintMap(sky, G.quality > 1 ? 512 : 256, color, write);
    const texture = new THREE.DataTexture(map.data, map.width, map.height);
    texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = THREE.RepeatWrapping;
    texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.generateMipmaps = false; texture.needsUpdate = true;
    const material = new THREE.ShaderMaterial({
      uniforms: { uDir: { value: new THREE.Vector3() }, uSize: { value: 0 }, uMap: { value: texture },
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
    for (const mesh of made.values()) mesh.visible = false;
    for (const s of sightings(orbit)) {
      const mesh = made.get(s.id) || make(s.body), u = mesh.material.uniforms;
      u.uDir.value.copy(s.dir);
      u.uSize.value = Math.sin(Math.min(.7, s.angle * skipSwell(skip, orbit, s.id)));
      mesh.renderOrder = -95 - s.distance * 1e-7;   // a nearer world passes in front of a farther one
      mesh.visible = true;
    }
  }

  return { group, update };
}

// A local globe uses the same unit-sphere texture and light/glow terms as the
// remote disc. One mesh, one map. Caller owns mesh geometry and material;
// disposal of material also disposes the map. Existing persistent/film clones
// retain their original shared ownership.
export function createLocalGlobe(radius, center, sky) {
  const color = new THREE.Color(), srgb = new THREE.Color();
  const map=paintMap(sky,sky.paint?.orbitalArt?.width??256,color,(c,d,k)=>{
    srgb.copy(c).convertLinearToSRGB();
    for(const [i,v] of [srgb.r,srgb.g,srgb.b].entries())d[k+i]=Math.round(255*Math.max(0,Math.min(1,v)));
  });
  const tex=new THREE.DataTexture(map.data,map.width,map.height);
  tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;
  tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
  const material=new THREE.ShaderMaterial({
    uniforms:{uMap:{value:tex},uAtmos:{value:atmosphere(sky)},uSun:{value:new THREE.Vector3().copy(STAR.dir)},uAir:{value:new THREE.Vector3(...sky.air)},uDusk:{value:new THREE.Vector3(...sky.dusk)},uGlow:{value:new THREE.Vector3(...sky.glow)}},
    vertexShader:'varying vec3 n,w;void main(){n=normalize(position);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 n,w;uniform vec3 uSun,uAir,uDusk,uGlow,uAtmos;uniform sampler2D uMap;
    void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float mu=dot(N,uSun),day=smoothstep(-.08,.35,mu);
    vec4 t=texture2D(uMap,vec2(atan(N.z,N.x)*.15915494+.5,asin(clamp(N.y,-1.,1.))*.31830989+.5));
    vec3 col=t.rgb*(.12+.96*max(mu,0.))+uGlow*t.a*(1.-day)*1.15;
    float rim=pow(1.-clamp(dot(N,V),0.,1.),uAtmos.x);
    col=mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*(day*.7+.1),clamp(rim,0.,uAtmos.z));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
  });
  material.addEventListener('dispose',()=>tex.dispose());
  const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(radius,24),material);
  mesh.position.copy(center);mesh.name='local-planet-globe';return mesh;
}
