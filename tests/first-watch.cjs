// Position fixtures only. Act and all answers are browser key, click or touch events.
// Run node tests/first-watch.cjs [touch] [early] [private] from the project root.
const touch = process.argv.includes('touch'), early = process.argv.includes('early'), privateCopy = process.argv.includes('private');
const story = early ? 1 : 99, amount=privateCopy?260:120, publicCopy=!privateCopy;
const assert = require('node:assert/strict');
require('./lib.cjs').run(async p => {
  p.setDefaultTimeout(10000);
  // The native harness pauses game RAF. Use the supported accessibility media
  // setting so the actual dialogue text is revealed, not hidden in a ghost span.
  await p.emulateMedia({reducedMotion:'reduce'});
  const wait = () => p.waitForTimeout(240);
  const tap = async selector => {
    if (touch) await p.tap(selector); else await p.click(selector);
    await wait();
  };
  const act = async () => {
    if (touch) await tap('[data-act="act"]'); else await p.keyboard.press('e');
    await p.sim(.2); await wait();
  };
  const readLine = async () => {
    await p.waitForFunction(()=>{const e=document.querySelector('.talk .say');return !!e&&!e.hidden&&getComputedStyle(e).visibility==='visible'&&(e.getBoundingClientRect().height>0);});
    if (await p.locator('.talk .next').isVisible()) await tap('.talk .next');
    await p.locator('.talk .opt').first().waitFor({state:'visible'});
    const line=await p.evaluate(()=>{const e=document.querySelector('.talk .say'),s=e?.querySelector('span:not(.ghost)');return {text:s?.textContent||e?.textContent||'',visible:!!e&&!e.hidden&&getComputedStyle(e).visibility==='visible'&&e.getBoundingClientRect().height>0};});
    assert.ok(line.visible&&line.text,'actual visible revealed story text');
    return line.text;
  };
  const reply = async label => {
    if (await p.locator('.talk .next').isVisible()) await tap('.talk .next');
    await tap('.talk .opt:has-text("'+label+'")');
    await p.sim(.2);
  };
  const at = async id => {
    const where = await p.evaluate(async id => {
      if (id === 'directory') await VB.spawnAt('zenith','space');
      if (id === 'bar') await VB.spawnAt('cinder','space');
      if (id === 'slip' && VB.G.zone !== 'city') await VB.spawnAt('halden','city');
      const {G} = VB;
      const q = id === 'slip' ? G.api.spot('watchSlip') :
        id === 'directory' ? (await import('/js/zenith.js')).zenithPoint('marketDirectory') : G.npcs[id].pos;
      const yaw = G.npcs[id]?.yaw || 0;
      G.api.placeAtPoint(q.x + Math.sin(yaw)*1.5,q.y+.1,q.z+Math.cos(yaw)*1.5);
      B.face(q.x,q.y+1,q.z,.5); VB.step(.05); return {zone:G.zone,mode:G.mode,dock:G.api.dockedAt(),at:[q.x,q.y,q.z]};
    },id);
    await p.settleScene();
    await p.sim(.25);
    const expected = id==='slip'?'Read the copper freight slip':id==='directory'?'Zenith directory and concourse routes':'Sallow';
    const prompt=await p.evaluate(()=>{const el=document.querySelector('.msgs .prompt'),r=el?.getBoundingClientRect();return {text:el?.textContent||'',visible:!!el&&!el.hidden&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility==='visible'&&r.width>0&&r.height>0};});
    console.log(id,JSON.stringify({stage:where,prompt}));
    assert.ok(prompt.visible&&prompt.text.includes(expected),'actual named visible prompt '+id+': '+JSON.stringify(prompt));
    await act();
  };
  await p.evaluate(async story=>{const {G}=VB;G.story=story;VB.missions.start();await VB.spawnAt('halden');},story);
  await at('slip'); p.ok(/Each boarding entry records 100 people aboard, not just bunks available/.test(await readLine()),'fountain identifies actual boarding entries'); await reply('rubbing');
  p.ok(await p.evaluate(()=>VB.G.flags.watchSlip===true),'collected fountain rubbing');
  await at('directory'); await p.getByText(/Add the three recorded boarding entries/).waitFor({state:'visible'});p.ok(true,'directory asks for departure total, not capacity'); await tap('[data-k="count-100"]');
  await p.getByText(/Rejected. Each/).waitFor({state:'visible'});p.ok(true,'wrong count gave feedback');
  await tap('[data-k="count-300"]');
  p.ok(await p.evaluate(()=>VB.G.flags.watchChart===true),'filed the chart');
  await tap('[data-k="close"]'); await p.sim(.2);
  const money = await p.evaluate(()=>VB.G.credits);
  await at('bar'); await reply('Ask about Lift Nine'); const line=await readLine();
  p.ok((early?/fourth available when it forms/:/convoy has already flown/).test(line)&&/Neither choice tells us who arrived/.test(line),'Sallow explains actual settlement timing without certifying arrivals');
  await reply(privateCopy?'Give the record to the families.':'Post the count');
  p.ok(await p.evaluate(({cr,amount,publicCopy,story})=>VB.G.flags.watchPublic===publicCopy&&VB.G.credits===cr+amount&&VB.G.story===story,{cr:money,amount,publicCopy,story}),'Sallow paid the original settlement amount and did not advance the story');
  const state=async()=>p.evaluate(async()=>{const R=await import('/js/rpg.js'),{G}=VB;return{credits:G.credits,choice:G.flags.watchPublic,grant:G.flags.granted?.watchManifest,story:G.story,standing:R.rpgState().standing.kindling}});
  const paid=await state();
  p.ok(paid.standing===(publicCopy&&!early?4:0),'original early/late/private standing consequence');
  await at('bar');
  const menu=await p.locator('.talk .opt').allTextContents();p.ok(menu.some(t=>t.includes('Review Lift Nine record'))&&!menu.some(t=>t.includes('Ask about Lift Nine')),'settlement never offered again; existing bar provides only read-only follow-up');
  await reply('Review Lift Nine record');const debrief=await readLine();
  p.ok((privateCopy?/no extra Finch pledge.*not an arrival receipt/:early?/fourth Finch is pledged when the wing forms.*not proof of launch or arrival/:/Once the convoy had flown.*support the Kindling instead.*does not tell us whether an escort actually flew/).test(debrief),'actual visible debrief distinguishes public/private timing without asserting arrival');
  await reply('Leave');p.ok(JSON.stringify(await state())===JSON.stringify(paid),'bar debrief pays nothing and mutates no choice or standing');
  await p.shot('first-watch-'+(early?'early':'late')+'-'+(privateCopy?'private':'public')+'-'+(touch?'touch':'desktop'));
  await at('slip'); const settled=await readLine();p.ok((publicCopy?/public count of 300 departures/:/only departure record went to the families/).test(settled)&&/not an arrival receipt/.test(settled),'return slip remembers the original settlement');
  await reply('Read the address again');p.ok(JSON.stringify(await state())===JSON.stringify(paid),'return does not pay again');
  await p.evaluate(()=>VB.G.api.save());await p.reload();
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).waitFor({timeout:15000});
  if(touch)await p.getByRole('button',{name:'Continue',exact:true}).tap();else await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:15000});await p.sim(.3);
  p.ok(JSON.stringify(await state())===JSON.stringify(paid),'ordinary Continue preserves original settlement, story, standing and exact payment');
  await p.addScriptTag({path:require('node:path').join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50});
  await at('bar');await reply('Review Lift Nine record');const restored=await readLine();
  p.ok(restored===debrief,'same read-only debrief is available after Continue');await reply('Leave');
  p.ok(JSON.stringify(await state())===JSON.stringify(paid),'reloaded debrief cannot pay again');
},touch?{w:390,h:844,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exit(1);});
