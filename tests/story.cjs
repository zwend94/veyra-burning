// Legacy-compatible whole story by shortcut (teleports, instant kills): proves the chapters chain, NOT that they are playable.
// node tests/story.cjs <from chapter> <stop at chapter>
const from=+process.argv[2]||0,to=+process.argv[3]||9;let done=false;(async()=>{const[b,p]=await require('./lib.cjs').open({w:640,h:360});await p.startHalden();
await p.evaluate(f=>{const G=VB.G;delete G.flags.act1;G.story=f;G.joined=f>1;if(f>6){G.flags.breached=G.flags.gensOpen=true}VB.spawnAt(f>2&&f!=5?'patience':'halden');window.__world=new Set(G.handles);VB.missions.start()},from); // __world: doors, stalls and terminals that are not the story's
let last='',n=0,lines=0;const T0=Date.now();for(let k=0;k<420;k++){
 const s=await p.evaluate(()=>{const {G,P,missions:M}=VB;P.hp=100;P.since=9;if(G.veh){G.veh.hull=G.veh.hullMax;}
  const o=M.objective();if(!o)return{done:1,story:G.story,won:G.flags.won};const r={t:G.story+': '+o.text+(o.sub?' ['+o.sub+']':''),z:G.zone,m:G.mode};
  if(VB.ui.isOpen()){r.ui=1;return r}
  if(G.frozen)return r;
  const mk=M.markers().find(m=>m.kind=='story');
  const foes=G.ents.filter(e=>e.mission||e.alert||(e.kind=='sub'&&!e.inv&&(G.story>6?['core']:['gen','dish']).includes(e.type)&&mk&&e.pos.distanceTo(mk.pos)<1500)).filter(e=>e.alive&&e.faction!='kindling'&&e.faction!='civil');
  if(foes.length&&!/Dock|Talk|Report|Escape|away|clear/i.test(o.text)){foes.slice(0,2).forEach(e=>e.hit(9999,P));r.a='kill '+foes[0].name;return r}
  const h=G.handles.find(h=>!__world.has(h)&&h.zone==G.zone);if(h&&P.pos.distanceTo(h.pos)<400){h.f();r.a='use '+h.label;return r}
  if(/heat|lose|shake/i.test(o.text)&&G.heat>0){G.api.clearHeat();r.a='clear';return r}
  if(/^(Board|Launch|Get)/i.test(o.text)&&!G.veh){const v=G.vehicles.find(v=>v.owned);VB.enter(v);r.a='board';return r}
  if(!mk){r.a='wait';return r}
  if(mk.zone!=G.zone){if(mk.zone=='space'){VB.spawnAt('halden');const v=G.vehicles.find(v=>v.owned);VB.enter(v);G.api.toSpace();r.a='orbit'}else{VB.spawnAt('halden');r.a='descend'}return r}
  const npc=Object.values(G.npcs).find(n=>n.zone==mk.zone&&n.pos.distanceTo(mk.pos)<4);
  if(npc){if(G.mode!='foot'||P.pos.distanceTo(npc.pos)>400)VB.spawnAt(npc.place);VB.P.body.p.set(npc.pos.x+Math.sin(npc.yaw)*2,npc.pos.y+.1,npc.pos.z+Math.cos(npc.yaw)*2);M.talkTo(npc.id);r.a='talk '+npc.id;return r}
  const pl=G.places.find(q=>q.zone==G.zone&&q.pos.distanceTo(mk.pos)<30);
  if(G.mode=='foot'&&!npc&&P.pos.distanceTo(mk.pos)>200&&!(pl&&pl.zone=='city')){VB.enter(G.vehicles.find(v=>v.owned));r.a='board';return r}
  if(G.hulk&&G.story==0&&G.mode=='fly'&&/Second Helping|jammed/.test(o.text)){const h=G.hulk,open=/open sky/.test(o.text);G.veh.pos.copy(open?mk.pos:h.pos).add({x:0,y:open?0:20,z:open?0:70});G.veh.vel.copy(h.vel);if(h.vel.length()>1){G.veh.q.setFromUnitVectors(h.vel.clone().set(0,0,-1),h.vel.clone().normalize());G.veh.thr=Math.min(1,h.vel.length()/G.veh.D.max)}else G.veh.thr=0;for(const c of h.clamps)c.ent?.alive&&c.ent.hit(999,P);r.a='beside her';return r}
  if(pl&&pl.cap&&/Dock/i.test(o.text)&&G.mode=='fly'){G.veh.pos.copy(pl.mouth);G.veh.pos.z+=400;G.veh.vel.set(0,0,0);G.veh.thr=0;r.a='press E to dock';r.e=1;return r}
  if(/orbit/i.test(o.text)&&G.mode=='fly'&&G.zone=='city'){G.api.toSpace();r.a='climb';return r}
  if(pl&&/Dock|Land|Deliver|Return|Take/i.test(o.text)&&G.mode=='fly'){VB.spawnAt(pl.id);r.a='land '+pl.id;return r}
  if(/away|clear|2500/i.test(o.text)){if(!G.veh){VB.enter(G.vehicles.find(v=>v.owned))}else if(G.mode=='fly'){G.veh.pos.z+=3500}r.a='flee';return r}
  if(G.mode=='fly'){G.veh.pos.copy(mk.pos);G.veh.vel.set(0,0,0);r.a='fly to'}else if(G.mode=='foot'){VB.P.body.p.set(mk.pos.x,mk.pos.y+.2,mk.pos.z+7);r.a='walk to'}return r});
 if(s.done){done=true;console.log('STORY COMPLETE',JSON.stringify(s));break}
 const st=+s.t.split(':')[0];if(st>=to){done=true;console.log('segment ok, story',st);break}
 const key=s.t.replace(/\[.*\]/,'')+(s.a||'');if(s.ui){if(++n>60){console.log('UI STUCK',s.t);break}}else if(Date.now()-T0>62000){console.log('TIMEUP',JSON.stringify(s));break}else if(key!==last&&lines++<34){console.log(s.t,'|',s.z,s.m,s.a||'');last=key;n=0}else if(++n>38){console.log('STUCK',JSON.stringify(s));await p.shot('stuck'+from);break}
 if(s.ui){await p.waitForTimeout(190);await p.keyboard.press('Enter');await p.keyboard.press('Enter');await p.sim(.05)}else{if(s.a=='climb')await p.waitForTimeout(500);if(s.e){await p.sim(.05);await p.keyboard.press('e')}await p.sim(.7,1/30)}
}
console.log('errs',p.errs.length);await b.close();if(!done||p.errs.length)process.exitCode=1})().catch(e=>{console.log(e);process.exit(1)});
