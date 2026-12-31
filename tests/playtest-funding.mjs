// Playtest funding hotfix: claim once, reset, and persistence through the save slots (no browser).
// node tests/playtest-funding.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
import { createSaves, SLOT } from '../js/saves.js';

const { G } = await imp('core.js');
assert.equal(G.credits, 0, 'a new game starts with zero credits');

const F = await imp('playtest-funding.js');
const box = () => { const m = new Map(); return { m, getItem: k => m.has(k) ? m.get(k) : null, setItem(k, v) { m.set(k, String(v)); } }; };
const ships = { kestrel: 1 };
const saves = ls => createSaves({ ls, ships, title: n => 'T' + n, now: () => 1000 });

assert.equal(F.FUNDING_HOTFIX, true, 'switch is on for the playtest build');
G.flags = {}; G.credits = 0;

// existing saves without the flag are eligible automatically
assert.equal(F.funded(), false);
assert.equal(F.claimOffered('odessa'), true, 'eligible save sees the option');
assert.equal(F.claimOffered('tamsin'), false, 'only Odessa offers it');

// claiming adds the credits once and sets the flag
assert.equal(F.claim(), true);
assert.equal(G.credits, F.FUNDING_AMOUNT, 'adds 1,000,000 credits');
assert.equal(G.flags[F.FUNDING_FLAG], true, 'sets the save flag');
assert.equal(F.claimOffered('odessa'), false, 'option hidden after claiming');

// duplicate prevention: a second claim changes nothing
assert.equal(F.claim(), false);
assert.equal(G.credits, F.FUNDING_AMOUNT, 'no second grant');

// save and reload keep the claim
const ls = box(), d = saves(ls);
assert.equal(d.write(1, { v: 2, story: 1, credits: G.credits, at: 10, flags: G.flags }), true);
const back = d.read(1);
G.flags = {}; G.credits = 0;
assert.equal(F.funded(), false);
G.flags = back.flags; G.credits = back.credits;
assert.equal(F.funded(), true, 'flag survives save and reload');
assert.equal(G.credits, F.FUNDING_AMOUNT, 'credits survive save and reload');
assert.equal(F.claim(), false, 'a reloaded claimed save cannot claim again');

// reset clears the flag, so the option returns and can be claimed once more
assert.equal(F.resetEligibility(), true);
assert.equal(F.funded(), false);
assert.equal(Object.hasOwn(G.flags, F.FUNDING_FLAG), false, 'flag removed, not stored as false');
assert.equal(F.claimOffered('odessa'), true, 'option is offered again');
assert.equal(F.resetOffered(F.FUNDING_RESET_SHOP), true);
assert.equal(F.resetOffered('s_zenith_outfitter'), false, 'reset only on the Zenith merchant');

// a reset save written and read back is eligible
const d2 = saves(box());
d2.write(1, { v: 2, story: 1, credits: G.credits, at: 11, flags: G.flags });
assert.equal(d2.read(1).flags[F.FUNDING_FLAG], undefined, 'reset save carries no flag');

console.log('ok   playtest funding: claim, duplicate prevention, reset, save and reload');
