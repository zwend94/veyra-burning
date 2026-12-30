const assert = require('node:assert/strict');
const {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:390,h:844,touch:true,tap:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
 const btn=name=>p.getByRole('button',{name,exact:true});
 const screen=p.getByRole('dialog',{name:'Measured Horizon'});
 const snapshots=[];
 try{
  await btn('Begin story').tap();
  await screen.waitFor({state:'visible'});
  assert.equal(await p.evaluate(()=>VB.prologue.stage),'briefing');
  for(const [i,[action,phrase]] of [
   ['Enter the command deck','Families flee Dominion rule'],
   ['Hear Mara’s report','Can I mark them safe'],
   ['Hear Valech','ready to receive'],
   ['Read the dispatch','We do not know who reached safety'],
   ['Unseal the civilian manifest','Nobody has signed the arrival column'],
   ['Take the dispatch','passenger list to Ashwater'],
   ['Launch the cutter','If a name is missing'],
  ].entries()){
   await p.sim(.3);
   await p.waitForTimeout(220);
   const row=await p.evaluate(()=>{
    const r=e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};
    const caption=document.querySelector('.film-speech p'),card=document.querySelector('.film-card'),stage=document.querySelector('.cinematic');
    const range=document.createRange();range.selectNodeContents(caption);
    const style=getComputedStyle(caption), controls=[...stage.querySelectorAll('button')].map(e=>({label:e.innerText,rect:r(e),reachable:e.contains(document.elementFromPoint(r(e).left+r(e).width/2,r(e).top+r(e).height/2))}));
    return {text:caption.innerText,viewport:[innerWidth,innerHeight],caption:r(caption),card:r(card),lines:[...range.getClientRects()].map(x=>({left:x.left,right:x.right,top:x.top,bottom:x.bottom})),font:parseFloat(style.fontSize),lineHeight:parseFloat(style.lineHeight),visible:style.visibility==='visible'&&style.display!=='none'&&Number(style.opacity)>0,scroll:[stage.scrollWidth,stage.clientWidth,stage.scrollHeight,stage.clientHeight],controls};
   });
   snapshots.push(row);console.log(JSON.stringify(row));
   assert.ok(row.text.includes(phrase), row.text);
   const inside=x=>x.left>=0&&x.right<=391&&x.top>=0&&x.bottom<=845;
   assert.equal(row.visible,true);assert.ok(row.font>=14&&row.lineHeight>=18);
   assert.ok(inside(row.caption)&&inside(row.card)&&row.lines.every(inside));
   assert.ok(row.lines.every(x=>x.left>=row.card.left&&x.right<=row.card.right&&x.top>=row.card.top&&x.bottom<=row.card.bottom));
   assert.ok(row.scroll[0]<=row.scroll[1]+1&&row.scroll[2]<=row.scroll[3]+1);
   assert.ok(row.controls.every(x=>inside(x.rect)&&x.reachable&&x.rect.height>=44));
   if(i===0||i===3||i===5)await p.shot('review-prologue-caption-'+i);
   if(i<6)await btn(action).tap();
  }
  // Stop at the preflight cinematic; verify existing skip, not ground tutorial.
  await btn('Skip briefing').tap();
  await p.waitForFunction(()=>VB.prologue.stage==='flight'&&VB.G.mode==='fly'&&!VB.ui.isOpen());
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).flags.prologue),'flight');
  assert.equal(p.errs.length,0);
  console.log('PASS seven caption panels, ordinary skip to flight, no page errors');
 }finally{require('fs').writeFileSync('tests/shots/review-prologue-layout.json',JSON.stringify(snapshots,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
