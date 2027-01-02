// Matched software WebGL witness: real armed/fallen models, no simulation steps between the original and packed body submissions.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {open}=require('./lib.cjs');
(async()=>{const [b,p]=await open({w:844,h:390,touch:true,freePointer:true});try{
const rows=await p.evaluate(async()=>{
 const {G,THREE,V3}=await import('/js/core.js'),{zoneRoot}=await import('/js/world.js');const {spawnTroops,removeEnts}=await import('/js/combat.js'),{animatePerson}=await import('/js/people.js'),{compactWaterlineInfantry}=await import('/js/kh-cast-render.js');
 G.zone='kharuun';zoneRoot(G.zone);G.flags={};G.ents=[];G.quality=0;
 const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setSize(844,390,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x352b24);scene.add(new THREE.HemisphereLight(0xaed6e9,0x60544a,2.4));const sun=new THREE.DirectionalLight(0xffe6bc,3.7);sun.position.set(-4,7,5);scene.add(sun);
 const cam=new THREE.PerspectiveCamera(35,844/390,.01,50);cam.position.set(3,2,4);cam.lookAt(0,.8,0);
 function sample(){renderer.render(scene,cam);const cv=document.createElement('canvas');cv.width=844;cv.height=390;const ctx=cv.getContext('2d');ctx.drawImage(renderer.domElement,0,0);return {draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,data:ctx.getImageData(0,0,844,390).data,png:cv.toDataURL('image/png').split(',')[1]};}
 const rows=[];for(const type of ['trooper','officer','marksman','baton','rebel']){const actor=spawnTroops(type,type==='rebel'?'kindling':'dominion',[V3()],{alert:true})[0],g=actor.group;scene.add(g);
  for(const [label,pose] of [['aim',{speed:1.5,aim:1,pitch:.2}],['fallen',{dead:1}]]){
   for(let k=0;k<60;k++)animatePerson(g,pose,1/60);const before=sample(),release=compactWaterlineInfantry(g);if(!release)throw Error(type+' unsupported');const after=sample();release();let changed=0,total=0,max=0;for(let k=0;k<before.data.length;k++){const d=Math.abs(before.data[k]-after.data[k]);changed+=d>2;total+=d;max=Math.max(max,d);}rows.push({type,label,before:before.draws,after:after.draws,triangles:[before.triangles,after.triangles],changed,mean:total/before.data.length,max,pngBefore:before.png,pngAfter:after.png});
  }removeEnts([actor]);
 }renderer.dispose();renderer.forceContextLoss();return rows;
});for(const{pngBefore,pngAfter,...r}of rows){console.log(JSON.stringify(r));assert.equal(r.before-r.after,12);assert.equal(r.triangles[0],r.triangles[1]);assert.ok(r.changed/(844*390*4)<.001&&r.mean<.04,JSON.stringify(r));for(const[label,png]of [['before',pngBefore],['after',pngAfter]])fs.writeFileSync(path.join(__dirname,'shots',r.type+'-'+r.label+'-rigid-'+label+'.png'),Buffer.from(png,'base64'));}assert.equal(p.errs.length,0);console.log('PASS matched five active/fallen figures, unchanged accessory geometry and shading.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
