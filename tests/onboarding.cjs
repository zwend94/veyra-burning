// Fresh-save opening tips by keyboard, mouse and visible buttons. VB only reads state and advances the test clock.
// The gamepad wording check selects the device directly: this harness has no physical controller.
const path = require('node:path');
const { open } = require('./lib.cjs');
const mobile = process.argv[2];
const sizes = { phone: [390, 844], 'phone-wide': [844, 390] };

(async () => {
  const [w, h] = sizes[mobile] || [];
  const [browser, page] = await open(w ? { w, h, touch: true, tap: true } : {});
  const tip = page.locator('.tip');
  let failed = false;
  const check = (pass, description) => {
    console.log((pass ? 'ok    ' : 'FAIL  ') + description);
    failed ||= !pass;
  };
  const button = name => page.getByRole('button', { name, exact: true });
  const reloadTitle = async () => {
    await page.reload({ waitUntil: 'commit' });
    await page.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  };
  const boot = async name => {
    if (w) await button(name).tap(); else await button(name).click();
    const empty = page.getByRole('button', { name: /2 Empty/ });
    if (await empty.isVisible()) {
      await page.waitForTimeout(200);
      await empty.click();
    }
    if(name==='Begin story')await page.skipStory();
    await page.waitForFunction(() => VB.G.mode === 'foot' && !VB.ui.isOpen(), null, { polling: 50, timeout: 5000 });
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    await page.waitForFunction(() => window.B?.inp, null, { polling: 50 });
  };
  const advance = seconds => page.evaluate(s => B.sim(s), seconds);
  const contains = async text => await tip.isVisible() && (await tip.innerText()).includes(text);
  try {
    await require('./controls-guide.cjs')(page,Boolean(w));
    if (w) {
      if (process.env.VB_ONBOARDING_SHOTS === '1') await page.shot(`takeover-title-${mobile}`);
      const titleButton = await button('Begin story').boundingBox();
      check(titleButton && titleButton.y >= 0 && titleButton.y + titleButton.height <= h, 'Begin story is visible without scrolling');
      await boot('Begin story');
      await advance(3);
      check(await contains('Left thumb'), 'the opening teaches touch movement');
      if (process.env.VB_ONBOARDING_SHOTS === '1') await page.shot(`takeover-walk-${mobile}`);
      const dismiss = button('Hide this tip');
      await dismiss.tap();
      check(!await tip.isVisible(), 'tapping Got it dismisses the tip');
      await reloadTitle();
      await boot('Continue');
      await advance(4);
      check(!await contains('Left thumb') && await page.evaluate(() => VB.G.flags.tips?.move === 'done'), 'Continue retains the touch dismissal');
      if (failed) process.exitCode = 1;
      return;
    }
    if (process.env.VB_ONBOARDING_SHOTS === '1') await page.shot('takeover-title-desktop');
    await boot('Begin story');
    await advance(3);
    check(await contains('W A S D'), 'the opening teaches keyboard movement');
    if (process.env.VB_ONBOARDING_SHOTS === '1') await page.shot('takeover-walk-desktop');
    await page.evaluate(() => { B.inp.dev = 'pad'; B.sim(.2); });
    check(await contains('Left stick'), 'the same tip uses gamepad words when a controller is selected');

    const moved = await page.evaluate(() => {
      for (const key of ['KeyW', 'KeyD', 'KeyS', 'KeyA']) {
        if (VB.G.flags.tips?.move === 'done') break;
        B.key(key, true); B.sim(1.6); B.key(key, false);
      }
      B.sim(1.8);
      return VB.G.flags.tips?.move === 'done';
    });
    check(moved && await contains('Look around'), 'walking masters the movement tip and brings up the camera tip');
    await page.evaluate(() => { for (let i = 0; i < 5; i++) { B.look(180, 0); B.sim(.12); } });
    check(!await contains('Look around') && await page.evaluate(() => VB.G.flags.tips?.look === 'done'), 'turning the camera masters its tip');

    await page.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    const approach = re => page.evaluate(async re => {
      const pilot = await PILOT;
      const marker = B.mk();
      return marker && pilot.walk(() => marker.pos, () => {
        const prompt=B.prompt(),tip=document.querySelector('.tip[data-id="talk"]:not([hidden])');
        if(/Talk to Odessa/.test(prompt)&&tip&&/Talk/.test(tip.innerText))window.__contextualTalkEvidence={prompt,text:tip.innerText};
        return new RegExp(re).test(prompt);
      }, 40);
    }, re);
    check(await approach('Talk to Odessa'), 'walked to Odessa from the starting position');
    const atOdessa = await page.evaluate(() => {
      const talkTip = () => document.querySelector('.tip[data-id="talk"]:not([hidden])');
      for (let i = 0; i < 40 && /Talk to Odessa/.test(B.prompt()) && !talkTip(); i++) B.sim(.1);
      return { prompt: B.prompt(), visible: !!talkTip(), shown: VB.G.flags.tips?.talk, evidence:window.__contextualTalkEvidence };
    });
    check(/Talk to Odessa/.test(atOdessa.prompt) && ((atOdessa.visible && await contains('Talk')) || (/Talk to Odessa/.test(atOdessa.evidence?.prompt||'') && /Talk/.test(atOdessa.evidence?.text||''))), 'the contextual Talk tip is actually visible on the walk to Odessa ' + JSON.stringify(atOdessa));
    await page.evaluate(() => { B.tap('KeyE'); B.sim(.1); });
    check(await page.evaluate(() => VB.ui.isOpen()), 'E opens Odessa’s dialogue');
    if (process.env.VB_ONBOARDING_SHOTS === '1') await page.shot('takeover-odessa-desktop');
    for (let i = 0; i < 12 && await page.evaluate(() => VB.ui.isOpen()); i++) {
      await page.keyboard.press('e');
      await page.waitForTimeout(210);
      await advance(.1);
    }
    check(await approach('Board.*Kestrel'), 'walked to the Kestrel after talking to Odessa');
    for (let i = 0; i < 3 && !await contains('Board your ship'); i++) {
      await advance(2);
      if (!await page.evaluate(() => /Board.*Kestrel/.test(B.prompt()))) await approach('Board.*Kestrel');
    }
    const atShip = await page.evaluate(() => ({ prompt: B.prompt(), tip: document.querySelector('.tip:not([hidden])')?.dataset.id }));
    check(await contains('Board your ship'), 'the Board tip appears at the ship ' + JSON.stringify(atShip));
    const boarded = await page.evaluate(() => { B.tap('KeyE'); B.sim(.2); return VB.G.mode === 'fly'; });
    check(boarded && !await contains('Board your ship'), 'E boards the Kestrel and hides the Board tip');

    await reloadTitle();
    await boot('Continue');
    await advance(4);
    const saved = await page.evaluate(() => VB.G.flags.tips);
    check(['move', 'look', 'talk', 'board'].every(id => saved?.[id] === 'done'), 'Continue retains learned tips');
    check(!await contains('W A S D') && !await contains('Look around') && !await contains('Board your ship'), 'mastered tips stay out of the HUD after Continue');

    await reloadTitle();
    await button('Settings').click();
    await page.waitForTimeout(200);
    const row = page.locator('.settings .row').filter({ hasText: 'Tips for new players' });
    await row.getByRole('button', { name: 'On', exact: true }).click();
    await row.getByRole('button', { name: 'Off', exact: true }).waitFor();
    await button('Back').click();
    await boot('Begin story');
    await advance(4);
    check(!await tip.isVisible() && await page.evaluate(() => VB.G.hints === false), 'Settings can turn tips off on a fresh save');
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
})().catch(error => { console.log(error); process.exitCode = 1; });
