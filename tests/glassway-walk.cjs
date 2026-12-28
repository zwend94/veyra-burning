// Named Phase I checkpoint; link, shop and overlook use ordinary keyboard/touch input.
// VB_HARDWARE=1 node tests/glassway-walk.cjs
const {run}=require('./lib.cjs'),path=require('node:path');
const touch=process.argv[2]==='touch';
run(async p=>{
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.go(async()=>{
    VB.spawnAt('anchorage');const {placePlayer}=await import('/js/player.js');
    placePlayer(1920,48,0,Math.PI);B.sim(.3);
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
  const plan=await p.evaluate(async()=>{const u=await import('/js/glassway-neighborhood.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:market'));});
  await travel(plan);
  p.ok(/Glassway provisions/i.test(await p.evaluate(()=>B.prompt())), 'Glassway counter is interactable');
  await p.waitForFunction(async()=>{const u=await import('/js/glassway-neighborhood.js');return u.glasswayStats().optionalFacade;},null,{polling:100,timeout:15000});
  const fit=await p.evaluate(async()=>{const u=await import('/js/glassway-neighborhood.js');return u.glasswayStats();});
  p.ok(fit.facadeId===(touch?'storefront-provisions':'exchange-storefront'),'native '+fit.facadeId+' mounted');
  if(touch)p.ok(fit.triangles+fit.facadeTriangles<2500,'mobile local authored + mounted triangles '+JSON.stringify(fit));
  await p.evaluate(()=>{for(let n=0;n<8;n++){B.face(1888,VB.P.pos.y,-16,.65);VB.step(.05);}});
  await p.shot('glassway-frontage'+(touch?'-touch':''));
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});
  await p.waitForTimeout(300);
  p.ok(await p.getByText('Glassway Provisions',{exact:true}).count()>0,'existing commerce opens at new stall');
  await p.shot('glassway-shop'+(touch?'-touch':''));
  if(touch)await p.getByRole('button',{name:'Close',exact:true}).tap();else await p.evaluate(()=>{B.tap('Escape');B.sim(.2);});
  await p.sim(.2);
  const exit=()=>p.evaluate(async()=>{const u=await import('/js/glassway-neighborhood.js');return u.glasswayExit(VB.P.pos);});
  await travel(await exit());
  const hatch=await p.evaluate(async()=>{const u=await import('/js/glassway-neighborhood.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:supper'));});
  const use=async(pattern,expected)=>{
    p.ok(pattern.test(await p.evaluate(()=>B.prompt())), 'on-foot prompt '+pattern);
    await p.evaluate(()=>{B.tap('KeyE');B.sim(.25);});
    p.ok(await p.evaluate(()=>VB.G.flags.glasswaySupper)===expected,'supper call '+expected);
  };
  await travel(hatch);
  await use(/Answer the supper bell/i,'ready');await p.shot('glassway-hatch'+(touch?'-touch':''));
  await travel(await exit());
  const route=await p.evaluate(async()=>{const u=await import('/js/glassway-neighborhood.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:terrace'));});
  await travel(route);
  const pos=await p.evaluate(()=>VB.P.pos.toArray());
  p.ok(pos[1]>52&&pos[2]< -30,'player reached second elevation');
  await use(/Call the market porters/i,'market');
  await p.shot('glassway-terrace'+(touch?'-touch':''));await travel(await exit());
  const at=await p.evaluate(()=>VB.P.pos.toArray());p.ok(Math.hypot(at[0]-1920,at[2])<2&&Math.abs(at[1]-49.1)<.7,'returned through open ramp end to crossroads');
  await travel(hatch);await use(/Visit the night cook/i,'market');await p.shot('glassway-thanks'+(touch?'-touch':''));
  await travel(await exit());await travel([[1920,160]]);
  await p.waitForFunction(async()=>{const u=await import('/js/glassway-neighborhood.js');return !u.glasswayStats().optionalFacade;},null,{polling:100,timeout:10000});
  p.ok(await p.evaluate(async touch=>!(await import('/js/world.js')).roots.city.getObjectByName('Glassway provisions '+(touch?'storefront-provisions':'exchange-storefront')),touch),'native facade detached after physical departure');
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&r.used.act>=4&&!Object.values(r.blocked).some(Boolean),'real touch stick and interaction controls '+JSON.stringify(r));}
},touch?{w:400,h:860,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exitCode=1;});
