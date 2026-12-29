// Revised Act I checkpoint fixtures. Each setup stages the preceding legacy
// checkpoint; all new encounters, travel within the local area, decisions,
// casts and cinematic controls below use ordinary game input.
const path=require('node:path'), mode=process.argv[2]||'sanctuary',touch=process.argv.includes('touch'),resume=process.argv.includes('resume');
require('./lib.cjs').run(async p=>{
  if(touch)await p.evaluate(()=>{
    // Drive the actual on-screen stick/look and buttons (no keyboard
    // substitution on coarse-pointer fixtures). Pilot provides navigation,
    // the DOM touch controls provide all movement and look values.
    const stick=document.querySelector('#tl-stick'),look=document.querySelector('#tl-look'),held={},keys={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]},buttons={ShiftLeft:'boost',ShiftRight:'boost',Space:'jump',KeyC:'down'},original=B.key;
    let moving=false, origin=null; const events={start:0,move:0,look:0};
    const send=(el,type,id,x,y)=>{const t=new Touch({identifier:id,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}));};
    const center=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];};
    const button=(act,on)=>{const el=document.querySelector('[data-act="'+act+'"]');if(!el)return;const [x,y]=center(el);send(el,on?'touchstart':'touchend',20+['boost','jump','down','fire','aim'].indexOf(act),x,y);};
    B.key=(k,on)=>{
      if(on===!!held[k])return;held[k]=on;
      if(buttons[k]){button(buttons[k],on);return;}if(!keys[k])return original(k,on);
      let x=0,y=0;for(const [key,d] of Object.entries(keys))if(held[key]){x+=d[0];y+=d[1];}
      if(x||y){if(!moving){origin=center(stick);moving=true;send(stick,'touchstart',10,...origin);events.start++;}
        send(stick,'touchmove',10,origin[0]+x*46,origin[1]+y*46);events.move++;
      }else if(moving){send(stick,'touchend',10,...origin);moving=false;origin=null;}
    };
    B.look=(dx,dy)=>{
      const [x,y]=center(look),n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/220));
      for(let i=0;i<n;i++){send(look,'touchstart',11,x,y);send(look,'touchmove',11,x+dx/(2.4*n),y+dy/(2.4*n));send(look,'touchend',11,x,y);events.look++;}
    };
    B.mouse=(b,on)=>button(b===0?'fire':'aim',on);
    window.ACT1_TOUCH_INPUTS=events;
  });
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const stage=async(n,step,inner,place)=> {
    await p.evaluate(async ({n,step,inner,place})=>{
      const {G,P}=VB,R=await import('/js/rpg.js');
      VB.ui.close();G.api.clearHeat();G.story=n;G.joined=true;G.flags={flown:1,hush:1,blade:1,hushQ:1,act1:{route:1,awake:1,firstPush:1,mentor:'listen',...inner}};
      if(n===1){G.flags.blade=0;G.flags.hushQ=0;G.flags.hushHeard=1;}
      G.flags.coreOpen=n>=6;G.flags.breached=n>=7;R.rpgLoad({xp:R.xpFor(8)});VB.spawnAt(place);VB.missions.start(step,{step});
      // Fixture equipment represents a normal earned Chapter 3 loadout.
      P.hp=P.maxHp;P.focus=P.focusMax;
    },{n,step,inner,place});
    await p.sim(.25);
  };
  // Real browser Continue, no injected save fields. Only desktop
  // recovery cases use this; touch movement gets independent coverage.
  const restore=async()=>{
    if(touch)throw Error('choose the desktop resume fixture');
    await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
    await p.waitForTimeout(240);await p.getByRole('button',{name:'Continue',exact:true}).click();await p.waitForTimeout(500);await p.sim(.25);
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});
    await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  };
  const state=()=>p.evaluate(()=>({story:VB.G.story,pos:VB.P.pos.toArray(),obj:B.obj(),prompt:B.prompt(),zone:VB.G.zone,at:VB.G.api.dockedAt(),hp:VB.P.hp,focus:VB.P.focus,act1:VB.G.flags.act1,mark:B.mk()?.pos.toArray(),film:VB.G.api.cinematic.activeId}));
  const say=async(re,max=10)=>{
    for(let i=0;i<max;i++){
      await p.waitForTimeout(180);
      const next=p.locator('.talk button.next:visible');if(await next.count()){
        try{await next.click({timeout:5000});}catch(e){const hit=await next.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {rect:[x,y,r.width,r.height],target:t?.outerHTML.slice(0,300),lock:document.pointerLockElement?.id,modal:document.body.classList.contains('modal')};});console.log('DIALOG POINTER',JSON.stringify(hit));await p.shot('act1-dialog-pointer-'+mode);throw e;}continue;}
      const opt=p.locator('.talk button.opt:visible');if(!await opt.count())break;
      let b=re&&opt.filter({hasText:re});if(b&&await b.count()){await b.first().click();break;}await opt.first().click();
    }
    await p.sim(.2);
  };
  // Walking through the actual collision and route graph; use ordinary E
  // or the same mobile touch action button as the live HUD.
  const walk=async(re,dist=3,max=80)=>{
    return p.evaluate(async({re,dist,max})=>{
      const pilot=await PILOT,m=B.mk(),rx=re?new RegExp(re,'i'):null;
      return !!m&&await pilot.walk(()=>m.pos,()=>Math.hypot(VB.P.pos.x-m.pos.x,VB.P.pos.z-m.pos.z)<dist&&(!rx||rx.test(B.prompt())),max);
    },{re:re?re.source:null,dist,max});
  };
  const requireWalk=async(re,dist,max)=>{if(!await walk(re,dist,max))throw Error('ordinary walking did not reach '+re+': '+JSON.stringify(await state()));};
  async function action(key,act,hold=.08){
    if(!touch){await p.evaluate(k=>{B.tap(k);B.sim(.12);},key);return;}
    const e=p.locator('[data-act="'+act+'"]:visible');if(!await e.count())await p.locator('.touch-more').click();
    await p.evaluate(({act,hold})=>{
      const el=document.querySelector('[data-act="'+act+'"]'),r=el.getBoundingClientRect(),t=new Touch({identifier:8,target:el,clientX:r.x+r.width/2,clientY:r.y+r.height/2});
      el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t],changedTouches:[t]}));B.sim(hold);
      el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[t]}));B.sim(.1);
    },{act,hold});
  }
  const face=()=>p.evaluate(()=>{const {G,P}=VB,m=B.mk();for(let i=0;i<12;i++){const x=m.pos.x-P.pos.x,z=m.pos.z-P.pos.z,a=Math.atan2(-x,-z),d=Math.atan2(Math.sin(a-P.camYaw),Math.cos(a-P.camYaw));B.look(-d/(.0022*G.sens),0);B.sim(.08);if(Math.abs(d)<.09)break;}});
  if(mode==='blade'){
    await stage(1,3,{bladeStep:1},'hollow');
    await p.evaluate(()=>{VB.G.flags.blade=0;VB.missions.callingJump(0,4);});
    await p.sim(.2);await requireWalk(/Take the stillblade/,3.4,100);await action('KeyE','act');await p.sim(.2);
    const frame=await p.evaluate(async()=>{const R=await import('/js/rpg.js');return {blade:VB.G.flags.blade,frame:R.equippedItem('frame')?.id,uid:R.equippedItem('frame')?.uid,obj:B.obj()};});
    console.log('FIRST BLADE',JSON.stringify(frame));p.ok(frame.blade&&frame.frame==='blade_frame_standard'&&/light cut/i.test(frame.obj),'taking the real blade awards and equips the original starter frame once');
    if(touch){for(let i=0;i<5&&await p.evaluate(()=>VB.P.weapon!==3);i++)await action('Digit4','missile');}
    else await action('Digit4','missile');
    await p.sim(.45);
    if(touch)await action(null,'fire',.06);else await p.evaluate(()=>{B.mouse(0,true);B.sim(.05);B.mouse(0,false);B.sim(.4);});
    await p.sim(.35);p.ok((await state()).act1.bladeCut===1,'drawn ribbon performs real ordinary-input light cut');
    if(touch)await action(null,'aim',.5);else await p.evaluate(()=>{B.mouse(2,true);B.sim(.5);B.mouse(2,false);B.sim(.1);});
    await p.sim(.15);p.ok((await state()).act1.bladeGuard===1,'ordinary guard practice advances to the original salvage encounter');
    await p.shot('act1-first-blade-'+(touch?'touch':'desktop'));
    // This local checkpoint stages the already-existing salvage victory.
    // Full original quest traversal is independently tested by hush.cjs.
    await p.evaluate(()=>{VB.spawnAt('sump');VB.missions.callingJump(0,6);});await p.sim(.25);
    await requireWalk(/Speak to the grate/,3.4,100);await action('KeyE','act');await say();
    await requireWalk(/Ask about the ribbon/,3.4,60);await action('KeyE','act');await say(/Take Listener cyan/);
    await p.sim(.2);
    const done=await p.evaluate(async()=>{const R=await import('/js/rpg.js');return {story:VB.G.story,flags:VB.G.flags.act1,color:R.currentBladeColor().id,uid:R.equippedItem('frame')?.uid,hushQ:VB.G.flags.hushQ};});console.log('FIRST BLADE DONE',JSON.stringify(done));
    p.ok(done.story===2&&done.flags.bladeTone==='teal'&&done.color==='cyan'&&done.uid===frame.uid&&done.hushQ===1,'tone selection preserves frame and finishes the actual main story gate');
  } else if(mode==='sanctuary'){
    await stage(4,4,{sanctuaryStep:1},'tacet');await requireWalk(/Talk to Keeper Ilse/,3.3);await action('KeyE','act');await say();
    p.ok((await state()).act1.sanctuaryStep===2,'Ilse’s original interaction advances the actual revised sanctuary');
    if(/Enter the training court/i.test(await p.evaluate(()=>B.mk()?.label)))await requireWalk(null,1.5,100);
    await requireWalk(null,7,100);await face();await action('KeyF','push');await p.sim(.25);
    p.ok((await state()).act1.sanctuaryPush===1,'ordinary aim and Push rings the physical training post');
    await p.shot('act1-sanctuary-training-'+(touch?'touch':'desktop'));
    if(resume){await restore();const mid=await state();p.ok(mid.story===4&&mid.act1.sanctuaryPush===1&&mid.act1.sanctuaryStep===3&&/Pull/i.test(mid.obj),'Continue resumes exactly after the successful first sanctuary cast');}
    if(/Return through the training door/i.test(await p.evaluate(()=>B.mk()?.label)))await requireWalk(null,1.5,100);
    await requireWalk(null,7,100);await face();await action('KeyR','pull');await p.sim(.25);
    p.ok((await state()).act1.sanctuaryPull===1,'ordinary aim and Pull resonates at the sounding bowl');
    if(/Enter the archive wing/i.test(await p.evaluate(()=>B.mk()?.label)))await requireWalk(null,1.5,100);
    await requireWalk(/Decide/,3.4,100);await action('KeyE','act');await say(/Share both readings/);
    const s=await state();console.log('SANCTUARY',JSON.stringify(s));p.ok(s.story===5&&s.act1.sanctuary==='shared','archive choice completes the chapter and preserves selected history');
    if(resume){const cr=await p.evaluate(()=>VB.G.credits);await restore();const end=await state();p.ok(end.story===5&&end.act1.sanctuary==='shared'&&await p.evaluate(()=>VB.G.credits)===cr,'Continue preserves the archive decision and single original chapter payout');}
    await p.shot('act1-sanctuary-archive-'+(touch?'touch':'desktop'));
  } else if(mode==='malek'){
    await stage(7,0,{malekStep:1,evidence:'witnesses'},'patience');await requireWalk(/Answer private transmission/,3.9,100);
    const before=await p.evaluate(()=>{const {G}=VB,obj=G.sceneRoot.getObjectByName('act1-malek-projection');return {one:!!obj,rig:obj?.getObjectByName('lord-malek')?.userData.bladeForm,npcs:Object.keys(G.npcs).filter(k=>/Act1/.test(k))};});
    p.ok(before.one&&before.rig==='bolster'&&before.npcs.length===0,'one original projected actor, no accidental anchor NPCs');
    await action('KeyE','act');await p.getByRole('button',{name:'Skip cinematic',exact:true}).waitFor({timeout:5000});
    await p.sim(.5);await p.shot('act1-malek-audience-'+(touch?'touch':'desktop'));
    await p.getByRole('button',{name:'Hear him out',exact:true}).click();await p.sim(1.2);await p.shot('act1-malek-portrait-'+(touch?'touch':'desktop'));
    await p.getByRole('button',{name:'Skip cinematic',exact:true}).click();await p.waitForTimeout(250);
    p.ok((await state()).act1.malek===undefined,'skip does not decide the story choice');
    if(resume){await restore();const mid=await state();p.ok(mid.story===7&&mid.act1.malekStep===1&&mid.act1.malek===undefined&&await p.evaluate(()=>VB.G.api.cinematic.seen('veyra.act1.malek.audience')),'Continue after a skipped projection restores the unanswered invitation without replaying presentation');}
    await p.sim(.2);await requireWalk(/Answer private transmission/,3.9,25);await action('KeyE','act');
    await say(/Who gets to audit/);
    const s=await state();console.log('MALEK',JSON.stringify(s));
    p.ok(s.act1.malek==='question'&&s.act1.malekEncounter===1&&/Dominion screen/i.test(s.obj)&&!s.film,'choosing after cinematic releases controls and advances to the original fleet finale');
    p.ok(await p.evaluate(async()=>{const R=await import('/js/rpg.js');return R.rpgState().standing.kindling===2&&R.rpgState().standing.dominion===-1;}),'questioning Malek applies actual persistent faction standing only once');
    p.ok(await p.evaluate(()=>!VB.G.sceneRoot.getObjectByName('act1-malek-projection')),'projection removed at checkpoint');
    if(resume){const cr=await p.evaluate(()=>VB.G.credits);await restore();const end=await state();p.ok(end.story===7&&end.act1.malek==='question'&&/Dominion screen/i.test(end.obj)&&await p.evaluate(async()=>{const R=await import('/js/rpg.js');return R.rpgState().standing.kindling===2;})&&await p.evaluate(()=>VB.G.credits)===cr,'Continue restores Malek’s decision and standing, and does not duplicate rewards or the encounter');}
  } else if(mode==='duels'){
    for(const c of [{n:3,step:2,inner:{hunterStep:1},place:'patience',role:'examiner'},{n:6,step:2,inner:{apprenticeStep:1},place:'meridian',role:'apprentice'}]){
      await stage(c.n,c.step,c.inner,c.place);
      // Walk to the encounter using the actual local dock and collision graph;
      // pilot supplies ordinary aim/fire/strafe/guard to defeat it.
      const got=await p.evaluate(async role=>{
        const pilot=await PILOT,m=B.mk();pilot.T.careful=true;
        const approach=await pilot.walk(()=>m.pos,()=>!!VB.G.ents.find(e=>e.act1Role===role),95);
        const e=VB.G.ents.find(e=>e.act1Role===role);
        return {approach,role,e:e?{h:e.hull,hp:e.hullMax,alive:e.alive,at:e.pos.toArray()}:null,pos:VB.P.pos.toArray(),dock:VB.G.api.dockedAt(),stalls:pilot.T.stalls?.slice(-4)};
      },c.role);
      console.log('DUEL APPROACH',JSON.stringify(got));p.ok(got.approach&&got.e?.alive,'the named '+c.role+' spawns only after ordinary approach');
      if(!got.approach)continue;
      await p.shot('act1-'+c.role+'-approach');
      const won=await p.evaluate(async({role,chapter})=>{
        const pilot=await PILOT,m=B.mk(),G=VB.G;let phase=false;
        const r=await pilot.walk(()=>m.pos,()=>{const e=G.ents.find(e=>e.act1Role===role);if(e?.act1Phase===2)phase=true;return role==='examiner'?G.story>chapter:!!G.flags.act1.apprentice;},130);
        return {won:r,phase,story:G.story,hp:VB.P.hp,alive:VB.P.alive,objective:B.obj(),stalls:pilot.T.stalls?.slice(-4)};
      },{role:c.role,chapter:c.n});
      console.log('DUEL RESULT',JSON.stringify(won));p.ok(won.won&&won.alive&&(c.role!=='apprentice'||won.phase),'ordinary input defeats '+c.role+(c.role==='apprentice'?' through both stances':''));
    }
  }else if(mode==='mentor'){
    await stage(2,2,{mentorStep:1,mentor:undefined},'patience');await requireWalk(/Talk to.*Varro/,3.4,100);await action('KeyE','act');await say(/Listen until/);
    p.ok((await state()).story===3&&(await state()).act1.mentor==='listen','mentor choice uses real NPC and advances original chapter');
    await stage(5,2,{forbiddenStep:1,evidence:undefined},'sump');await requireWalk(/Talk to Moth/,3.4,100);await action('KeyE','act');await say(/Give the witnesses/);
    p.ok((await state()).story===6&&(await state()).act1.evidence==='witnesses','Moth’s witness choice uses real NPC and advances original chapter');
    p.ok(await p.evaluate(async()=>{const R=await import('/js/rpg.js');return R.rpgState().standing.kindling===10&&R.rpgState().standing.dominion===-5;}),'witness choice adds two standing beyond the original eight-point chapter standing grant');
  }else if(mode==='memories'){
    await stage(8,0,{aftermath:1,malekEncounter:1,malek:'question',sanctuary:'shared',sanctuaryPush:1,sanctuaryPull:1,evidence:'witnesses'},'tacet');
    await p.evaluate(()=>{VB.G.flags.won=true;});await p.sim(.2);
    const visit=async(id,prompt)=>{
      const arrived=await p.evaluate(async({id,prompt})=>{
        const pilot=await PILOT,G=VB.G;
        const at=G.npcs[id]?.pos||G.handles.find(h=>h.zone===G.zone&&typeof h.label==='string'&&h.label.includes(prompt))?.pos;
        return !!at&&await pilot.walk(()=>at,()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<3.3&&B.prompt().includes(prompt),90);
      },{id,prompt});
      if(!arrived)throw Error('local memory conversation not reachable: '+prompt+' '+JSON.stringify(await state()));
      await action('KeyE','act');
    };
    const play=async(title,id)=>{
      const cr=await p.evaluate(()=>VB.G.credits);
      for(let i=0;i<10;i++){await p.waitForTimeout(180);const next=p.locator('.talk button.next:visible');if(!await next.count())break;await next.click({timeout:5000});}
      await p.locator('.talk button.opt:visible').filter({hasText:'View story scene: '+title}).first().click({timeout:5000});
      await p.getByRole('button',{name:'Skip cinematic',exact:true}).waitFor({timeout:10000});
      p.ok(await p.evaluate(id=>VB.G.api.cinematic.activeId===id,id),'real earned scene is offered and opened: '+id);
      await p.shot('act1-memory-'+id.replaceAll('.','-'));
      await p.getByRole('button',{name:'Skip cinematic',exact:true}).click();await p.sim(.3);
      p.ok(await p.evaluate(({id,cr})=>VB.G.api.cinematic.seen(id)&&VB.G.credits===cr&&!VB.G.api.cinematic.activeId,{id,cr}),'earned memory closes, records optional history and pays no reward');
    };
    await visit('ilse','Keeper Ilse');await play('Two honest readings','veyra.revised.sanctuary.shared');
    // Local campaign prerequisite is explicitly staged, not inferred from Veyra.
    await p.evaluate(()=>{VB.G.flags.kharuun={step:5,choice:'rigged'};VB.spawnAt('ashwater');});await p.sim(.25);
    await visit('hadda','Warden Hadda Roun');await play('Different observations','galactic.compare.kharuun.tacet');
  }else throw Error('unknown Act I fixture '+mode);
  if(touch){const e=await p.evaluate(()=>ACT1_TOUCH_INPUTS);console.log('TOUCH MOVEMENT',JSON.stringify(e));p.ok(e.start>0&&e.move>0&&e.look>0,'actual touchscreen movement stick and drag camera input were exercised');}
},touch?{touch:true,w:844,h:390}:{w:960,h:540}).catch(e=>{console.log(e);process.exit(1);});
