// Each answer is picked by input. Shortcut: start at chapter 1's Canopy landing checkpoint.
// opening.cjs plays the flight into this checkpoint; the chapter 2 campaign job plays its combat.
const path = require('node:path');
const answer = process.argv[2] || 'torn';
const signed = answer === 'signed';
const label = signed ? /Sign it/ : /Tear it up/;

require('./lib.cjs').run(async page => {
  await page.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  await page.evaluate(() => {
    VB.spawnAt('canopy');
    VB.G.flags.flown = 1;
    VB.missions.start(3);
  });
  // spawnAt sets the player's transform but the HUD and camera update during step().
  // Synchronize them after the checkpoint shortcut before sending walking input.
  await page.sim(.1);
  const speak = prompt => page.evaluate(async prompt => {
    const pilot = await PILOT;
    const { G, P, ui } = VB;
    const state = () => {
      const m = B.mk(), npc = G.npcs.marsh;
      return {
        mode: G.mode, zone: G.zone, pos: P.pos.toArray().map(Math.round),
        alive: P.alive, frozen: G.frozen, open: ui.isOpen(), prompt: B.prompt(),
        objective: B.obj(), marker: m && { label: m.label, zone: m.zone, pos: m.pos.toArray().map(Math.round) },
        marsh: npc && { pos: npc.pos.toArray().map(Math.round), zone: npc.zone, hidden: !!npc.hidden },
      };
    };
    const before = state();
    const marker = B.mk();
    // The HUD may use a differently capitalized display name. Match the same
    // interaction label exactly (apart from its input prefix and case), and
    // still require ordinary walking and a successful dialogue interaction.
    const atMarsh = () => B.prompt().replace(/^E\s+/, '').trim().toLowerCase() === prompt.toLowerCase()
      && P.pos.distanceTo(marker.pos) < 4;
    const reached = !!marker && await pilot.walk(() => marker.pos, atMarsh, 75);
    const arrival = state();
    if (reached) { B.tap('KeyE'); B.sim(.1); }
    const after = state();
    return { ok: reached && ui.isOpen(), before, arrival, after,
      stalls: (pilot.T.stalls || []).slice(-5) };
  }, prompt);
  const pageText = async () => {
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(200);
      const next = page.locator('.talk button.next:visible');
      if (!await next.count()) return;
      await next.click();
    }
  };
  const chooseFirst = async () => {
    await pageText();
    await page.locator('.talk button.opt:visible').first().click();
  };

  const delivery = await speak('Talk to Marsh');
  page.ok(delivery.ok, 'walked to Marsh and gave him the crate');
  if (!delivery.ok) {
    console.log('Marsh delivery evidence:', JSON.stringify(delivery));
    throw new Error('Marsh delivery did not open dialogue; cannot exercise the subsequent story choice');
  }
  for (let i = 0; i < 3; i++) await chooseFirst();
  await pageText();
  if (process.env.VB_ONBOARDING_SHOTS === '1') await page.shot('takeover-court-form-' + answer);
  const before = await page.evaluate(() => VB.G.credits);
  await page.locator('.talk button.opt:visible').filter({ hasText: label }).click();
  await page.waitForTimeout(250);
  const decided = await page.evaluate(() => [VB.G.flags.ibbForm, VB.G.credits]);
  page.ok(decided[0] === answer && decided[1] - before === (signed ? 150 : 0), 'choice records and pays the advertised amount');
  await chooseFirst();
  await page.sim(.3);
  const chapter = await page.evaluate(() => ({
    story: VB.G.story,
    radio: document.querySelector('.radio')?.textContent,
    credits: VB.G.credits,
  }));
  page.ok(chapter.story === 1 && chapter.credits - decided[1] === 400, 'Marsh clears chapter 1 and pays the delivery once');
  page.ok((signed ? /impounded/ : /in your debt/).test(chapter.radio), 'the radio reports the chosen outcome');

  await page.reload();
  await page.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await page.waitForTimeout(220);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  const continued = await page.evaluate(() => [VB.G.story, VB.G.flags.ibbForm, VB.G.credits]);
  page.ok(continued[0] === 1 && continued[1] === answer && continued[2] === chapter.credits, 'Continue keeps the choice and chapter without another payout');
}).catch(error => { console.log(error); process.exit(1); });
