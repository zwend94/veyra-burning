// Halden freight lift: workshop access, collision, boarding priority and actual out-and-back input.
const path = require('path');
const phone = process.argv.includes('phone');
require('./lib.cjs').run(async p => {
  if(phone) await p.addScriptTag({path:path.join(__dirname,"touchbot.js")});
  const data = await p.evaluate(async () => {
    const {G,P}=VB, W=await import('/js/world.js'), {reachable}=await import('/js/finds.js'), {interaction}=await import('/js/player.js');
    const halden=G.places.find(q=>q.id==='halden'), still=G.places.find(q=>q.id==='stillwater');
    const h=G.handles.find(q=>q.label==='Freight lift down to Stillwater');
    const node=reachable(halden).find(n=>n[0]===256 && n[2]===184);
    const old=G.vehicles.find(v=>v.zone==='city'&&v.parked&&v.owned);
    const here={x:h.pos.x,y:h.pos.y,z:h.pos.z}, pad=halden.pads[0];
    P.pos.set(h.pos.x,h.pos.y+1.1,h.pos.z); const prompt=interaction()?.t;
    let blockedBoard=null;
    if(old){const prev=old.pos.clone(); old.pos.copy(h.pos); blockedBoard=interaction()?.t; old.pos.copy(prev);}
    return {here,pad,node,prompt,blockedBoard,peer:h.peer,spot:still.spots.top_halden, clear:W.solid(h.pos.x,h.pos.y+1,h.pos.z,.45,.9).length, post:W.solid(h.pos.x+1.5,h.pos.y+1,h.pos.z-1.2,.08,.8).length};
  });
  p.ok(data.node && data.here.x===256 && data.here.z===178, `reachable workshop-side location ${JSON.stringify(data.here)}`);
  p.ok(Math.hypot(data.here.x-data.pad.x,data.here.z-data.pad.z)>30, 'lift clears landing pad');
  p.ok(data.clear===0 && data.post>0, 'entrance clear and frame posts solid');
  p.ok(data.prompt==='Freight lift down to Stillwater' && data.blockedBoard===data.prompt, 'lift remains the only selection even with a ship at its entrance');
  p.ok(data.spot.x===data.here.x && data.spot.z===data.here.z, 'route marker follows lift');
  await p.evaluate(async(phone)=>{const {placePlayer,interaction}=await import('/js/player.js'); placePlayer(256,0,184,Math.PI); VB.P.camYaw=0; VB.P.camPitch=0;
    if(phone){B.key('KeyW',true); B.sim(.85); B.key('KeyW',false); B.sim(.15);}
    else { // Steer with real mouse input toward the visible lift instead of relying on an exact fixed-duration walk.
      const h=VB.G.handles.find(q=>q.label==='Freight lift down to Stillwater');
      for(let i=0;i<40 && interaction()?.t!==h.label;i++){
        const p=VB.P, dx=h.pos.x-p.pos.x, dz=h.pos.z-p.pos.z;
        const angle=Math.atan2(-dx,-dz), delta=B.ang(p.camYaw,angle);
        B.look(-delta/(.0022*VB.G.sens),0); B.key('KeyW',true); B.sim(.1);
      }
      B.key('KeyW',false); B.sim(.15);
    }
  },phone);
  const approached=await p.evaluate(async()=>({z:VB.P.pos.z,prompt:(await import('/js/player.js')).interaction()?.t}));
  p.ok(approached.prompt==='Freight lift down to Stillwater',`walk from connected street to entrance ${JSON.stringify(approached)}`);
  const act=async()=>{ if(phone) await p.evaluate(()=>B.tap('KeyE')); else await p.keyboard.press('KeyE'); await p.sim(.2); await p.waitForTimeout(1400); await p.sim(.3); };
  await act();
  p.ok(await p.evaluate(()=>VB.P.pos.y < -800), 'ordinary input descends to Stillwater');
  await act();
  const back=await p.evaluate(()=>({x:VB.P.pos.x,y:VB.P.pos.y,z:VB.P.pos.z}));
  p.ok(Math.hypot(back.x-data.here.x,back.z-data.here.z)<1 && Math.abs(back.y-1.1)<.5, `ordinary input returns to workshop ${JSON.stringify(back)}`);
  if(phone){const b=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(b.used.stick===1&&b.used.act>=2&&!b.blocked.act,`visible touch stick and two Act controls used ${JSON.stringify(b)}`);}
  await p.shot('halden-freight-'+(phone?'phone':'desktop'));
}, phone ? {w:844,h:390,touch:true,tap:true} : {}).catch(e=>{console.error(e);process.exit(1);});
