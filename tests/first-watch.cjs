// Position fixtures only. Act and all answers are browser key, click or touch events.
// Run node tests/first-watch.cjs [touch] from the project root.
const touch = process.argv[2] === 'touch';
require('./lib.cjs').run(async p => {
  p.setDefaultTimeout(10000);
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
    if (await p.locator('.talk .next').isVisible()) await tap('.talk .next');
    p.ok(await p.locator('.talk .say').isVisible(),'player-visible story line');
    return p.locator('.talk .say').textContent();
  };
  const reply = async label => {
    if (await p.locator('.talk .next').isVisible()) await tap('.talk .next');
    await tap('.talk .opt:has-text("'+label+'")');
    await p.sim(.2);
  };
  const at = async id => {
    const prompt = await p.evaluate(async id => {
      if (id === 'directory') await VB.spawnAt('zenith','space');
      if (id === 'bar') await VB.spawnAt('cinder','space');
      if (id === 'slip' && VB.G.zone !== 'city') await VB.spawnAt('halden','city');
      const {G,P} = VB;
      const q = id === 'slip' ? G.api.spot('watchSlip') :
        id === 'directory' ? (await import('/js/zenith.js')).zenithPoint('marketDirectory') : G.npcs[id].pos;
      const yaw = G.npcs[id]?.yaw || 0;
      P.body.p.set(q.x + Math.sin(yaw)*1.5,q.y+.1,q.z+Math.cos(yaw)*1.5);
      B.sim(.3); B.face(q.x,q.y+1,q.z,.5); B.sim(.2); return B.prompt();
    },id);
    console.log(id,prompt);
    if (id === 'bar') p.ok(prompt.includes('Sallow'),'named Cinder prompt');
    await act();
  };
  await p.evaluate(()=>{const {G}=VB;G.story=99;VB.missions.start();VB.spawnAt('halden');});
  await at('slip'); p.ok(/Each boarding entry records 100 people aboard, not just bunks available/.test(await readLine()),'fountain identifies actual boarding entries'); await reply('rubbing');
  p.ok(await p.evaluate(()=>VB.G.flags.watchSlip===true),'collected fountain rubbing');
  await at('directory'); p.ok(await p.getByText(/Add the three recorded boarding entries/).isVisible(),'directory asks for departure total, not capacity'); await tap('[data-k="count-100"]');
  p.ok(await p.getByText(/Rejected. Each/).isVisible(),'wrong count gave feedback');
  await tap('[data-k="count-300"]');
  p.ok(await p.evaluate(()=>VB.G.flags.watchChart===true),'filed the chart');
  await tap('[data-k="close"]'); await p.sim(.2);
  const money = await p.evaluate(()=>VB.G.credits);
  await at('bar'); await reply('Ask about Lift Nine'); const line=await readLine();p.ok(/convoy has already flown/.test(line)&&/Neither choice tells us who arrived/.test(line),'Sallow explains actual late-settlement terms without certifying arrivals'); await reply('Post the count');
  p.ok(await p.evaluate(cr=>VB.G.flags.watchPublic===true && VB.G.credits===cr+120 && VB.G.story===99,money),'Sallow paid relief fee');
  await at('slip'); const settled=await readLine();p.ok(/public count of 300 departures/.test(settled)&&/not an arrival receipt/.test(settled),'return slip remembers public settlement');p.ok(await p.evaluate(cr=>VB.G.credits===cr+120,money),'return does not pay again');
},touch?{w:390,h:844,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exit(1);});
