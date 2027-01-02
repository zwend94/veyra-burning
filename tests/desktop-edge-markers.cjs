// Deterministic projected markers through actual desktop ui.hud and real
// occupied DOM rectangles, same fixture on baseline and candidate.
const assert=require('node:assert/strict');
const baseline=process.argv.includes('baseline');
require('./lib.cjs').run(async p=>{
  await p.evaluate(()=>VB.enter(VB.G.vehicles.find(v=>v.owned)));await p.sim(.2);
  const feed=async markers=>p.evaluate(markers=>{
    VB.ui.hud({mode:'fly',touch:false,health:100,healthMax:100,hull:120,hullMax:120,shield:80,shieldMax:80,energy:.15,credits:250,speed:95,throttle:.5,boost:.8,missiles:8,vehName:'Kestrel',markers:markers||[],reticle:{on:true,x:innerWidth/2,y:innerHeight/2},objective:{title:'Mission',text:'Follow the route and watch the navigation chart.',sub:'Ordinary marker placement with the mission card and telemetry panel visible.'}});
  },markers);
  const geometry=()=>p.evaluate(()=>{
    const rect=e=>{if(!e||e.hidden||!e.offsetParent)return null;const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
    const panels=Object.fromEntries(['tl','tr','bl','br'].map(k=>[k,rect(document.querySelector('#hud .'+k))]));
    return {w:innerWidth,h:innerHeight,panels};
  });
  const fixture=g=>[
    {id:'edge-story',x:Math.round(g.panels.br.right-34),y:Math.round(g.panels.br.top+25),on:false,angle:.63,label:'Skip to Veyra orbit',kind:'story',importance:'objective',dist:26800},
    {id:'edge-way',x:Math.round(g.panels.tl.left+32),y:Math.round(g.panels.tl.bottom-20),on:false,angle:-2.6,label:'Edge route',kind:'way',importance:'waypoint',dist:43},
    {id:'true',x:g.w/2,y:g.h/2,on:true,angle:0,label:'True projection',kind:'story',importance:'objective',dist:301},
  ];
  const inspect=()=>p.evaluate(()=>{
    const rect=e=>{if(!e||e.hidden||!e.offsetParent)return null;const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
    const panels=Object.fromEntries(['tl','tr','bl','br'].map(k=>[k,rect(document.querySelector('#hud .'+k))]));
    const hit=(a,b)=>a&&b&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
    const overlaps=r=>Object.keys(panels).filter(k=>hit(r,panels[k]));
    return Object.fromEntries([...document.querySelectorAll('.flight-markers .mk:not([hidden])')].map(e=>{
      const r=e.getBoundingClientRect(),off=e.classList.contains('off'),icon=rect(e.querySelector(off?'.ar':'.ic')),label=rect(e.querySelector('span'));
      return [e.title,{x:r.left,y:r.top,off,icon,label,iconOver:overlaps(icon),labelOver:overlaps(label),distance:e.querySelector('small').textContent,angle:e.querySelector('.ar').style.transform}];
    }));
  });
  const snap=async(name,rows)=>{
    await feed(rows);const result=await inspect();console.log(name+' '+JSON.stringify({rows,result}));
    await p.shot('desktop-edge-'+(baseline?'baseline':'candidate')+'-'+name);
    return result;
  };
  const names=['Skip to Veyra orbit','Edge route'],check=(result,rows)=>{
    for(let i=0;i<2;i++){
      const m=result[names[i]],source=rows[i];assert.ok(m&&m.off&&m.label&&m.icon,'primary arrow and distance label retained');
      assert.equal(m.distance,source.dist===43?'43 m':'26.8 km');
      assert.equal(Number.parseFloat(m.angle.replace('rotate(','')),Number(source.angle.toFixed(2)),'bearing unchanged');
      assert.deepEqual(m.iconOver,[],'actual '+names[i]+' arrow clears panels');
      assert.deepEqual(m.labelOver,[],'actual '+names[i]+' label clears panels');
    }
    const real=result['True projection'];assert.ok(real&&!real.off);
    assert.deepEqual([real.x,real.y],[rows[2].x,rows[2].y],'true world-aligned projected icon unchanged');
  };
  await feed([]);
  // Make the existing desktop preference explicit; actual screenshot latency
  // can exceed the untouched automatic 6.5s preview timeout.
  const mission=p.locator('.tl .obj:not(.job)');
  if(await mission.isVisible()){await p.keyboard.press('KeyY');await mission.waitFor({state:'hidden'});}
  await p.keyboard.press('KeyY');await mission.waitFor({state:'visible'});
  await p.waitForTimeout(180);let g=await geometry(),rows=fixture(g),r=await snap('initial',rows);
  if(baseline){
    assert.ok(names.some(n=>r[n].iconOver.length&&r[n].labelOver.length),'baseline actually occludes at least one edge arrow and label');
    assert.deepEqual([r['True projection'].x,r['True projection'].y],[rows[2].x,rows[2].y]);
    console.log('ok    original desktop edge occlusion reproduced using actual DOM');
  }else{
    check(r,rows);
    // Actual viewport resize must remeasure the panel rectangles.
    await p.setViewportSize({width:960,height:540});await feed([]);await p.waitForTimeout(180);
    g=await geometry();rows=fixture(g);r=await snap('resized',rows);check(r,rows);
    // The player uses the real Y key to collapse the card. A previously
    // blocked point should no longer be moved when that panel shrinks.
    await p.keyboard.press('KeyY');await feed(rows);await p.waitForTimeout(180);
    const collapsed=await geometry();assert.ok(collapsed.panels.tl.bottom<g.panels.tl.bottom,'actual collapse shrinks the observed HUD panel');
    r=await snap('collapsed',rows);check(r,rows);
    assert.deepEqual([r['Edge route'].x,r['Edge route'].y],[rows[1].x,rows[1].y],'fresh observed panel allows original unobstructed arrow position again');
  }
  p.ok(!p.errs.length,'no page errors');
},{w:1280,h:720}).catch(e=>{console.error(e);process.exitCode=1;});
