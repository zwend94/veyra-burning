import assert from 'node:assert/strict';
import { flightMarkerPosition as project, scenicRegions, surfaceFlightAltitude } from '../js/flight-hud.js';
import fs from 'node:fs';
import vm from 'node:vm';
import { layoutHudMarkers, hudMarkersInPaintOrder, targetHudPosition } from '../js/hud-markers.js';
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
// Retain the earlier mobile flight compact objective rule and distinct
// hostile triangle while intentionally extending compact styling to all modes.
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
assert.match(css,/\.mk \.ic \{[^}]*width: 10px; height: 10px/);
assert.match(css,/\.mk\.k-enemy \.ic \{[^}]*clip-path: polygon/);
assert.match(css,/\.mk b \{ font-size: 13px/);
console.log('ok    compact touch flight diamond, arrow and label; shared desktop/enemy compaction, distinct hostile silhouette preserved');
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

// Shared marker presentation: 4 optional navigation labels, all critical icons,
// and independent threat awareness. Cross-world destinations/maps are untouched.
const hit=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
const make=(label,importance,x=150,y=100,extra={})=>({label,importance,x,y,dist:300,on:true,kind:importance==='target'?'enemy':importance==='waypoint'?'way':'story',...extra});
for(const [width,height,touch,mobileFlight] of [[1280,800,false,false],[370,408,true,true],[300,156,true,true],[390,844,true,false],[172,252,true,true],[844,390,true,false]]){
  const required=[make('Active objective','objective',width/2,height/2),make('Selected destination','waypoint',width/2,height/2),make('Locked target','target',width/2,height/2,{on:false,off:true,angle:1.4})];
  const optional=Array.from({length:9},(_,i)=>make('Nearby '+i,undefined,width*(.1+.08*i),height*.7,{kind:'place',dist:50+i*80}));
  const generic=make('',undefined,width/2,height/2,{kind:'enemy'});
  const target=targetHudPosition({on:true,x:width*.7,y:height*.55},{left:0,top:0,width,height},touch);
  const layout=layoutHudMarkers([...optional.reverse(),...required,generic],{width,height,touch,mobileFlight,target:target.rect});
  assert.deepEqual(new Set(layout.filter(x=>x.importance).map(x=>x.label)),new Set(required.map(x=>x.label)));
  assert.ok(layout.filter(x=>!x.importance&&x.label).length<=4,'at most 4 optional navigation markers');
  assert.ok(layout.some(x=>!x.label&&!x.labelVisible),'generic threat remains icon-only');
  assert.ok(layout.find(x=>x.importance==='target').labelVisible,'locked target retains its label');
  const rects=[target.rect,...layout.filter(x=>x.labelVisible).map(x=>x.rect)];
  for(let i=0;i<rects.length;i++){assert.ok(rects[i].left>=0&&rects[i].right<=width+.5);for(let j=0;j<i;j++)assert.ok(!hit(rects[i],rects[j]),'visible labels never overlap');}
}
const spaced=Array.from({length:8},(_,i)=>make('Destination '+i,undefined,65+i*145,240,{kind:'place',dist:10+i*100})).reverse();
assert.deepEqual(layoutHudMarkers(spaced,{width:1300,height:750}).map(x=>x.label),['Destination 0','Destination 1','Destination 2','Destination 3']);
console.log('ok    4 secondary destinations prioritized by relevance/proximity, critical icons/locked target retained, non-overlapping shared label bounds');

// Same projected center: retain the ranked labels and all marker identities,
// but draw in the inverse order so a low-priority icon cannot cover a main
// mission. Even a closer side marker must reserve below the purple story.
const overlapMarkers=[
  make('Nearby side','objective',300,180,{kind:'job',dist:10}),
  make('Purple active','objective',300,180,{kind:'story',dist:300}),
  make('Destination','waypoint',300,180,{kind:'way'}),
  make('Locked','target',300,180,{kind:'enemy'}),
  make('Scenic',undefined,300,180,{kind:'place'}),
  make('',undefined,300,180,{kind:'enemy'}),
];
for(const opts of [{width:960,height:540},{width:390,height:844,touch:true},{width:448,height:322,touch:true,mobileFlight:true}]){
  const source=JSON.stringify(overlapMarkers);
  const ranked=layoutHudMarkers(overlapMarkers,opts), painted=hudMarkersInPaintOrder(overlapMarkers,opts);
  assert.deepEqual(painted,ranked.slice().reverse(),'paint order changes neither reserved label rectangles nor icon destinations');
  const n=painted.map(x=>x.label);
  assert.ok(n.includes('Purple active')&&n.includes('Nearby side')&&n.includes('Destination')&&n.includes('Locked'),'all critical marker identities survive');
  assert.ok(n.indexOf('Nearby side')<n.indexOf('Purple active')&&n.indexOf('Destination')<n.indexOf('Purple active'),'active story paints above nearer side and destination');
  assert.equal(n.at(-1),'Locked','locked target remains highest in paint and label precedence');
  const rects=painted.filter(x=>x.labelVisible).map(x=>x.rect);
  for(let i=0;i<rects.length;i++) for(let j=0;j<i;j++) assert.ok(!hit(rects[i],rects[j]),'paint reversal preserves nonoverlapping label layout');
  assert.equal(JSON.stringify(overlapMarkers),source,'source markers remain untouched');
}
console.log('ok    coincident active story paints on top of lower-priority symbols without losing locked target or label layout');

// Actual UI presentation: only exact existing interaction prompts relabel the
// mobile action. This deliberately does not grant permission or route input.
{
  const src = fs.readFileSync(new URL('../js/ui.js',import.meta.url),'utf8');
  assert.ok(src.includes('function syncTouchFlightAction('),'touch flight action mirrors actual prompt');
  const button={air:{},dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}};
  const H={flightControls:{action:button}},scope={H,txt:(e,v)=>{e.textContent=v;}};
  const sync=vm.runInNewContext(src.slice(src.indexOf('function syncTouchFlightAction('),src.indexOf('function prompt(text)'))+';syncTouchFlightAction;',scope);
  const check=(mode,prompt,visual,aria)=>{sync(mode,prompt);assert.equal(button.air.textContent,visual);assert.equal(button.attrs['aria-label'],aria);};
  const wait='Land or dock when the interaction prompt appears';
  check('fly','', 'Land',wait);
  check('fly','Dock at Cinder Dock','Dock','Dock at Cinder Dock');
  check('fly','Dock at Parallax Station','Dock','Dock at Parallax Station');
  check('fly','Dock unavailable.','Land',wait);
  check('fly','Requires reputation.','Land',wait);
  check('fly','Land','Land','Land');
  check('fly','Set down','Set down','Set down');assert.equal(button.dataset.flightActionLabel,'set-down');
  check('foot','Talk to Odessa','Land',undefined);
  check('drive','Get out','Land',undefined);
  check('fly','', 'Land',wait);
  assert.equal(button.disabled,undefined,'presentation never disables shared input');
  console.log('ok    actual mobile action label mirrors existing Land/Set down/Dock prompt, context reset and refusal');
}

// Desktop edge arrows clear the actual occupied panel envelope while preserving
// bearing, distance and primary retention. True in-frustum projection isn't moved.
{
  const occupied=[{left:16,right:350,top:14,bottom:132},{left:984,right:1264,top:555,bottom:704}];
  const items=[
    {id:'edge-story',x:1230,y:580,on:false,off:true,angle:.63,label:'Skip to Veyra orbit',kind:'story',importance:'objective',dist:26800},
    {id:'edge-way',x:48,y:96,on:false,off:true,angle:-2.6,label:'Nearby route',kind:'way',importance:'waypoint',dist:43},
    {id:'true',x:640,y:360,on:true,off:false,angle:0,label:'Real projection',kind:'story',importance:'objective',dist:301},
  ];
  const result=hudMarkersInPaintOrder(items,{width:1280,height:720,occupied});
  const story=result.find(m=>m.id==='edge-story'),way=result.find(m=>m.id==='edge-way'),real=result.find(m=>m.id==='true');
  const blocked=r=>occupied.some(q=>r.left<q.right-1&&r.right>q.left+1&&r.top<q.bottom-1&&r.bottom>q.top+1);
  for(const m of [story,way]){
    const original=items.find(q=>q.id===m.id);
    assert(!blocked({left:m.x-14,right:m.x+14,top:m.y-14,bottom:m.y+14}),'desktop offscreen arrow clears occupied HUD panel');
    assert(m.labelVisible&&m.rect&&!blocked(m.rect),'required offscreen label stays readable outside panel');
    assert.equal(m.angle,original.angle);assert.equal(m.dist,original.dist);assert.equal(m.importance,original.importance);assert.equal(m.x,original.x);
  }
  assert.deepEqual([real.x,real.y],[640,360]);
  const touch=hudMarkersInPaintOrder(items,{width:1280,height:720,touch:true,occupied}).find(m=>m.id==='edge-story');
  assert.deepEqual([touch.x,touch.y],[1230,580],'mobile placement unaffected');
  const noPanel=hudMarkersInPaintOrder([items[0]],{width:1280,height:720,occupied:[]})[0];
  assert.deepEqual([noPanel.x,noPanel.y],[1230,580],'free original offscreen position remains unchanged');
  console.log('ok    desktop already-offscreen arrows and labels avoid cached HUD obstacles without moving true projections or mobile markers');
}
