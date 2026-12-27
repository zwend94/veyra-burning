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
  const reply = async label => {
    if (await p.locator('.talk .next').isVisible()) await tap('.talk .next');
    await tap('.talk .opt:has-text("'+label+'")');
    await p.sim(.2);
  };
  const at = async id => {
    const prompt = await p.evaluate(async id => {
      if (id === 'directory') VB.spawnAt('zenith','space');
      if (id === 'bar') VB.spawnAt('cinder','space');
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
  await at('odessa');
  await reply('traffic map');
  p.ok(await p.evaluate(()=>VB.G.flags.watchKit==='traffic'),'selected Odessa traffic circuit');
  await at('slip'); await reply('rubbing');
  p.ok(await p.evaluate(()=>VB.G.flags.watchSlip===true),'collected fountain rubbing');
  await at('directory'); await tap('[data-k="count-100"]');
  p.ok(await p.getByText(/Rejected. Each/).isVisible(),'wrong count gave feedback');
  await tap('[data-k="count-300"]');
  p.ok(await p.evaluate(()=>VB.G.flags.watchChart===true),'filed the chart');
  await tap('[data-k="close"]'); await p.sim(.2);
  const money = await p.evaluate(()=>VB.G.credits);
  await at('bar'); await reply('Ask about Lift Nine'); await reply('Post the count');
  p.ok(await p.evaluate(cr=>VB.G.flags.watchPublic===true && VB.G.credits===cr+120,money),'Sallow paid relief fee');
},touch?{w:390,h:844,touch:true,tap:true}:{}).catch(e=>{console.error(e);process.exit(1);});
