// Named Phase I checkpoint; link, shop and overlook use ordinary keyboard/touch input.
// VB_HARDWARE=1 node tests/glassway-walk.cjs
const {run}=require('./lib.cjs'),path=require('node:path');
const touch=process.argv[2]==='touch';
run(async p=>{
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.go(async()=>{
    VB.spawnAt('anchorage');const {placePlayer}=await import('/js/player.js');
    const u=await import('/js/compact-glassway.js');placePlayer(...u.GLASSWAY_ANCHOR,Math.PI);B.sim(.3);
  });
  const travel=async(points)=>{
    const r=await p.go(async points=>{
      let leg=0,n=0;
      while(VB.G.mode==='foot'&&leg<points.length&&n++<5000){
        const [x,z]=points[leg],dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.4){
          B.key('KeyW',false);
          for(let i=0;i<5;i++)VB.step(.05);
          leg++;continue;
        }
        // Movement follows camera yaw, but a shoulder camera is offset from
        // the avatar. Aim the walking vector from avatar coordinates, not the
        // camera's crosshair, so .4m path corners are actually reachable.
        const yaw=Math.atan2(-dx,-dz),error=B.ang(VB.P.camYaw,yaw);
        B.look(-error/(.0022*VB.G.sens),0);
        B.key('KeyW',Math.abs(error)<.4);VB.step(.05);
        if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {legs:leg,mode:VB.G.mode,pos:VB.P.pos.toArray()};
    },points);
    p.ok(r.legs===points.length&&r.mode==='foot','walked through actual inputs '+JSON.stringify({...r,target:points[r.legs]}));
    if(r.legs!==points.length||r.mode!=='foot')throw new Error('Unreachable physical waypoint '+JSON.stringify({...r,target:points[r.legs]}));
    return r;
  };
  const plan=await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:market'));});
  await travel(plan);
  p.ok(/Glassway provisions/i.test(await p.evaluate(()=>B.prompt())), 'Glassway counter is interactable');
  const expected=await p.evaluate(()=>VB.G.quality===0?'storefront-provisions':VB.G.quality===1?'frontage-provisions-medium':'frontage-provisions-high');
  await p.waitForFunction(async expected=>{const u=await import('/js/compact-glassway.js');const a=u.glasswayStats().assets;return a.length>=3&&a.includes(expected);},expected,{polling:100,timeout:15000});
  const fit=await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayStats();});
  const skins=fit.assets.filter(id=>id==='storefront-provisions'||id.startsWith('frontage-provisions'));
  p.ok(skins.length===1&&skins[0]===expected&&fit.assets.includes('metro-civic-colonnade')&&fit.assets.some(id=>id.startsWith('compact-')),'one approved quality-specific native storefront/arcade/bespoke facade mounted '+expected);
  if(touch)p.ok(fit.triangles<4000&&fit.assets.length<=3,'bounded new mobile seam fallback and leases; global strict scene budgets checked separately '+JSON.stringify(fit));
  await p.evaluate(()=>{for(let n=0;n<8;n++){B.face(-1082,VB.P.pos.y,-1278,.65);VB.step(.05);}});
  await p.shot('glassway-frontage'+(touch?'-touch':''));
  await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});
  await p.waitForTimeout(300);
  p.ok(await p.getByText('Glassway Provisions',{exact:true}).count()>0,'existing commerce opens at new stall');
  await p.shot('glassway-shop'+(touch?'-touch':''));
  if(touch)await p.getByRole('button',{name:'Close',exact:true}).tap();else await p.evaluate(()=>{B.tap('Escape');B.sim(.2);});
  await p.sim(.2);
  const exit=()=>p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayExit(VB.P.pos);});
  await travel(await exit());
  const hatch=await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:supper'));});
  const use=async(pattern,expected)=>{
    p.ok(pattern.test(await p.evaluate(()=>B.prompt())), 'on-foot prompt '+pattern);
    await p.evaluate(()=>{B.tap('KeyE');B.sim(.25);});
    p.ok(await p.evaluate(()=>VB.G.flags.glasswaySupper)===expected,'supper call '+expected);
  };
  await travel(hatch);
  await use(/Answer the supper bell/i,'ready');await p.shot('glassway-hatch'+(touch?'-touch':''));
  await travel(await exit());
  const route=await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:terrace'));});
  await travel(route);
  const pos=await p.evaluate(()=>VB.P.pos.toArray());
  const top=await p.evaluate(async()=> (await import('/js/compact-glassway.js')).GLASSWAY_TERRACE);p.ok(Math.abs(pos[1]-top[1]-1.1)<.7&&Math.hypot(pos[0]-top[0],pos[2]-top[2])<2,'player reached second elevation');
  await use(/Call the market porters/i,'market');
  await p.shot('glassway-terrace'+(touch?'-touch':''));await travel(await exit());
  const at=await p.evaluate(()=>VB.P.pos.toArray());const center=await p.evaluate(async()=> (await import('/js/compact-glassway.js')).GLASSWAY_ANCHOR);p.ok(Math.hypot(at[0]-center[0],at[2]-center[2])<2&&Math.abs(at[1]-center[1]-1.1)<.7,'returned through open ramp end to crossroads');
  await travel(hatch);await use(/Visit the night cook/i,'market');await p.shot('glassway-thanks'+(touch?'-touch':''));
  await travel(await exit());await travel(await p.evaluate(async()=>{const {COMPACT_BOULEVARD}=await import('/js/connected-worlds-plan.js');const {districtGroundPath}=await import('/js/surface-path.js');const port=VB.G.places.find(p=>p.id==='anchorage'),route=[...COMPACT_BOULEVARD.points.slice(0,2)].reverse();const local=districtGroundPath(port,route.at(-1),[-1130,30,-1015],{radius:.65});return [...route.map(([x,y,z])=>[x,z]),...local.slice(1)];}));
  await p.waitForFunction(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayStats().assets.length===0;},null,{polling:100,timeout:10000});
  p.ok(await p.evaluate(async()=>{const {roots}=await import('/js/world.js');let held=0;roots.city.traverse(o=>{const id=o.userData.placementId;if(id==='storefront-provisions'||id==='frontage-provisions')held++;});return held===0;}),'both quality facade alternatives detached after physical departure');
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&r.used.act>=4&&!Object.values(r.blocked).some(Boolean),'real touch stick and interaction controls '+JSON.stringify(r));}
},touch?{w:400,h:860,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exitCode=1;});
