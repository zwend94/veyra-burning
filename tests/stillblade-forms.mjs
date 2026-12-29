import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G, THREE } = await import('../js/core.js');
const F = await import('../js/stillblade-forms.js');
const R = await import('../js/rpg.js');
const M = await import('../js/merchants.js');
const { stow, unstow, upgrade } = await import('../js/saves.js');
const { makePerson, setHeroBlade, disposeHeroBlade, animatePerson, LOOKS } = await import('../js/people.js');
const check = (name, f) => { f(); console.log('ok  ' + name); };

check('twelve original frames across five tiers reuse six hilt geometries and register as equipment', () => {
  assert.equal(F.BLADE_FORMS.length, 12);
  assert.equal(new Set(F.BLADE_FORMS.map(f => f.shape.type)).size, 6);
  assert.deepEqual([...new Set(F.BLADE_FORMS.map(f => f.rarity))].sort(), [0, 1, 2, 3, 4]);
  assert.equal(new Set(F.BLADE_FORMS.map(f => f.name)).size, 12);
  assert.ok(F.BLADE_FORMS.every(f => R.def(F.FRAME_ID(f))?.slot === 'frame'));
  assert.equal(F.bladeForm(null).id, 'standard'); assert.equal(F.bladeForm('bad').id, 'standard');
});
const base = { dur:.42,dmg:32,reach:2.6,arc:55,pitch:1,trail:[] };
check('default exact legacy profile and distinct gameplay trade-offs', () => {
  assert.equal(F.swingSpec(base,F.FORM_BY_ID.standard), base);
  const v = Object.fromEntries(F.BLADE_FORMS.map(f => [f.id,F.swingSpec(base,f)]));
  assert.ok(v.duet.dur < base.dur && v.duet.reach < base.reach && F.FORM_BY_ID.duet.profile.chain === 4);
  assert.ok(v.ballast.dmg > base.dmg && v.ballast.dur > base.dur && F.FORM_BY_ID.ballast.profile.chain === 2);
  assert.ok(F.FORM_BY_ID.bolster.profile.deflect > 1 && F.FORM_BY_ID.bolster.profile.charge > 1);
  assert.ok(F.FORM_BY_ID.cant.profile.cap === 1 && F.FORM_BY_ID.cant.profile.riposte > 1 && v.cant.arc < base.arc);
  assert.ok(F.bladeArcContains(-1, v.counterpoise.arc,F.FORM_BY_ID.counterpoise));
  assert.equal(F.bladeArcContains(-1,base.arc,F.FORM_BY_ID.standard),false);
  assert.equal(F.bladeArcContains(0,base.arc,F.FORM_BY_ID.cant),false);
});
check('frame equipment keeps grip and keystone independent and respects story/level', () => {
  G.flags = {}; R.rpgLoad({ xp:R.xpFor(12) }); const f=R.give('blade_frame_duet'), key=R.give('plain_key'), grip=R.give('cord_grip');
  assert.equal(R.equip(f.uid),false); G.flags.blade=1; assert.equal(R.equip(key.uid),'blade');
  assert.equal(R.equip(grip.uid),'grip'); assert.equal(R.equip(f.uid),'frame');
  assert.equal(R.currentBladeForm().id,'duet'); assert.equal(R.equippedItem('blade').id,'plain_key');
  assert.equal(R.equippedItem('grip').id,'cord_grip');
  R.unequip('frame'); assert.equal(R.currentBladeForm().id,'standard');
});
check('the production merchants and Odessa bench expose actual forms; recipes obey unlocks', () => {
  G.flags={}; R.rpgLoad({xp:R.xpFor(18)}); G.cargo={scrap:200,ore:200,lumen:200}; G.credits=20000;
  assert.equal(R.canCraft('form_duet').ok,false);
  G.flags.blade=1;
  for (const f of F.BLADE_FORMS.filter(f => f.id !== 'standard')) {
    const r=R.craft('form_'+f.id); assert.equal(r.ok,true); assert.equal(r.item.id,F.FRAME_ID(f));
  }
  const rows=M.merchant('s_zenith_outfitter').stock;
  assert.ok(F.BLADE_FORMS.every(f => rows.some(e => e[0]===F.FRAME_ID(f)&&e[2]?.flag==='blade')));
});
check('mastery awards bounded progress per landed action, colors need ownership', () => {
  G.flags={blade:1}; R.rpgLoad({xp:R.xpFor(5)});
  const f=R.give('blade_frame_duet'); R.equip(f.uid);
  assert.equal(R.selectBladeColor(4),false); assert.equal(R.selectBladeColor(1),false);
  assert.equal(R.grantBladeColor('cyan'),true); assert.equal(R.selectBladeColor(1),true);
  assert.equal(R.currentBladeColor().id,'cyan');
  let ranks=0; for(let i=0;i<220;i++) if(R.practiceBlade()) ranks++;
  assert.equal(ranks,3); assert.equal(R.bladeMastery(),180); assert.equal(R.bladeMasteryRank(),3);
  R.unequip('frame'); assert.equal(R.practiceBlade(),false);
  assert.equal(R.bladeMastery(F.FORM_BY_ID.duet),180);
});
check('Format-2 extension round-trips new form and components; old saves retain standard', () => {
  G.flags={blade:1,hush:1}; R.rpgLoad({xp:R.xpFor(12)});
  const f=R.give('blade_frame_ballast'), g=R.give('cord_grip'); R.equip(f.uid); R.equip(g.uid); R.grantBladeColor('azure'); R.selectBladeColor('azure');
  const snapshot={v:2,story:4,flags:G.flags,rpgx:{rpg:R.rpgSave()},credits:50}, stored=stow(snapshot);
  assert.ok(stored.flags.ext.gear.some(i=>i.slot==='frame')); assert.ok(!stored.rpgx.rpg.inventory.some(i=>i.slot==='frame'));
  const loaded=unstow(upgrade(JSON.parse(JSON.stringify(stored)),{}),R.CAP);
  R.rpgLoad(loaded.rpgx.rpg); G.flags=loaded.flags;
  assert.equal(R.currentBladeForm().id,'ballast'); assert.equal(R.equippedItem('grip').id,'cord_grip');
  assert.equal(R.currentBladeColor().id,'azure');
  R.rpgLoad({xp:1000,skills:{keen:2}}); assert.equal(R.currentBladeForm().id,'standard'); assert.equal(R.rank('keen'),2);
});
check('real animated rig builds twelve distinct procedural silhouettes and swaps without retained instance trails', () => {
  const rig=makePerson({...LOOKS.hero,blade:true}), signatures=new Set(); let prior=null;
  for(const f of F.BLADE_FORMS){
    setHeroBlade(rig,f,0xffb347); const j=rig.userData.j; const blade=j.blade;
    assert.ok(blade && blade.parent===j.foreR); assert.equal(!!j.bladeOff,f.shape.type==='dual');
    if(prior&&prior!==blade) assert.equal(prior.parent,null);
    blade.visible=true; blade.userData.setOn(1);
    if(j.bladeOff){j.bladeOff.visible=true;j.bladeOff.userData.setOn(1);}
    animatePerson(rig,{blade:1,swing:{kind:0,t:.5}},.016);
    rig.updateMatrixWorld(true);
    const meshes=[]; blade.traverse(m=>{if(m.isMesh&&m.visible)meshes.push(m.geometry.attributes.position?.count||0);});
    const box=new THREE.Box3().setFromObject(blade), size=box.getSize(new THREE.Vector3());
    const signature=[...meshes.map(x=>x),f.id==='duet'?2:1,+size.length().toFixed(3)].join(',');
    signatures.add(signature);
    console.log('model',f.id,'meshes',meshes.length,'triangle vertices',meshes.reduce((n,v)=>n+v,0));
    assert.ok(meshes.length>3&&meshes.length<=22&&Number.isFinite(size.length()));
    prior=blade;
  }
  assert.equal(signatures.size,12);
  const before=rig.userData.j.blade; setHeroBlade(rig,F.BLADE_FORMS.at(-1),0xffb347);
  assert.equal(rig.userData.j.blade,before,'same frame/color rebuilt every call');
  const geo=[]; before.traverse(m=>{if(m.userData?.ownedBladeTrail)geo.push(m.geometry)});
  let disposed=0; for(const g of geo)g.addEventListener('dispose',()=>disposed++);
  disposeHeroBlade(rig); assert.equal(disposed,geo.length); assert.equal(before.parent,null);
});
