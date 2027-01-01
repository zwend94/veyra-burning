// Presentation-only private capital walking view. No orbit, collision, fleet,
// mission or save state is changed; the live scene returns before the next
// render after helm/docking/launch. The preview uses the shared celestial
// registry and authored paint, never a per-planet lookup or a live planet mesh.
import { THREE } from './core.js';
import { homeBody, paintMap, STAR } from './celestial.js';
import { retireGpuResource } from './gpu.js';

const WIDTH = 192, EMPTY = Object.freeze([]);
const vertex = `varying vec3 n,w;void main(){n=normalize(position);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const fragment = `varying vec3 n,w;uniform sampler2D uMap;uniform vec3 uSun,uAir,uDusk,uGlow;
void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float mu=dot(N,uSun),day=smoothstep(-.08,.35,mu);
 vec4 t=texture2D(uMap,vec2(atan(N.z,N.x)*.15915494+.5,asin(clamp(N.y,-1.,1.))*.31830989+.5));
 vec3 col=t.rgb*(.12+.96*max(mu,0.))+uGlow*t.a*(1.-day)*1.15;
 float rim=pow(1.-clamp(dot(N,V),0.,1.),2.6);
 col=mix(col,mix(uDusk,uAir,smoothstep(-.05,.4,mu))*(day*.7+.1),rim*.85);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

// The actual body and its relative direction both come from current state. This
// sphere is a bounded representation, not the actual planet, a target, or a
// chart destination; its entire lifetime belongs to this view.
function makePreview(body) {
  const sky=body.celestial, color=new THREE.Color(), srgb=new THREE.Color();
  const byte=v=>Math.round(255*Math.max(0,Math.min(1,v)));
  const map=paintMap(sky,WIDTH,color,(c,data,k)=>{
    srgb.copy(c).convertLinearToSRGB();data[k]=byte(srgb.r);data[k+1]=byte(srgb.g);data[k+2]=byte(srgb.b);
  });
  const texture=new THREE.DataTexture(map.data,map.width,map.height);
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.minFilter=texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;
  const material=new THREE.ShaderMaterial({name:'capital walking planet preview',vertexShader:vertex,fragmentShader:fragment,depthTest:true,depthWrite:false,
    uniforms:{uMap:{value:texture},uSun:{value:new THREE.Vector3().copy(STAR.dir)},uAir:{value:new THREE.Vector3(...sky.air)},uDusk:{value:new THREE.Vector3(...sky.dusk)},uGlow:{value:new THREE.Vector3(...sky.glow)}}});
  const geometry=new THREE.SphereGeometry(1,32,16);geometry.deleteAttribute('normal');geometry.deleteAttribute('uv');
  const mesh=new THREE.Mesh(geometry,material);mesh.name='capital walking planet preview';mesh.renderOrder=-90;mesh.frustumCulled=false;mesh.visible=false;
  return {body,mesh,geometry,material,texture,dispose(){mesh.removeFromParent();retireGpuResource(geometry);material.dispose();texture.dispose();}};
}

// Only ordinary foot movement inside the selected owned, locally mounted deck
// is eligible. Historical deck, cutscenes, helm in every perspective and guided
// docking/launch remain exactly the existing live world rendering path.
export function keepWalkingPreview({state,deck,berth,historical=false}) {
  return !!(state&&deck?.aboard&&berth&&deck.berth===berth&&berth.pl?.zone===state.zone&&state.mode==='foot'&&!historical&&!state.prologueActive&&!state.crossing&&!state.skip);
}
export function walkingViewEligible(context) {
  return !!(keepWalkingPreview(context)&&!context.helmActive&&!context.deck.free&&context.orbitRoot?.children?.includes(context.berth.cap?.group));
}

// Preserve the exact immediate child of the orbit root containing an explicitly
// retained object; do not detach or reparent anything for the renderer.
function rootChild(root,object) {
  while(object?.parent&&object.parent!==root)object=object.parent;
  return object?.parent===root?object:null;
}

// The caller supplies the live scene, current orbit root and normal render
// function. The existing stencil bridge window can draw the normal detailed sky
// plus this cheap proxy; only the selected berth and its local actors/craft are
// submitted from the live orbit. Global local FX, lights, player and crowd are
// untouched. Existing external resources remain mounted, so this only reduces
// drawing; it is deliberately not a claim of orbital memory release.
export function createCapitalWalkingView({scene,resolveBody=homeBody,previewFactory=makePreview}) {
  if(!scene?.add)throw new Error('Walking capital view requires the live scene');
  let preview=null,zone=null,failed=false,last={active:false,hidden:0,body:null,textureBytes:0,triangles:0};
  const dir=new THREE.Vector3();
  function clear() {preview?.dispose();preview=null;zone=null;failed=false;}
  function sync(context) {
    if(!keepWalkingPreview(context)){clear();return;}
    if(zone!==context.state.zone){clear();zone=context.state.zone;}
  }
  function position(context) {
    if(!preview&&!failed)try {
      const body=resolveBody(zone);if(body){preview=previewFactory(body);scene.add(preview.mesh);}else failed=true;
    } catch {preview?.dispose();preview=null;failed=true;}
    if(!preview)return false;
    const p=preview.body.celestial.position,cam=context.camera;
    if(!cam?.position||!Number.isFinite(cam.far)||cam.far<=0)return false;
    dir.set(p.x,p.y,p.z).sub(cam.position);const distance=dir.length(),radius=preview.body.celestial.radius;
    if(!Number.isFinite(distance)||distance<=radius||radius<=0)return false;
    // Same angular ratio on a low-cost stand-in, capped to avoid intersecting
    // the camera or the far plane. The real detailed starfield remains behind it.
    const far=cam.far*.54,relative=Math.min(.8,radius/distance);
    preview.mesh.position.copy(cam.position).addScaledVector(dir,far/distance);preview.mesh.scale.setScalar(far*relative);
    return true;
  }
  function draw(context,render) {
    sync(context);
    if(!walkingViewEligible(context)) {last={active:false,hidden:0,body:null,textureBytes:0,triangles:0};return render();}
    const {state,deck,berth,orbitRoot,liveCelestial}=context,keep=new Set([berth.cap.group]);
    const add=o=>{const child=rootChild(orbitRoot,o);if(child)keep.add(child);};
    for(const v of state.vehicles||EMPTY)if(deck.carries?.(v))add(v.group);
    // Conservatively keep actual ground combat actors in this orbit unless the
    // caller supplies its own established on-deck test. They are not fleet/celestial
    // visuals and must never disappear during legitimate hostile boarding.
    for(const e of state.ents||EMPTY)if(e.kind==='troop'&&e.zone===state.zone&&(!context.localActor||context.localActor(e)))add(e.group);
    for(const o of context.preserve||EMPTY)add(o);
    const hidden=[];
    const hide=o=>{if(o?.visible){hidden.push(o);o.visible=false;}};
    const show=position(context),prior=preview?.mesh.visible;
    try {
      for(const o of orbitRoot.children)if(!keep.has(o))hide(o);
      hide(liveCelestial);if(preview)preview.mesh.visible=show;
      last={active:true,hidden:hidden.length,body:show?preview.body.id:null,textureBytes:preview?.texture.image.data.byteLength||0,triangles:preview?.geometry.index.count/3||0};
      return render();
    } finally {
      if(preview)preview.mesh.visible=prior;
      for(const o of hidden)o.visible=true;
    }
  }
  return {draw,clear,dispose:clear,stats:()=>({...last})};
}
