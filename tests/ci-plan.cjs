const assert = require('node:assert/strict');
const {plan}=require('../tools/ci-plan.cjs');
assert.equal(plan(['docs/KHARUUN.md','README.md']).mode,'documentation');
assert.equal(plan(['assets/CREDITS.md']).mode,'runtime');
for (const f of ['js/main.js','js/mystery-new.js','tests/suite.cjs','.github/workflows/pr.yml','vercel.json','foo']) {
  const p=plan([f]); assert.equal(p.deterministic,'node-'); assert.ok(p.browser.includes('budget-phone') && p.browser.includes('metro') && p.browser.includes('planet-travel') && p.browser.includes('prologue-phone'));
}
assert.ok(plan(['css/style.css']).browser.includes('mobile-flight-layout'));
assert.ok(plan(['css/style.css']).browser.includes('live-functional-desktop'));
assert.ok(!plan(['css/style.css']).browser.includes('live-desktop'));
assert.ok(!plan(['css/style.css']).browser.includes('planet-travel'));
assert.ok(plan(['assets/x.glb']).browser.includes('asset-showroom'));
assert.ok(plan(['js/saves.js']).browser.includes('opening-choice-torn'));
assert.ok(plan(['js/zenith.js']).browser.includes('zenith-commercial'));
assert.equal(plan(['README.md'],true).mode,'release');
assert.equal(plan([]).mode,'runtime');
console.log('CI path plan checks passed');

assert.ok(plan(['js/civilian-routines.js']).browser.includes('local-crowd-phone'));
assert.ok(plan(['js/city.js']).browser.includes('footings'));

assert.ok(plan(['js/capital-facility.js']).browser.includes('capital-fleet-phone'));
assert.ok(plan(['tests/capital-corvettes.cjs']).browser.includes('capital-corvettes-phone'));
assert.ok(plan(['js/vehicle-tier-ground.js']).browser.includes('vehicle-tiers-phone'));
assert.ok(plan(['js/public-exhibitions.js']).browser.includes('public-exhibition-phone'));

// A gallery merge once dropped the readability settings and map typing guard.
for (const path of ['js/ui.js','js/mapui.js','js/readability.js','js/destination-search.js']) {
  const {browser}=plan([path]);
  for (const profile of ['desktop','phone'])
    assert.ok(browser.includes('player-intelligence-'+profile),path+' '+profile);
}

assert.ok(plan(['js/act1-campaign.js']).browser.includes('act1-sanctuary-save'));
assert.ok(plan(['js/rpg.js']).browser.includes('rpg-systems-phone'));
