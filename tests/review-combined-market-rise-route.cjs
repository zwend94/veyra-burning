// Actual normal-input traversal of a named mounted surface link.
// node tests/surface.cjs collegium-anchorage [touch]
// Initial checkpoint positions the player and an owned parked vehicle; all
// subsequent interaction, driving, parking, map and reload use game controls.
const {run}=require('./lib.cjs');
const routeId=process.argv[2]||'collegium-anchorage',touch=process.argv.includes('touch');
run(async p=>{
  const setup=await p.go(async id=>{
    const {NETWORK_ROUTES}=await import('/js/surface-network.js');
    const u=await import('/js/urban-neighborhood.js'),j=await import('/js/compact-glassway.js');
    const R=u.URBAN,Y=u.urbanY(R.cz),A=j.GLASSWAY_ANCHOR,park=j.GLASSWAY_PARKING;
    const metro=(await import('/js/metro-plan.js')).METRO_ROADS;
    const route=id==='urban-exchange'?{from:'collegium',to:'urban-market',points:[[R.cx,u.urbanY(R.cz-50),R.cz-50],[R.cx,Y,R.cz],[R.cx-14,Y,R.cz],[R.cx-17,Y,R.cz]]}:id==='urban-glassway'?{from:'anchorage',to:'glassway-market',points:[[-1130,30+15*15/137,-1252],[park[0],park[1],-1252],park]}:id==='halden-collegium'?{from:'halden',to:'collegium',points:[...metro.find(r=>r.to==='halden').points.slice().reverse(),[-1320,180,-985],[-1320,194,-1125],[-1320,194,-1380],...NETWORK_ROUTES.find(r=>r.from==='concord'&&r.to==='collegium').points.slice(1)]}:NETWORK_ROUTES.find(r=>r.from+'-'+r.to===id);
    if(!route)throw new Error('Unknown mounted route '+id);
    const {placePlayer}=await import('/js/player.js');
    const {claimGround,parkGround}=await import('/js/vehicle-state.js');
    const {releaseApronTransit,updateApronTransit}=await import('/js/apron-transit.js');
    const {solid}=await import('/js/world.js'),{G,P}=VB;
    if(route.pedestrian){
      VB.spawnAt('pier');placePlayer(-1600,150,-815.5,-Math.PI/2);B.sim(.2);
      return {pedestrian:true,points:[[-1600,150,-815.5],...route.points]};
    }
    VB.spawnAt(route.from);releaseApronTransit();
    const [a,b]=route.points,yaw=Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])),pose={pos:[a[0],a[1]+.74,a[2]],yaw};
    claimGround(G.flags,'veyra','apron-runabout','apron-runabout');parkGround(G.flags,'veyra','apron-runabout',pose);
    const side=[Math.cos(yaw)*3.5,-Math.sin(yaw)*3.5];
    const stand=[1,-1].map(s=>[a[0]+side[0]*s,a[1],a[2]+side[1]*s]).find(q=>!solid(q[0],q[1]+1,q[2],.35,.9).length);
    if(!stand)throw new Error('No checkpoint space to stand');
    placePlayer(...stand,yaw);updateApronTransit(P.pos);B.sim(.3);
    return {points:route.points,prompt:B.prompt(),mode:G.mode};
  },routeId);
  const tap=async (act,key)=>p.evaluate(([touch,act,key])=>{
    if(!touch){B.tap(key);return;}
    const target=document.querySelector(`[data-act="${act}"]`);
    const rect=target.getBoundingClientRect(),t=new Touch({identifier:99,target,clientX:rect.x+rect.width/2,clientY:rect.y+rect.height/2});
    target.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t],changedTouches:[t]}));
    target.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[t]}));
  },[touch,act,key]);
  if(setup.pedestrian){
    const walked=await p.go(async touch=>{
      const stick=document.querySelector('#tl-stick'),r=stick.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      const send=(type,dy)=>{const t=new Touch({identifier:10,target:stick,clientX:x,clientY:y+dy});stick.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}));};
      if(touch){send('touchstart',0);send('touchmove',-46);}else B.key('KeyW',true);
      let n=0;while(VB.P.pos.x<-1547&&n++<1500){VB.step(.05);if(n%40===0)await new Promise(r=>setTimeout(r));}
      if(touch)send('touchend',0);else B.key('KeyW',false);
      return {pos:VB.P.pos.toArray(),mode:VB.G.mode};
    },touch);
    p.ok(walked.mode==='foot'&&walked.pos[0]>-1547&&Math.abs(walked.pos[1]-151.1)<.5,'walked the Pier landing-pad bypass normally');
    await p.shot('surface-pier-pedestrian');return;
  }
  p.ok(/board/i.test(setup.prompt),'named checkpoint offers ordinary boarding');
  await tap('act','KeyE');await p.evaluate(()=>B.sim(.2));
  p.ok(await p.evaluate(()=>VB.G.mode==='drive'),'boarded through game input');
  const answer=await p.go(async ([points,touch])=>{
    let leg=1,n=0,crowdPeak={anchorage:0,glass:0,simultaneousLogical:0,activeTorsoTotal:0,physicalRiseTorso:0},crowdSamples=0;
    const {RISE_WALKS}=await import('/js/metropolitan-plan.js'),crowd=await import('/js/crowd.js');
    const lines=Object.values(RISE_WALKS).flatMap(w=>w.nodes.slice(1).map((n,i)=>[w.nodes[i],n]));
    const onRise=(x,y,z)=>lines.some(([a,b])=>{const dx=b[0]-a[0],dz=b[2]-a[2],len=dx*dx+dz*dz;if(!len)return false;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/len));return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<=4&&Math.abs(y-(a[1]+(b[1]-a[1])*t))<=3;});
    const observe=()=>{let both=0;for(const [id,w] of Object.entries(RISE_WALKS)){const pl=VB.G.places.find(p=>p.id===id&&p.zone==='city');if(!pl?.nodes||!pl.people)continue;const first=pl.nodes.length-w.nodes.length;if(first<0||!w.nodes.every((v,i)=>v.every((a,j)=>a===pl.nodes[first+i]?.[j])))continue;const n=pl.people.filter(a=>!a.in&&(a.n>=first||a.to>=first)).length;crowdPeak[id]=Math.max(crowdPeak[id],n);both+=n;}crowdPeak.simultaneousLogical=Math.max(crowdPeak.simultaneousLogical,both);const torso=crowd.crowdRoot.children[0];if(crowd.active&&crowd.crowdRoot.visible&&torso?.isInstancedMesh){const m=torso.instanceMatrix.array,count=torso.count;crowdPeak.activeTorsoTotal=Math.max(crowdPeak.activeTorsoTotal,count);let on=0;for(let i=0;i<count;i++){if(onRise(m[i*16+12],m[i*16+13],m[i*16+14]))on++;}crowdPeak.physicalRiseTorso=Math.max(crowdPeak.physicalRiseTorso,on);}crowdSamples++;};
    const {surfaceDriveInput}=await import('/tests/surface-driver.js');
    const stick=touch?document.querySelector('#tl-stick'):null,box=touch?stick.getBoundingClientRect():null;
    const send=(type,s,t)=>{const q=new Touch({identifier:10,target:stick,clientX:box.x+box.width/2+s*46,clientY:box.y+box.height/2-t*46});stick.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[q],changedTouches:[q]}));};
    if(touch)send('touchstart',0,0);
    while(VB.G.mode==='drive'&&leg<points.length&&n++<24000){
      const v=VB.G.veh,target=points[leg],dx=target[0]-v.pos.x,dz=target[2]-v.pos.z,d=Math.hypot(dx,dz);
      if(d<3){leg++;continue;}
      const f=new VB.P.pos.constructor(0,0,-1).applyQuaternion(v.q),err=Math.atan2(f.x*dz/d-f.z*dx/d,(f.x*dx+f.z*dz)/d);
      const {steer,throttle}=surfaceDriveInput({err,dist:d,tick:n,speed:v.vel.length(),touch});
      if(touch)send('touchmove',steer,throttle);
      else {B.key('KeyD',steer>0);B.key('KeyA',steer<0);B.key('KeyW',throttle>0);}
      VB.step(.05);
      if(n%20===0)observe();
      if(n%40===0)await new Promise(r=>setTimeout(r));
    }
    if(touch)send('touchend',0,0);else for(const k of ['KeyA','KeyD','KeyW'])B.key(k,false);
    B.sim(.4);observe();return {leg,n,mode:VB.G.mode,pos:VB.G.veh?.pos.toArray(),crowdSamples,crowdPeak};
  },[setup.points,touch]);
  p.ok(answer.leg===setup.points.length&&answer.mode==='drive','completed the full named bridge through ordinary input: '+JSON.stringify(answer));
  await p.shot('surface-'+routeId+(touch?'-touch':''));
  await tap('act','KeyE');await p.evaluate(()=>B.sim(.3));
  const parking=await p.evaluate(()=>VB.G.flags.veyra?.ground?.['apron-runabout']?.park);
  p.ok(await p.evaluate(()=>VB.G.mode==='foot')&&!!parking,'dismount records owned parking');
  await tap('map','KeyM');await p.evaluate(()=>VB.step(.03));await p.waitForTimeout(200);
  p.ok(await p.getByText('Your apron runabout',{exact:true}).count()>0,'map shows saved ground vehicle');
  if(routeId==='urban-glassway')p.ok(await p.getByText('Glassway terrace',{exact:true}).count()>0,'map exposes Glassway pedestrian terrace');
  if(routeId==='urban-exchange')p.ok(await p.getByText('Exchange overlook',{exact:true}).count()>0,'map exposes Phase I pedestrian overlook');await p.shot('surface-'+routeId+'-map');
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.G.mode==='foot',null,{polling:100,timeout:5000});
  const saved=await p.evaluate(()=>VB.G.flags.veyra?.ground?.['apron-runabout']?.park);
  p.ok(saved?.pos.every((x,i)=>Math.abs(x-parking.pos[i])<.05),'Continue retains exact parked pose');
  // Exchange is outside the 400m vehicle streaming radius of the previous
  // named district. This explicitly named checkpoint only inspects remount;
  // normal travel to the neighborhood is covered by the earlier input drive.
  if(routeId==='urban-glassway')await p.evaluate(async()=>{const {placePlayer}=await import('/js/player.js');const j=await import('/js/compact-glassway.js');placePlayer(...j.GLASSWAY_ANCHOR,0);for(let i=0;i<15;i++)VB.step(.03);});
  if(routeId==='urban-exchange')await p.evaluate(async()=>{const {placePlayer}=await import('/js/player.js');const u=await import('/js/urban-neighborhood.js');placePlayer(u.URBAN.cx,u.urbanY(u.URBAN.cz),u.URBAN.cz,0);for(let i=0;i<15;i++)VB.step(.03);});
  const restored=await p.evaluate(()=>{for(let i=0;i<12;i++)VB.step(.03);const r=VB.G.vehicles.filter(v=>v.groundOwner?.id==='apron-runabout');return {park:VB.G.flags.veyra?.ground?.['apron-runabout']?.park,count:r.length,pos:r[0]?.pos.toArray()};});
  p.ok(restored.count===1&&restored.pos.every((x,i)=>Math.abs(x-parking.pos[i])<.05),'Continue restores exactly one runabout at the new district');
},touch?{w:844,h:390,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exitCode=1;});
