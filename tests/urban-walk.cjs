// Named Phase I checkpoint; link, shop and overlook use ordinary keyboard input.
// VB_HARDWARE=1 node tests/urban-walk.cjs
const {run}=require('./lib.cjs');
run(async p=>{
  await p.go(async()=>{
    VB.spawnAt('collegium');const {placePlayer}=await import('/js/player.js');
    const u=await import('/js/urban-neighborhood.js');placePlayer(u.URBAN.cx,u.urbanY(u.URBAN.cz),u.URBAN.cz,Math.PI);B.sim(.3);
  });
  const travel=async(points)=>{
    const r=await p.go(async points=>{
      const {walkTurn}=await import('/tests/ordinary-route-driver.js');
      let leg=0,n=0;
      while(VB.G.mode==='foot'&&leg<points.length&&n++<5000){
        const [x,z]=points[leg],dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.8){leg++;continue;}
        B.look(walkTurn(VB.P,VB.G,x,z),0);B.key('KeyW',true);VB.step(.05);
        if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {legs:leg,mode:VB.G.mode,pos:VB.P.pos.toArray()};
    },points);
    p.ok(r.legs===points.length&&r.mode==='foot','walked through actual inputs '+JSON.stringify(r));return r;
  };
  await travel(await p.evaluate(async()=>{const u=await import('/js/urban-neighborhood.js');return u.urbanPath({x:u.URBAN_SHOP.point[0],z:u.URBAN_SHOP.point[2]}).map(q=>[q[0],q[2]]);}));
  p.ok(/Exchange Provisions/i.test(await p.evaluate(()=>B.prompt())), 'market counter is interactable');
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});
  await p.waitForTimeout(300);
  p.ok(await p.getByText('Exchange Provisions',{exact:true}).count()>0,'existing shop opens at the urban stall');
  await p.shot('urban-shop');
  await p.evaluate(()=>{B.tap('Escape');B.sim(.2);});
  await travel(await p.evaluate(async()=>{const u=await import('/js/urban-neighborhood.js');return u.urbanExit(VB.P.pos);}));
  const route=await p.evaluate(async()=>{const u=await import('/js/urban-neighborhood.js');const [x,y,z]=u.URBAN_RAMP.end;return u.urbanPath({id:'urban:overlook',x,y,z}).map(q=>[q[0],q[2]]);});
  await travel(route);
  const pos=await p.evaluate(()=>VB.P.pos.toArray());
  const r=await p.evaluate(async()=> (await import('/js/urban-neighborhood.js')).URBAN_RAMP.end);p.ok(Math.abs(pos[1]-r[1]-1.1)<.7&&Math.hypot(pos[0]-r[0],pos[2]-r[2])<2,'player reached second elevation');
  await p.shot('urban-overlook');
  const back=await p.evaluate(async()=>{const u=await import('/js/urban-neighborhood.js');const p=VB.P.pos;return u.urbanExit({x:p.x,y:p.y,z:p.z});});
  await travel(back);
  const at=await p.evaluate(()=>VB.P.pos.toArray());const center=await p.evaluate(async()=>{const u=await import('/js/urban-neighborhood.js');return [u.URBAN.cx,u.urbanY(u.URBAN.cz),u.URBAN.cz];});p.ok(Math.hypot(at[0]-center[0],at[2]-center[2])<2&&Math.abs(at[1]-center[1]-1.1)<.7,'returned through open ramp end to crossroads');
},{}).catch(e=>{console.error(e);process.exitCode=1;});
