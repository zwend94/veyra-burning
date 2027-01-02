// Actual title Controls on the same pointer mode used by the game.
const assert=require('node:assert/strict');
async function controlsGuide(page,touch){
  const activate=async locator=>touch?locator.tap():locator.click();
  const device=await page.evaluate(async()=>({coarse:matchMedia('(pointer:coarse)').matches,touch:(await import('/js/input.js')).inp.touch,controls:!!document.querySelector('#touch [data-act="map"]')}));
  assert.deepEqual(device,{coarse:touch,touch,controls:touch},'guide follows actual game input mode');
  await activate(page.getByRole('button',{name:'Controls',exact:true}));
  const dialog=page.getByRole('dialog',{name:'Controls',exact:true});
  await dialog.waitFor({state:'visible'});await page.waitForTimeout(230);
  const rows=await page.evaluate(()=>Array.from(document.querySelectorAll('.screen.controls section')).map(s=>({heading:s.querySelector('h3').textContent,rows:[...s.querySelectorAll('dt')].map(e=>[e.textContent,e.nextElementSibling.textContent])})));
  console.log('ACTUAL CONTROLS '+JSON.stringify({device,rows}));
  const labels=rows.flatMap(s=>s.rows.map(r=>r[0]));
  if(process.env.VB_CONTROLS_GUIDE_SHOTS==='1')await page.shot('controls-guide-'+(touch?'phone':'desktop')+'-initial');
  if(touch){
    assert.deepEqual(rows.map(s=>s.heading),['On foot','Aboard your capital ship','Flying','Flagship combat','Driving','Navigation and menus']);
    assert.deepEqual(rows.find(s=>s.heading==='Aboard your capital ship').rows,[['Deck','Deck plan and destination markers'],['At the helm','Stick up or down sets the throttle, left or right turns']],'touch capital-deck and helm guide remains exact');
    assert.deepEqual(rows.find(s=>s.heading==='Flagship combat').rows,[['Target','Cycle hostiles'],['Primary / Broadside','Fire mounted batteries'],['Missiles / Ion beam / Proton torpedoes','Cycle the secondary weapon'],['Fire secondary','Fire the selected weapon when its mount can bear'],['Fleet','Orders and targeting priorities']],'touch flagship guide expressly lists all current controls');
    for(const name of ['Left thumb','Drag the right side','Speed slider','Up / Down','Boost','Use','Land / Dock','Map','Menu','More','Mission / Side objective'])assert.ok(labels.includes(name),name+' actual touch guide');
    assert.ok(!labels.includes('W A S D')&&!labels.includes('Mouse'),'no unusable desktop-only rows on touch guide');
    assert.ok(rows.find(s=>s.heading==='Flying').rows.find(r=>r[0]==='Speed slider')[1].includes('stays'),'persistent real throttle explained');
    // Actual touch scroll of long guide, not a generated card or hidden text.
    const body=dialog.locator('.body'),box=await body.boundingBox();
    const before=await body.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight}));
    assert.ok(before.total>before.height,'touch guide body scrollable');
    const session=await page.context().newCDPSession(page),x=box.x+box.width*.75,y0=box.y+box.height*.8,y1=box.y+box.height*.2;
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0}]});
    for(let i=1;i<=8;i++) await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+(y1-y0)*i/8}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(150);
    assert.ok(await body.evaluate(e=>e.scrollTop>0),'actual touch scroll reaches lower controls');
  }else{
    assert.deepEqual(rows.map(s=>s.heading),['On foot','Flying','Flagship combat']);
    assert.deepEqual(rows.find(s=>s.heading==='Flagship combat').rows,[['Left click or 1','Primary batteries'],['Right click','Selected secondary'],['Q','Cycle missiles, ion beam and proton torpedoes'],['2','Broadside'],['R or Tab','Cycle targets'],['9','Fleet orders and targeting priorities']],'desktop flagship guide expressly lists all current controls');
    assert.ok(labels.includes('W A S D')&&labels.includes('Mouse')&&labels.includes('Y')&&labels.includes('L'),'desktop keyboard, mouse and existing objective controls retained');
    assert.ok(labels.some(s=>s.startsWith('Right mouse or '))&&!labels.includes('Speed slider'),'desktop keeps configurable aim wording and desktop guide');
  }
  if(process.env.VB_CONTROLS_GUIDE_SHOTS==='1')await page.shot('controls-guide-'+(touch?'phone':'desktop'));
  const back=dialog.getByRole('button',{name:'Back',exact:true}),r=await back.boundingBox();
  assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=page.viewportSize().width+1&&r.y+r.height<=page.viewportSize().height+1,'Back in viewport without requiring a scroll');
  await activate(back);await dialog.waitFor({state:'detached'});
  assert.ok(await page.getByRole('button',{name:'Begin story',exact:true}).isVisible(),'actual Back returns to existing title');
  assert.equal(page.errs.length,0);
  console.log('ok    actual '+(touch?'touch':'desktop')+' controls guide and Back');
}
module.exports=controlsGuide;
if(require.main===module)(async()=>{const touch=process.argv[2]==='phone',[b,p]=await require('./lib.cjs').open({w:touch?390:1280,h:touch?844:720,touch,tap:touch});try{await controlsGuide(p,touch);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
