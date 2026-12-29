// Real desktop/touch equipment, form drawing and input swing checks. The
// fixture stages owned frames and opponents; it does not shortcut the swing.
const lib = require('./lib.cjs');
const touch = process.argv.includes('touch');
lib.run(async p => {
  const setup = await p.evaluate(async () => {
    const { G, P } = VB, R = await import('/js/rpg.js'), F = await import('/js/stillblade-forms.js'), { groundAt, lineClear } = await import('/js/world.js');
    VB.ui.close(); VB.spawnAt('halden'); G.story = 99; VB.missions.start(); G.flags.blade = G.flags.hush = G.flags.met_blade = G.flags.met_hush = 1;
    R.rpgLoad({xp:R.xpFor(20)}); const V=P.pos.constructor; let spot;
    for (const n of G.places.find(q=>q.id==='halden').nodes) {
      for(let k=0;k<24&&!spot;k++) {
        const yaw=k/24*2*Math.PI,x=Math.sin(yaw),z=Math.cos(yaw);
        const has = d => Math.abs(groundAt(n[0]+x*d,n[1]+1,n[2]+z*d)-n[1])<.3 && lineClear(new V(n[0],n[1]+1,n[2]),new V(n[0]+x*d,n[1]+1,n[2]+z*d));
        if([-3,-2,-1,1,2,3,4].every(has))spot={n,x,z,yaw};
      }
      if(spot)break;
    }
    window.Q={R,F,spot};
    return !!spot;
  });
  p.ok(setup,'fixture selects contiguous open arena'); if(!setup)return;
  for(const id of ['standard','duet','counterpoise','bolster','cant','ballast','ember','tally','listener','wardline','convergence','vigil']){
    const result=await p.evaluate(async ({id,touch})=>{
      const {G,P}=VB,{R,F,spot}=Q; const f=F.FORM_BY_ID[id],V=P.pos.constructor;
      G.api.removeEnts(G.ents.filter(e=>e.kind==='troop')); (await import('/js/fx.js')).clearBolts(); G.api.clearHeat(); G.resetPowers();
      const run=(s,each)=>{for(let i=0;i<Math.round(s*60);i++){each?.();VB.step(1/60);}};
      const btn=(act,down)=>{
        if(touch){const el=document.querySelector(`[data-act="${act}"]`),r=el.getBoundingClientRect(),t=new Touch({identifier:7,target:el,clientX:r.x+r.width/2,clientY:r.y+r.height/2});el.dispatchEvent(new TouchEvent(down?'touchstart':'touchend',{bubbles:true,cancelable:true,touches:down?[t]:[],changedTouches:[t]}));}
        else B.mouse(act==='fire'?0:2,down);
      };
      const tap=a=>{btn(a,true);run(.025);btn(a,false);run(.05);};
      P.body.p.set(spot.n[0],spot.n[1]+.05,spot.n[2]);P.body.v.set(0,0,0);P.camYaw=spot.yaw+Math.PI;P.yaw=spot.yaw;
      const frame=R.give(F.FRAME_ID(f));const equipped=R.equip(frame.uid)==='frame';
      R.grantBladeColor('azure');R.selectBladeColor('azure');run(.5); if(touch){for(let i=0;i<5&&P.weapon!==3;i++)tap('missile');}else B.tap('Digit4');
      run(.4);
      const make=d=>{
        const e=G.api.spawnTroops('trooper','dominion',[{x:spot.n[0]+spot.x*d,y:spot.n[1],z:spot.n[2]+spot.z*d}],{alert:true})[0];
        e.angry=true;e.hull=e.hullMax=1000;e.cd=999;
        const at=e.b.p.clone();e.pin=()=>{e.b.p.copy(at);e.b.v.set(0,0,0);e.pos.set(at.x,at.y+1.1,at.z);e.cd=999;};
        return e;
      };
      const front=make(1.5),rear=make(-1.5),pin=()=>{front.pin();rear.pin();};
      run(.2,pin);btn('fire',true);run(.05,pin);btn('fire',false);run(.85,pin);
      const j=P.rig.userData.j;
      return {id,pose:f.pose,rearSweep:f.profile.rear>0,dual:f.shape.type==='dual',equipped,weapon:P.weapon,drawn:P.bladeK,form:P.rig.userData.bladeForm,extra:!!j.bladeOff,
        front:1000-front.hull,rear:1000-rear.hull,practice:R.bladeMastery(f),chainCap:P.bladeChainCap,color:R.currentBladeColor().id};
    },{id,touch});
    console.log(JSON.stringify(result));
    p.ok(result.equipped&&result.weapon===3&&result.drawn>.9&&result.form===result.pose&&result.front>0&&result.practice===1&&result.color==='azure',id+' draws and strikes through '+(touch?'touch':'mouse'));
    p.ok(result.extra===result.dual && (result.rearSweep?result.rear>0:result.rear===0),id+' uses its own rig and directional coverage');
    await p.shot('blade-form-'+id+(touch?'-touch':'-desktop'));
    if(!touch){
      // Supplement the ordinary swing evidence with a direct, labeled
      // inspection camera on the actual equipped gameplay rig, not a
      // standalone showroom model. The input and hit assertions are above.
      const camera=await p.evaluate(()=>{
        const {P,cam}=VB,V=P.pos.constructor,from=cam.position.toArray(),q=cam.quaternion.toArray(),fov=cam.fov;
        const world=P.rig.getWorldPosition(new V()),yaw=P.rig.rotation.y;
        cam.position.copy(world).add(new V(Math.sin(yaw)*2.7+Math.cos(yaw)*.9,1.4,Math.cos(yaw)*2.7-Math.sin(yaw)*.9));
        cam.lookAt(world.clone().add(new V(0,.99,0)));cam.fov=40;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        return {from,q,fov};
      });
      await p.shot('blade-form-'+id+'-inspection-desktop');
      await p.evaluate(({from,q,fov})=>{const c=VB.cam;c.position.fromArray(from);c.quaternion.fromArray(q);c.fov=fov;c.updateProjectionMatrix();c.updateMatrixWorld();},camera);
    }
  }
},touch?{touch:true,w:844,h:390}:{w:960,h:540}).catch(e=>{console.log(e);process.exit(1);});
