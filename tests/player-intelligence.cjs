// User-facing pilot acceptance: real title settings/keyboard and tap, real map actions.
// The fixture uses presentation-only radio/dialogue input to test legibility without a story side effect.
const assert=require('node:assert/strict');
const touch=process.argv[2]==='phone';
const {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:touch?390:1000,h:touch?844:680,touch,tap:touch});
 const click=async l=>{assert.ok(await l.isVisible());await(touch?l.tap():l.click());await p.waitForTimeout(220);};
 const role=(name)=>p.getByRole('button',{name,exact:true});
 const labels=['Larger dialogue and subtitles','Solid subtitle background','Reduce UI motion'];
 const cls=()=>p.evaluate(()=>['largeText','solidSubtitles','reduceUiMotion'].map(k=>document.body.classList.contains('a11y-'+k)));
 try{
  assert.deepEqual(await cls(),[false,false,false]);
  await click(role('Settings'));await p.waitForTimeout(200);
  for(const x of labels){const l=role(x);await click(l);assert.equal(await l.getAttribute('aria-pressed'),'true');}
  assert.deepEqual(await cls(),[true,true,true]);
  await click(role('Back'));await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  assert.deepEqual(await cls(),[true,true,true]);
  await p.startHalden();await p.sim(.4);
  const showRadio=()=>p.evaluate(()=>VB.ui.radio('Dispatch','A longer readable civic announcement, with ordinary words wrapped on screen.','narrative'));
  await showRadio();await p.waitForTimeout(150);
  const textStyle=()=>p.evaluate(()=>{const a=document.querySelector('.radio.subtitle'),s=getComputedStyle(a),r=a.getBoundingClientRect();return {size:parseFloat(s.fontSize),bg:s.backgroundColor,width:r.width,inside:r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight+.5};});
  const t=await textStyle();assert.ok(t.size>=(touch?15:17)&&t.inside,JSON.stringify(t));assert.match(t.bg,/rgb\(7, 11, 18\)/);
  await p.shot('pilot-radio-'+(touch?'phone':'desktop'));await p.evaluate(()=>VB.ui.radio('',''));
  await p.evaluate(()=>VB.ui.choose({name:'Readability Check',text:'This entire sentence must appear immediately.',opts:[{t:'Done'}]}));await p.waitForTimeout(220);
  assert.ok(await p.getByRole('button',{name:/Done/}).isVisible());assert.equal(await p.locator('.talk .ghost').textContent(),'');await click(role('1 Done').or(p.getByRole('button',{name:/Done/})).first());
  // Open map with ordinary game input
  if(touch){await p.locator('[data-act="map"]').tap();await p.sim(.15);}else{await p.keyboard.press('KeyM');await p.sim(.15);}
  await p.waitForTimeout(300);
  const find=p.getByRole('searchbox',{name:'Find destination in current filters'}), visible=()=>p.locator('.map .places li:visible b').allTextContents();
  const n=(await visible()).length;assert.ok(n>3);
  // Ordinary real keyboard letters that used to close/center/change the map.
  await find.click();await find.pressSequentially('Glass Market',{delay:10});
  assert.equal(await find.inputValue(),'Glass Market');assert.deepEqual(await visible(),['Glass Market']);
  const active=await p.locator('canvas.chart').getAttribute('data-marks');assert.match(active,/objectives/);
  await p.shot('pilot-map-'+(touch?'phone':'desktop'));
  await find.fill('not a real destination');assert.equal((await visible()).length,0);assert.ok(await p.getByRole('status').filter({hasText:'No matching'}).isVisible());
  await click(p.getByRole('button',{name:'Clear destination search'}));assert.equal((await visible()).length,n);
  await find.fill('Glass Market');await click(p.locator('.map .places li:visible').getByRole('button',{name:'Set waypoint'}));
  assert.equal(await p.evaluate(()=>VB.G.waypoint?.label),'Glass Market');assert.ok(!(await p.locator('.map').count()));
  // Explicitly restore defaults through the existing pause settings.
  if(touch)await p.locator('[data-act="menu"]').tap();else await p.keyboard.press('KeyP');await p.sim(.15);await p.waitForTimeout(230);
  await click(role('Settings'));await p.waitForTimeout(220);
  for(const x of labels){await click(role(x));assert.equal(await role(x).getAttribute('aria-pressed'),'false');}
  assert.deepEqual(await cls(),[false,false,false]);assert.equal(p.errs.length,0);
  console.log('PASS pilot readable radio, immediate dialogue, persistent opt-in settings, typed map search/clear/no-match/waypoint; zero page errors.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
