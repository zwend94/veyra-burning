// Named Phase I checkpoint; link, shop and overlook use ordinary keyboard input.
// VB_HARDWARE=1 node tests/urban-walk.cjs
const {run}=require('./lib.cjs');
run(async p=>{
  await p.go(async()=>{
    VB.spawnAt('collegium');const {placePlayer}=await import('/js/player.js');
    placePlayer(1920,75,976,Math.PI);B.sim(.3);
  });
  const travel=async(points)=>{
    const r=await p.go(async points=>{
      let leg=0,n=0;
      while(VB.G.mode==='foot'&&leg<points.length&&n++<5000){
        const [x,z]=points[leg],dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.8){leg++;continue;}
        B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);
        if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {legs:leg,mode:VB.G.mode,pos:VB.P.pos.toArray()};
    },points);
    p.ok(r.legs===points.length&&r.mode==='foot','walked through actual inputs '+JSON.stringify(r));return r;
  };
  await travel([[1920,981.5],[1905,981.5]]);
  p.ok(/Exchange Provisions/i.test(await p.evaluate(()=>B.prompt())), 'market counter is interactable');
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});
  await p.waitForTimeout(300);
  p.ok(await p.getByText('Exchange Provisions',{exact:true}).count()>0,'existing shop opens at the urban stall');
  await p.shot('urban-shop');
  await p.evaluate(()=>{B.tap('Escape');B.sim(.2);});
  await travel([[1920,981.5],[1920,1022],[1899,1022],[1899,1028],[1931,1028],[1942,1028]]);
  const pos=await p.evaluate(()=>VB.P.pos.toArray());
  p.ok(pos[1]>82&&pos[0]>1940,'player reached second elevation');
  await p.shot('urban-overlook');
},{}).catch(e=>{console.error(e);process.exitCode=1;});
