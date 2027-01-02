// Eight new archetypes use the actual runtime profile, animation rig and finite
// shared blade geometry. Legacy forms remain exact and independent.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const F=await import('../js/stillblade-forms.js');
const {THREE}=await import('../js/core.js');
const {makePerson,setHeroBlade,disposeHeroBlade,animatePerson,LOOKS}=await import('../js/people.js');
const base={dur:.42,dmg:32,reach:2.6,arc:55,pitch:1,trail:[]},forms=F.WORKSHOP_BLADE_FORMS;
assert.equal(F.BLADE_FORMS.length,12);assert.equal(F.BLADE_COLORS.length,8);
assert.equal(F.ALL_BLADE_FORMS.length,44);assert.equal(forms.length,32);
assert.equal(F.swingSpec(base,F.FORM_BY_ID.standard),base);
assert.equal(new Set(F.ALL_BLADE_FORMS.map(f=>F.FRAME_ID(f))).size,44);
assert.equal(new Set(F.ALL_BLADE_FORMS.map(f=>f.name)).size,44);
assert.equal(new Set(forms.map(f=>JSON.stringify(f.shape))).size,8);
const profiles=new Map(),rig=makePerson({...LOOKS.hero,blade:true}),seen=new Set();
let last=null,swaps=0;
const meshesOf=group=>{const out=[];group.traverse(m=>{if(m.isMesh&&!m.userData?.ownedBladeTrail)out.push(m.geometry);});return out;};
for(const archetype of F.BLADE_ARCHETYPES){
  const choices=forms.filter(f=>f.archetype===archetype.id);
  assert.deepEqual(choices.map(f=>f.tier),[1,2,3,4]);
  let previous=null,shared=null;
  for(const f of choices){
    assert.equal(F.bladeForm(F.FRAME_ID(f)),f);
    assert.ok(f.bonus&&Object.values(f.bonus).every(Number.isFinite));
    const l=F.swingSpec(base,f),h=F.swingSpec(base,f,true),p=f.profile;
    assert.ok([l.dur,l.dmg,l.reach,l.arc,h.dur,h.dmg,p.deflect,p.charge].every(n=>Number.isFinite(n)&&n>0));
    if(previous){
      assert.ok(l.dmg>previous.light.dmg&&l.dur<previous.light.dur&&h.dmg>previous.heavy.dmg&&h.dur<previous.heavy.dur);
      for(const k of ['reach','arc','chain','cap','rear'])assert.equal(p[k],previous.form.profile[k]);
      assert.ok(f.level>previous.form.level&&f.value>previous.form.value);
    }else profiles.set(archetype.id,{l,h,p});
    previous={light:l,heavy:h,form:f};
    setHeroBlade(rig,f,0x39ff14);const j=rig.userData.j,blade=j.blade;
    assert.equal(blade.parent,j.foreR);assert.equal(!!j.bladeOff,f.shape.type==='dual');
    if(j.bladeOff)assert.equal(j.bladeOff.parent,j.foreL);
    if(last){assert.equal(last.parent,null,'old form detached');swaps++;}
    blade.visible=true;blade.userData.setOn(1);
    if(j.bladeOff){j.bladeOff.visible=true;j.bladeOff.userData.setOn(1);}
    animatePerson(rig,{blade:1,swing:{kind:0,t:.5}},.016);rig.updateMatrixWorld(true);
    const g=meshesOf(blade),size=new THREE.Box3().setFromObject(blade).getSize(new THREE.Vector3());
    assert.ok(g.length>=3&&g.length<=22&&Number.isFinite(size.length()));
    if(shared)assert.ok(g.length===shared.length&&g.every((geo,i)=>geo===shared[i]),'tier changes reuse exact shared mesh geometry');
    else {shared=g;seen.add(g.map(geo=>geo.attributes.position?.count||0).join(',')+'|'+size.length().toFixed(3)+'|'+!!j.bladeOff);}
    if(f.shape.type==='staff'){assert.ok(F.bladeArcContains(-1,l.arc,f),'actual rear sweep role');assert.ok(blade.children.some(c=>Number(c.rotation?.y).toFixed(3)===Math.PI.toFixed(3)),'actual rear ribbon branch');}
    last=blade;setHeroBlade(rig,f,0x39ff14);assert.equal(j.blade,last,'same selection no new instance');
  }
}
assert.equal(seen.size,8,'eight physically distinct archetype silhouettes');
const service=profiles.get('service'),short=profiles.get('lantern'),long=profiles.get('horizon'),dual=profiles.get('twinwake'),guard=profiles.get('gateward'),reed=profiles.get('reed'),slab=profiles.get('breakwater');
assert.ok(short.l.reach<service.l.reach&&short.l.dur<service.l.dur);
assert.ok(long.l.reach>service.l.reach&&long.l.dur>service.l.dur);
assert.ok(dual.p.chain>service.p.chain&&dual.l.dmg<service.l.dmg);
assert.ok(guard.p.deflect>service.p.deflect&&guard.p.charge>service.p.charge);
assert.equal(reed.p.cap,1);assert.ok(reed.p.riposte>service.p.riposte);
assert.ok(slab.h.dmg>service.h.dmg&&slab.h.dur>service.h.dur);
const active=rig.userData.j.blade;let disposals=0,trail=0;
active.traverse(m=>{if(m.userData?.ownedBladeTrail){trail++;m.geometry.addEventListener('dispose',()=>disposals++);}});
disposeHeroBlade(rig);assert.equal(disposals,trail);assert.equal(active.parent,null);
assert.equal(F.BLADE_COMPONENTS.length,8);
for(const slot of ['blade','grip'])assert.deepEqual(F.BLADE_COMPONENTS.filter(d=>d.slot===slot).map(d=>d.tier),[1,2,3,4]);
assert.ok(F.BLADE_COMPONENTS.every(d=>d.drop===false&&d.req.level>=1&&['blade','hush'].includes(d.req.flag)&&Object.values(d.fx).every(Number.isFinite)));
console.log(JSON.stringify({legacy:12,archetypes:seen.size,frames:forms.length,sharedShapeKeys:8,swaps,trailDisposals:disposals,colors:F.BLADE_COLORS.length,components:F.BLADE_COMPONENTS.length}));
