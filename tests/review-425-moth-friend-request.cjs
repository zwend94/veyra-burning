const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {open,rendererName}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:1280,h:800,init:[()=>{
  localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
  if(!localStorage.getItem('veyra-burning-2-slot1'))localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:1,step:0,last:'halden',lastZone:'city',credits:612,ship:'kestrel',owned:['kestrel'],flags:{flown:1,rel:{moth:{v:60,seen:{'review-seeded-known':1}}}},rpgx:{rpg:{bag:[{id:'glass_candy',n:3},{id:'weave_fibre',n:3}],inventory:[],equipped:{},uid:1}}}));
 }]});
 const result={pin:process.env.REVIEW_BASE,seed:'Format2 chapter1 Halden recovery, known Moth score60 and candy/fibre3 each; no runtime state injection after Continue',renderer:await rendererName(p),clicks:[]};
 const snapshot=()=>p.evaluate(()=>{
  const g=VB.G,bag=id=>g.rpg?.bag?.find(x=>x.id===id)?.n||0;
  return {story:g.story,step:VB.missions.step(),zone:g.zone,mode:g.mode,alive:VB.P.alive,credits:g.credits,candy:bag('glass_candy'),fibre:bag('weave_fibre'),relationship:g.flags.rel?.moth?.v,friend:g.flags.deeds?.['call.moth.friend']||null,confidant:g.flags.deeds?.['call.moth.confidant']||null,granted:g.flags.granted?.['call.moth.friend']||null,position:VB.P.pos.toArray(),screen:[...document.querySelectorAll('[role="dialog"]')].map(e=>e.getAttribute('aria-label'))};
 });
 const raw=async key=>{
  const selector='button[data-k="'+key+'"]';await p.locator(selector).waitFor({state:'attached',timeout:15000});
  for(let i=0;i<12;i++){
   const q=await p.evaluate(selector=>{
    const e=[...document.querySelectorAll(selector)].find(x=>x.offsetParent!==null);if(!e)return null;
    const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
    let sc=null;for(let n=e.parentElement;n;n=n.parentElement){const s=getComputedStyle(n);if(/auto|scroll/.test(s.overflowY)&&n.scrollHeight>n.clientHeight+1){sc=n;break;}}
    const s=sc?.getBoundingClientRect(),clip=s||{left:0,top:0,right:innerWidth,bottom:innerHeight};
    const hit=document.elementFromPoint(x,y);return{text:e.innerText,disabled:e.disabled,x,y,hit:!!hit&&e.contains(hit),clip:{left:clip.left,top:clip.top,right:clip.right,bottom:clip.bottom},scroll:sc?{top:sc.scrollTop,height:sc.scrollHeight,client:sc.clientHeight}:null};
   },selector);
   assert.ok(q,'button exists '+key);assert.equal(q.disabled,false,key+' is disabled');
   if(q.hit&&q.x>q.clip.left&&q.x<q.clip.right&&q.y>q.clip.top&&q.y<q.clip.bottom){
    result.clicks.push({key,...q});console.log('CLICK',key,JSON.stringify(q));await p.mouse.click(q.x,q.y);await p.waitForTimeout(260);return q.text;
   }
   assert.ok(q.scroll,'no scroll target for '+key);
   await p.mouse.move(Math.max(5,Math.min(1275,(q.clip.left+q.clip.right)/2)),Math.max(5,Math.min(795,(q.clip.top+q.clip.bottom)/2)));
   await p.mouse.wheel(0,q.y>=q.clip.bottom?430:q.y<=q.clip.top?-430:210);await p.waitForTimeout(140);
  }
  throw Error('Raw pointer could not reach '+key);
 };
 const boot=async()=>{
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:15000});
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:15000});await p.waitForTimeout(1000);await p.sim(.15);
 };
 const contacts=async()=>{
  await p.keyboard.press('i');await p.sim(.12);
  await p.getByRole('dialog',{name:'Character'}).waitFor({state:'visible',timeout:15000});await p.waitForTimeout(250);
  await raw('tab-factions');await raw('contacts');await p.getByRole('dialog',{name:'People you know'}).waitFor({state:'visible',timeout:15000});
  await p.waitForTimeout(250);await raw('who-moth');await p.waitForTimeout(200);
 };
 try{
  await boot();result.seeded=await snapshot();assert.equal(result.seeded.relationship,60);assert.equal(result.seeded.candy,3);assert.equal(result.seeded.fibre,3);
  result.walk=await p.evaluate(()=>{const from=VB.P.pos.clone();for(const key of ['KeyW','KeyD','KeyA']){if(VB.P.pos.distanceTo(from)>1)break;B.key(key,true);B.sim(.8);B.key(key,false);}return {distance:VB.P.pos.distanceTo(from),alive:VB.P.alive};});
  console.log('WALK',JSON.stringify(result.walk));assert.ok(result.walk.distance>1&&result.walk.alive);
  await contacts();
  result.before=await snapshot();const req=p.locator('button[data-k="call-give"]');const beforeText=await req.innerText();assert.match(beforeText,/Bring 3.*glass candy/i);
  await p.shot('review-425-friend-before');
  await raw('call-give');result.after=await snapshot();
  console.log('AFTER',JSON.stringify(result.after));
  assert.equal(result.after.credits-result.before.credits,350);assert.equal(result.after.candy,0);assert.equal(result.after.fibre,3);assert.equal(result.after.friend,'give');assert.equal(result.after.confidant,null);assert.equal(result.after.relationship,result.before.relationship+6);assert.equal(result.after.granted,1);
  const next=await req.innerText();assert.match(next,/Bring 3.*weave fibre/i);await p.shot('review-425-friend-paid');
  await raw('back');await raw('who-moth');assert.match(await req.innerText(),/weave fibre/i);
  result.revisit=await snapshot();assert.equal(result.revisit.credits,result.after.credits);assert.equal(result.revisit.fibre,3);assert.equal(result.revisit.confidant,null);
  await raw('close');await p.waitForFunction(()=>!document.querySelector('.sheeted'));
  result.disk=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
  assert.equal(result.disk.credits,result.after.credits);assert.equal(result.disk.flags.deeds['call.moth.friend'],'give');
  await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await boot();result.continued=await snapshot();console.log('CONTINUE',JSON.stringify(result.continued));
  for(const k of ['credits','candy','fibre','relationship','friend','confidant','granted'])assert.equal(result.continued[k],result.after[k],k+' persisted');
  await contacts();assert.match(await req.innerText(),/weave fibre/i);assert.doesNotMatch(await req.innerText(),/glass candy/i);await p.shot('review-425-friend-resumed');result.final=await snapshot();assert.equal(result.final.credits,result.after.credits);assert.equal(result.final.confidant,null);assert.equal(p.errs.length,0);result.pass=true;
 }finally{result.errors=p.errs;fs.writeFileSync('tests/shots/review-425-friend-evidence.json',JSON.stringify(result,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
