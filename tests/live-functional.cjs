// Mandatory real-loop functionality, not a software-rendered rate benchmark.
// No VB.step()/draw() or fake frame progression. Existing live.cjs remains
// unchanged for raw FPS/frame-time diagnostics and hardware acceptance.
const assert=require('node:assert/strict');
const {pictures}=require('./liveness.cjs');
const name=process.argv[2]||'desktop',touch=name==='phone';
if(!['desktop','phone'].includes(name))throw Error('Use desktop or phone');
const view=touch?{w:400,h:860,touch:true,tap:true}:{w:1280,h:800};
function instrument(){
 const raw=window.requestAnimationFrame.bind(window),L=window.__functional={frames:0,pics:[],want:0};
 window.requestAnimationFrame=fn=>raw(t=>{
  const before=window.VB?.renderer?.info?.render?.frame;
  fn(t);L.frames++;
  const after=window.VB?.renderer?.info?.render?.frame;
  // UI animation frames also use requestAnimationFrame. A pending canvas read
  // must belong to a callback which actually rendered the game view, not a
  // separate UI callback between draws. Capture the first such frame once.
  if(L.want>0&&Number.isFinite(before)&&Number.isFinite(after)&&after>before){L.want--;try{
  const cv=document.querySelector('#view')||document.querySelector('canvas'),c=L.canvas||(L.canvas=document.createElement('canvas'));c.width=64;c.height=36;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0,64,36);const data=x.getImageData(0,0,64,36).data;let s=0,s2=0,h=2166136261;
  for(let i=0;i<data.length;i+=4){const l=(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])/255;s+=l;s2+=l*l;h=Math.imul(h^(data[i]>>3)^(data[i+1]>>3<<5)^(data[i+2]>>3<<10),16777619);}
  const n=data.length/4,m=s/n;L.pics.push({lum:+m.toFixed(3),con:+Math.sqrt(Math.max(0,s2/n-m*m)).toFixed(3),hash:h>>>0,renderFrame:after});
 }catch(e){L.pics.push({err:String(e)});}}});
}
function checkProgress(a,b,paused=false){
 assert.ok(!b.hidden,'foreground page required');assert.ok(b.frames-a.frames>=3,'production loop must advance');
 assert.ok(!b.lost,'WebGL context must stay present');
 if(paused){assert.ok(b.frozen,'pause state must be real');assert.equal(b.clock,a.clock,'clock must stop while paused');}
 else {assert.ok(!b.frozen,'game must be unpaused');assert.ok(b.clock>a.clock,'game clock must advance');assert.ok(b.renders>a.renders,'renderer must continue drawing');}
}
async function main(){
 const [b,p]=await require('./lib.cjs').open({...view,live:true,init:[instrument]});
 let phase='initialization';
 const stage=name=>{phase=name;console.log('phase:',name);};
 // A functional gate waits for real simulation progress, not a fixed software FPS.
 // Bound whole script and every state wait; original live.cjs deadlines stay unchanged.
 const deadline=setTimeout(()=>{console.error('FAIL mandatory real loop timed out at '+phase+' (420s)');process.exit(1)},420000);deadline.unref();
 try{
  const snap=()=>p.evaluate(()=>({frames:__functional.frames,clock:VB.G.time,renders:VB.renderer.info.render.frame,frozen:!!VB.G.frozen,hidden:document.hidden,lost:VB.renderer.getContext().isContextLost(),pos:VB.P.pos.toArray()}));
  const advance=async(a,paused=false,seconds=0)=>{
   await p.waitForFunction(({a,paused,seconds})=>__functional.frames-a.frames>=3&&(paused?VB.G.frozen:!VB.G.frozen&&VB.G.time>a.clock+seconds),{a,paused,seconds},{polling:100,timeout:120000});
   const z=await snap();checkProgress(a,z,paused);return z;
  };
  stage('title frames');const title=await snap();await p.waitForFunction(n=>__functional.frames>=n+3,title.frames,{polling:100,timeout:120000});
  stage('ordinary opening / skip to Halden');await p.startHalden();await p.waitForFunction(()=>VB.G.mode!=='title'&&!VB.G.frozen,null,{polling:100,timeout:90000});
  stage('unpaused scene progress');let a=await snap();await advance(a);
  await p.evaluate(()=>{__functional.pics=[];__functional.want=1;});
  await p.waitForFunction(()=>__functional.pics.length===1,null,{polling:100,timeout:90000});
  stage('first readable canvas');const prior=await p.evaluate(()=>__functional.pics[0]);
  a=await snap();
  if(touch)await p.evaluate(()=>{
   const e=document.getElementById('tl-stick');if(!e?.offsetParent)throw Error('touch stick unavailable');
   const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   __functional.release=()=>{const q=new Event('touchend',{bubbles:true,cancelable:true});q.changedTouches=[{identifier:7,clientX:x,clientY:y-48}];e.dispatchEvent(q);};
   for(const [type,z] of [['touchstart',y],['touchmove',y-48]]){const q=new Event(type,{bubbles:true,cancelable:true});q.changedTouches=[{identifier:7,clientX:x,clientY:z}];e.dispatchEvent(q);}
  });
  else await p.keyboard.down('KeyW');
  stage('ordinary input held through 0.6s real simulation');const moved=await advance(a,false,.6);
  if(touch)await p.evaluate(()=>{__functional.release();delete __functional.release;});else await p.keyboard.up('KeyW');
  assert.ok(Math.hypot(moved.pos[0]-a.pos[0],moved.pos[2]-a.pos[2])>.5,'ordinary input must move player over actual simulation time');
  await p.evaluate(()=>{__functional.pics=[];__functional.want=1;});
  await p.waitForFunction(()=>__functional.pics.length===1,null,{polling:100,timeout:90000});
  stage('changed readable canvas');const after=await p.evaluate(()=>__functional.pics[0]),pictureVerdict=pictures([prior,after]);assert.ok(pictureVerdict.ok,'scene must draw readable changing pictures: '+JSON.stringify({prior,after,why:pictureVerdict.why}));
  stage('pause and freeze clock');if(touch)await p.locator('.tb[data-act="menu"]').tap();else await p.keyboard.press('KeyP');
  await p.waitForFunction(()=>VB.G.frozen,null,{polling:100,timeout:90000});a=await snap();await advance(a,true);
  stage('resume input');const resume=p.getByRole('button',{name:'Resume',exact:true});if(await resume.isVisible()){if(touch)await resume.tap();else await resume.click();}else await p.keyboard.press('KeyP');
  await p.waitForFunction(()=>!VB.G.frozen,null,{polling:100,timeout:90000});a=await snap();await advance(a);
  assert.equal(p.errs.length,0,'uncaught page errors');console.log('PASS real loop, clock, canvas, ordinary input, pause and resume; no absolute FPS assertion in software functional gate.');
 }finally{clearTimeout(deadline);await b.close().catch(()=>{});}
}
if(require.main===module)main().catch(e=>{console.error('FAIL',e);process.exitCode=1;});
module.exports={checkProgress,instrument};
