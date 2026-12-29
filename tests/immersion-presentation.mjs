import assert from 'node:assert/strict';
import { createAmbientStories, AMBIENT_STORY_LOCATIONS } from '../js/ambient-stories.js';
import { createImmersionPresentation } from '../js/immersion-presentation.js';

let flags = {};
const sample = createAmbientStories({ dwell: 1, gap: 5, repeat: 40 });
const check = (now, zone, id, available = true) => sample({ now, zone, id, available, flags });
assert(AMBIENT_STORY_LOCATIONS.includes('space/zenith'));
assert.equal(check(0, 'city', 'halden'), null);
assert.equal(check(1, 'city', 'halden')?.id, 'halden-spindle');
assert.equal(check(2, 'city', 'halden'), null);
assert.equal(check(6, 'city', 'halden', false), null);
assert.equal(check(7, 'city', 'halden'), null);
assert.equal(check(8, 'city', 'halden')?.id, 'halden-gate');
assert.equal(check(22, 'city', 'halden'), null, 'private and unearned material stays quiet');
flags.convergence = { v:1, done:['cv_arrivals'], picks:{witness:'limited'} };
assert.equal(check(23, 'city', 'halden'), null);
flags.convergence.picks.witness = 'public';
assert.equal(check(24, 'city', 'halden')?.id, 'halden-public');
flags = {};
assert.equal(check(25, 'city', 'sump'), null, 'new save resets residence and history');
assert.equal(check(26, 'city', 'sump')?.id, 'sump-pipes');
assert.equal(check(32, 'city', 'sump'), null);
flags.hush = 1; flags.hushQ = 2;
assert.equal(check(33, 'city', 'sump')?.id, 'sump-listener');
assert.equal(check(39, 'kharuun', 'halden'), null, 'same place in another zone never matches');
assert.equal(check(40, 'kharuun', 'halden'), null);
assert.equal(check(41, 'space', 'zenith'), null);
assert.equal(check(42, 'space', 'zenith')?.id, 'zenith-spindle');

const env = [], captions = [], positions = [];
const present = createImmersionPresentation({
  environment: o => env.push(o),
  setListener: (p, r) => positions.push([p,r]),
}, line => captions.push(line));
const g = {
  flags:{}, time:0, zone:'kharuun', story:1, player:{alive:true,pos:{x:1,y:2,z:3}},
  api:{placeAt: () => ({id:'ashwater'})},
};
const views = {mode:'foot',heading:Math.PI / 2};
const free = { modal:false, busyLane:false };
present(g, views, free);
assert.equal(env.at(-1).place, 'ashwater');
assert.equal(Math.round(positions[0][1].z), -1);
g.time = .1;
present(g, views, free);
assert.equal(env.length, 1, 'HUD sampling is bounded');
g.time = 17;
present(g, views, free);
assert.equal(captions.at(-1).id, 'ashwater-pump');
g.time = 18;
present(g, views, { modal:true, busyLane:false });
g.time = 90;
present(g, views, free);
assert.equal(captions.length, 1, 'a modal resets dwell, even after cooldown');
g.veh = {type:'freighter',vel:{y:-25}};
present(g,{mode:'fly',alt:960}, free);
assert.equal(env.at(-1).vessel, 'freighter');
assert.equal(env.at(-1).phase, 'descent');
g.zone = 'space';
const berth = { id:'owned-capital-berth', cap:{type:'corvette'}, spots:{briefCapitalNav:{x:49,y:2,z:3},reactor2:{x:79,y:2,z:3}},
  pads:[{x:3,y:2,z:3}] };
g.api.placeAt = () => berth;
present(g,views,free);
assert.equal(env.at(-1).room,'hangar');
g.player.pos.x = 50;
g.time++;
present(g,views,free);
assert.equal(env.at(-1).room,'command');
g.player.pos.x = 80;
g.time++;
present(g,views,free);
assert.equal(env.at(-1).room,'engineering');
g.player.pos.x = 100;
g.time++;
present(g,views,free);
assert.equal(env.at(-1).room,undefined);
assert.equal(env.at(-1).vessel,'capital');
g.api.placeAt = () => ({ id:'zenith', cap:{type:'station'} });
g.time++;
present(g,views,free);
assert.equal(env.at(-1).room,'station');
console.log('ok    caption eligibility, variation, dwell, cooldown, save isolation and flight audio context');
