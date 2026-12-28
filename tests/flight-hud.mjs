import assert from 'node:assert/strict';
import { flightMarkerPosition as project, scenicRegions, surfaceFlightAltitude } from '../js/flight-hud.js';
import fs from 'node:fs';
const lanes = [
  {left:10, top:146, width:300, height:156}, // small portrait, More expanded
  {left:10, top:146, width:373, height:490},
  {left:258, top:58, width:172, height:252}, // narrow landscape
  {left:258, top:58, width:448, height:322},
  {left:258, top:58, width:82, height:180}, // constrained lane
];
for (const l of lanes) {
  const cx=l.left+l.width/2, cy=l.top+l.height/2;
  assert.deepEqual(project({x:cx,y:cy,on:true},l), {x:l.width/2,y:l.height/2,off:false,angle:0});
  for (const x of [-100, 0, cx, 1500]) for (const y of [-200, cy, 1600]) {
    const p=project({x,y,on:true},l);
    assert.ok(p.x>=0&&p.x<=l.width&&p.y>=0&&p.y<=l.height);
    assert.equal(p.off, Math.abs(p.x-(x-l.left))>.5 || Math.abs(p.y-(y-l.top))>.5);
    if(p.off) assert.equal(p.angle,Math.atan2(y-l.top-p.y,x-l.left-p.x));
  }
  assert.equal(project({x:cx,y:cy,on:false,angle:1.7},l).angle,1.7);
}
const css=fs.readFileSync(new URL('../css/style.css',import.meta.url),'utf8');
for(const name of ['jump','down','boost','fire','missile','target','act']) assert.ok(css.includes(`body.touch[data-mode="fly"] .tb[data-act="${name}"]`) || css.includes(`.tb[data-act="${name}"]`));
assert.match(css,/--flight-fire: clamp\(62px, 19vw, 76px\)/);
assert.match(css,/\.flight-markers \{\s*inset:[^;]+;\s*overflow: hidden;/);
assert.match(css,/--flight-edge-l: calc\(10px \+ env\(safe-area-inset-left, 0px\)\)/);
assert.match(css,/--flight-edge-r: calc\(10px \+ env\(safe-area-inset-right, 0px\)\)/);
// The compact objective style must be confined to touch flight and leave
// hostile/reconnaissance markers, their lane margins and desktop untouched.
const objectiveRule = suffix => {
  const selector = `body.touch[data-mode="fly"] .flight-markers .mk:is(.k-story, .k-job) ${suffix}`;
  const at = css.indexOf(selector);
  assert.ok(at >= 0, selector + ' rule exists');
  return css.slice(at + selector.length, css.indexOf('}', at));
};
assert.match(objectiveRule('.ic'), /left: -4px; top: -4px; width: 8px; height: 8px; border-width: 1px/);
assert.match(objectiveRule('.ar'), /left: -8px; top: -8px; width: 16px; height: 16px/);
assert.match(objectiveRule('span'), /width: max-content; max-width: 76px/);
assert.match(objectiveRule('b'), /font-size: 12px/);
assert.match(objectiveRule('small'), /font-size: 11px/);
assert.match(css,/\.mk \.ic \{[^}]*width: 12px; height: 12px/);
assert.match(css,/\.mk\.k-enemy \.ic \{[^}]*clip-path: polygon/);
assert.match(css,/\.mk b \{ font-size: 15px/);
console.log('ok    compact mission-only touch flight diamond, arrow and readable label; desktop/enemy styles preserved');
console.log('ok    mobile flight marker projection, clipped lane and safe-area rules');

const v=(x,y=0,z=0)=>({x,y,z});
const region=(name,x,extra={})=>({name,zone:'habes',pos:v(x),pads:[v(x)],...extra});
const current=region('Current',200), objective=region('Objective',300), near=region('Near',500), far=region('Far',900), third=region('Third',1100);
const places=[third,region('Foreign',400,{zone:'chandra'}),current,far,objective,near,region('Hidden',210,{under:true}),region('No landing',220,{pads:[]}),region('Too close',25),region('Too far',6000)];
assert.deepEqual(scenicRegions(places,'habes',v(0),current,objective.pos),[near,far]);
assert.deepEqual(scenicRegions(places,'habes',v(0),current,objective.pos,near.pos),[far,third]);
assert.deepEqual(scenicRegions(places,'unknown',v(0),null,null),[]);
assert.deepEqual(scenicRegions([near],'habes',v(0),null,null),[near]);
for(const id of ['veyra','kharuun','elyndra','chandra','habes']) {
 assert.equal(surfaceFlightAltitude({id},'fly',321), id==='veyra'?1221:321);
 assert.equal(surfaceFlightAltitude({id},'drive',321),null);
 assert.equal(surfaceFlightAltitude({id},'foot',321),null);
}
assert.equal(surfaceFlightAltitude(null,'fly',1000),null);
assert.equal(surfaceFlightAltitude({id:'elyndra'},'fly',NaN),null);
console.log('ok    bounded local public scenic labels, mission exclusion and five-world datum display');
