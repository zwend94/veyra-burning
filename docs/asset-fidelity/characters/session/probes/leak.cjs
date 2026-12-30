const {open}=require('../../../../../tests/lib.cjs');(async()=>{const [b,p]=await open({w:400,h:400,init:["localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 2 }))"]});await p.startHalden();await p.sim(.3);
console.log(JSON.stringify(await p.evaluate(async()=>{const A=await import('/js/act1-projection.js');const L=await import('/js/asset-library.js');
const V=VB.P.pos.constructor,at=VB.P.rig.position.clone(),sl=ms=>new Promise(r=>setTimeout(r,ms)),c=VB.cam;c.position.copy(at).add(new V(-3,5.5,5));c.updateMatrixWorld();const out=[];const n=t=>{VB.draw();out.push([t,VB.renderer.info.memory.geometries,VB.renderer.info.memory.textures,L.assetResources().leases]);};
const m=async()=>{const s=A.mountMalek(at,VB.P.rig.parent);for(let i=0;i<300&&!s.rig.userData.figure.active;i++){s.update(1/30);await sl(20);}VB.draw();s.remove();};
n('start');await sl(3200);n('idle');await m();n('m1');await sl(3200);n('cold1');await sl(2000);n('idle');await m();await m();await m();n('m4');await sl(3200);n('cold4');for(let i=0;i<4;i++)await m();await sl(3200);n('cold8');return out;})));
await b.close();})();
