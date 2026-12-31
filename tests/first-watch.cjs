// Position fixtures only. Act and all answers are browser key, click or touch events.
// Run node tests/first-watch.cjs [touch] from the project root.
const touch = process.argv[2] === 'touch';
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
  await p.evaluate(async()=>{const {G}=VB;G.story=99;VB.missions.start();await VB.spawnAt('halden');});
  await at('slip'); p.ok(/Each boarding entry records 100 people aboard, not just bunks available/.test(await readLine()),'fountain identifies actual boarding entries'); await reply('rubbing');
  p.ok(await p.evaluate(()=>VB.G.flags.watchSlip===true),'collected fountain rubbing');
  await at('directory'); await p.getByText(/Add the three recorded boarding entries/).waitFor({state:'visible'});p.ok(true,'directory asks for departure total, not capacity'); await tap('[data-k="count-100"]');
  await p.getByText(/Rejected. Each/).waitFor({state:'visible'});p.ok(true,'wrong count gave feedback');
  await tap('[data-k="count-300"]');
  p.ok(await p.evaluate(()=>VB.G.flags.watchChart===true),'filed the chart');
  await tap('[data-k="close"]'); await p.sim(.2);
  const money = await p.evaluate(()=>VB.G.credits);
  await at('bar'); await reply('Ask about Lift Nine'); const line=await readLine();p.ok(/convoy has already flown/.test(line)&&/Neither choice tells us who arrived/.test(line),'Sallow explains actual late-settlement terms without certifying arrivals'); await reply('Post the count');
  p.ok(await p.evaluate(cr=>VB.G.flags.watchPublic===true && VB.G.credits===cr+120 && VB.G.story===99,money),'Sallow paid relief fee');
  await at('slip'); const settled=await readLine();p.ok(/public count of 300 departures/.test(settled)&&/not an arrival receipt/.test(settled),'return slip remembers public settlement');await reply('Read the address again');p.ok(await p.evaluate(cr=>VB.G.credits===cr+120,money),'return does not pay again');
},touch?{w:390,h:844,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exit(1);});
