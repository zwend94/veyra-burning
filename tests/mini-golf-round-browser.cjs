// Complete two actual rounds through visible aim, preset power and Putt controls.
// Planner reads only the rendered white ball and scorecard. Course rules are used
// for shot planning, never to mutate the in-browser round or manufacture completion.
const path=require('node:path'),touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
const fs=require('node:fs'),Mpromise=import('data:text/javascript,'+encodeURIComponent(fs.readFileSync(path.join(__dirname,'../js/mini-golf.js'),'utf8')));
function distances(h){
 const d=new Map(),q=[h.cup.map(v=>Math.round(v*2))],key=(x,y)=>x+','+y;d.set(key(...q[0]),0);
 const ok=(a,b)=>a>=1&&a<=47&&b>=1&&b<=31&&![...h.walls,...h.water].some(([x,y,w,h])=>a/2>x-.3&&a/2<x+w+.3&&b/2>y-.3&&b/2<y+h+.3);
 for(let i=0;i<q.length;i++){let [x,y]=q[i],n=d.get(key(x,y));for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(ok(a,b)&&!d.has(key(a,b))){d.set(key(a,b),n+1);q.push([a,b]);}}
 return (x,y)=>d.get(key(Math.round(x*2),Math.round(y*2)))??10000;
}
function plan(M,hole,x,y,seen){
 const h=M.HOLES[hole],distance=distances(h),candidates=[];
 const result=(angle,power)=>{const s={hole,x,y,strokes:0,scores:[],phase:'ready',angle:0};M.putt(s,angle,power);while(s.phase==='moving')M.advance(s,.15);return s;};
 const bound=(a)=>{const c=Math.cos(a),s=Math.sin(a);return Math.min(8,c>0?(M.WIDTH-.15-x)/c:c<0?(.15-x)/c:100,s>0?(M.HEIGHT-.15-y)/s:s<0?(.15-y)/s:100);};
 for(let i=0;i<48;i++){const a=i*Math.PI/24,len=bound(a);if(len<2.3)continue;
  for(let n=1;n<=13;n++){const p=Math.min(1,n*.08),s=result(a,p),holed=s.phase==='holed'&&s.message!=='Stroke limit. On to the next hole.';
   const repeated=seen.some(([u,v])=>Math.hypot(s.x-u,s.y-v)<.35);
   const value=holed?-100:distance(s.x,s.y)+(s.strokes>1?70:0)+(repeated?25:0)+.015*Math.hypot(h.cup[0]-s.x,h.cup[1]-s.y);
   candidates.push({a,p,len,value});
  }
 }
 candidates.sort((a,b)=>a.value-b.value);
 for(const c of candidates.slice(0,60)){if(c.value!==-100)break;const robust=[-.008,.008].every(da=>[-.003,.003].every(dp=>result(c.a+da,c.p+dp).phase==='holed'));if(robust)return c;}
 if(!candidates.length)throw Error('No visible aim route');return candidates[0];
}
require('./lib.cjs').run(async p=>{
 const M=await Mpromise,wait=ms=>p.waitForTimeout(ms),sel=k=>'.golf-sheet [data-k="'+k+'"]',act=async el=>touch?el.tap():el.click();
 async function boot(){
  if(!await p.evaluate(()=>!!window.B))await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  for(const f of ['pilot.js','talkkit.js'])await p.addScriptTag({path:path.join(__dirname,f)});
  await p.waitForFunction(()=>window.H,null,{polling:50});
  await p.evaluate(()=>{window.requestAnimationFrame=window.webkitRequestAnimationFrame?window.webkitRequestAnimationFrame.bind(window):cb=>setTimeout(()=>cb(performance.now()),16);if(window.webkitCancelAnimationFrame)window.cancelAnimationFrame=window.webkitCancelAnimationFrame.bind(window);});
 }
 async function open(){
  const reached=await p.evaluate(()=>H.talk('braxton'));if(!reached)throw Error('Braxton approach failed');
  await p.waitForSelector('.talk');await p.evaluate(()=>H.page());
  const best=await p.locator('.talk button.opt').filter({hasText:'Personal best'}).innerText();
  await act(p.locator('.talk button.opt').filter({hasText:'Play nine holes'}));
  await p.waitForSelector('.golf-board');await wait(500);return best;
 }
 const snap=()=>p.evaluate(()=>({credits:VB.G.credits,record:VB.G.flags.braxtonGolf||null,last:VB.G.last,story:VB.G.story,zone:VB.G.zone,mode:VB.G.mode}));
 const ball=()=>p.evaluate(()=>{const c=document.querySelector('.golf-board'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,x=0,y=0;
  for(let i=0;i<d.length;i+=4)if(d[i]>=250&&d[i+1]>=250&&d[i+2]>=250&&d[i+3]===255){n++;x+=(i/4)%c.width+.5;y+=Math.floor(i/4/c.width)+.5;}
  if(!n)throw Error('Rendered white ball absent');return {x:x/n/(c.width/24),y:y/n/(c.height/16),stroke:+document.querySelector('.golf-score .current').textContent.split(':')[1],power:+document.querySelector('.golf-game [role=meter]').getAttribute('aria-valuenow')};});
 async function power(target){
  for(let i=0;i<15;i++){const current=+(await p.locator('.golf-game [role=meter]').getAttribute('aria-valuenow'));if(Math.abs(target*100-current)<.6)return;
   await act(p.locator(sel(current<target*100?'power-more':'power-less')));
   await p.waitForFunction(old=>+document.querySelector('.golf-game [role=meter]').getAttribute('aria-valuenow')!==old,current,{polling:25,timeout:2000});
  }throw Error('Preset power did not settle: '+target);
 }
 async function round(label){
  const scores=[];
  for(let i=0;i<9;i++){const seen=[];let settled=false;
   for(let j=0;j<9;j++){await wait(80);const b=await ball();seen.push([b.x,b.y]);const c=plan(M,i,b.x,b.y,seen);
    await power(c.p);const r=await p.locator('.golf-board').boundingBox(),k=Math.min(r.width/M.WIDTH,r.height/M.HEIGHT);
    const tx=r.x+(r.width-k*M.WIDTH)/2+(b.x+Math.cos(c.a)*c.len)*k,ty=r.y+(r.height-k*M.HEIGHT)/2+(b.y+Math.sin(c.a)*c.len)*k;
    if(touch)await p.touchscreen.tap(tx,ty);else await p.mouse.click(tx,ty);
    await act(p.locator(sel('putt')));
    await p.waitForFunction(old=>{const q=document.querySelector('.golf-score .current'),n=document.querySelector('.golf-sheet [data-k=next]'),b=document.querySelector('.golf-sheet [data-k=putt]');return q&&+q.textContent.split(':')[1]>old&&(!b.disabled||!n.hidden);},b.stroke,{polling:60,timeout:15000});
    const status=await p.locator('.golf-note').innerText();
    if(/Hole in one|Holed/.test(status)){const s=(await ball()).stroke;scores.push(s);settled=true;console.log('HOLE',label,i+1,M.HOLES[i].name,s,'strokes');await act(p.locator(sel('next')));break;}
    if(/Stroke limit/.test(status))throw Error('Stroke cap instead of cup: '+M.HOLES[i].name);
   }
   if(!settled)throw Error('Could not naturally hole '+M.HOLES[i].name+' in 9 strokes');
  }
  p.ok(scores.length===9,'all nine authored holes reached their cups through normal tap/aim/preset Putt '+JSON.stringify(scores));
  const heading=await p.locator('.golf-sheet .head span').innerText(),total=scores.reduce((a,b)=>a+b,0);
  p.ok(heading.includes('Round complete')&&heading.includes(total+' strokes'),'scorecard settles exact total '+heading);
  await p.screenshot({path:path.join(__dirname,'shots','mini-golf-round-'+tag+'-'+label+'.png')});
  await act(p.locator(sel('close')));await wait(600);return total;
 }
 await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=500;VB.spawnAt('footings');});await boot();
 p.ok(/No completed round/.test(await open()),'new round begins without an old score');
 const first=await round('first'),after=await snap();p.ok(after.credits===620&&after.record?.best===first&&after.record?.rewarded===true,'first completed round pays exactly once and records best');
 // Ordinary save/Continue, no direct state writes. Continue restores the saved Footings recovery spawn.
 await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await act(p.getByRole('button',{name:'Continue',exact:true}));await wait(650);await boot();
 const continued=await snap();p.ok(JSON.stringify(continued)===JSON.stringify(after),'Format-2 Continue restores exact score, credits, world and story checkpoint');
 p.ok((await open()).includes(first+' strokes'),'Braxton dialogue remembers best after Continue');
 const second=await round('replay'),end=await snap();p.ok(end.credits===after.credits&&end.record?.rewarded===true&&end.record?.best===Math.min(first,second),'second complete round improves or retains best without duplicate reward');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1)});
