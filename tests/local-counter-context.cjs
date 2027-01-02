// Local arrival fixtures deliberately isolate service interaction, not flight or
// campaign completion. Every shop is opened by native movement/action + its
// real prompt/dialogue, not direct shop calls. Exact saved outcomes are setup.
const path=require('path'),touch=process.argv[2]==='touch',tag=touch?'local-counter-touch':'local-counter-desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms),press=async sel=>{await(touch?p.tap(sel):p.click(sel));await wait(250)},key=k=>press(`[data-k="${k}"]`);
 if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 await p.addScriptTag({path:path.join(__dirname,'talkkit.js')});
 await p.waitForFunction(()=>!!window.H,null,{polling:50});
 const cases=[
  {id:'ngozi',zone:'city',place:'glass',npc:'ngozi',item:'saltroot',match:'active event',word:'exchange|price',choice:'Browse wares'},
  {id:'pim',zone:'city',place:'glass',npc:'pim',item:'saltroot_stew',word:'regular stock',choice:'Browse wares'},
  {id:'nim',zone:'kharuun',place:'ashwater',label:'Talk to Nim Tarry',item:'repair_kit',word:'maintenance obligation',choice:'Browse wares'},
  {id:'crownwater-stores',zone:'elyndra',place:'crownwater',label:'Browse Crownwater Stores',item:'repair_kit',word:'licensed study'},
  {id:'chandra-ceramics',zone:'chandra',place:'chandra-votive',label:'Talk to Rill Venn',item:'repair_kit',word:'date on emergency',choice:'Browse wares'},
  {id:'habes-glassmere-stores',zone:'habes',place:'glassmere',label:'Talk to Ivo Dask',item:'sunfruit',word:'stewardship compact'}
 ];
 const approach=spec=>p.evaluate(async spec=>{
   const {G,P}=VB,{solid,groundAt,lineClear}=await import('/js/world.js'),{placePlayer}=await import('/js/player.js'),V=P.pos.constructor;
   await VB.spawnAt(spec.place,spec.zone); for(let i=0;i<30;i++)VB.step(1/30);
   const h=spec.npc?G.npcs[spec.npc]:G.handles.find(h=>h.zone===spec.zone&&h.label===spec.label);
   if(!h?.pos)return {ok:false,why:'missing mounted handle',labels:G.handles.filter(h=>h.zone===spec.zone).map(h=>h.label).slice(0,80)};
   const label=spec.npc?'Talk to '+h.name:spec.label, target=h.pos;
   // A short clear adjacent approach is a fixture; native walking and prompt
   // are exercised after placement, not substituted by direct callbacks.
   let start=null;for(const d of [7,5])for(let a=0;a<Math.PI*2&&!start;a+=Math.PI/8){
     const x=target.x+Math.cos(a)*d,z=target.z+Math.sin(a)*d,y=groundAt(x,target.y+1,z);
     if(!Number.isFinite(y)||Math.abs(y-target.y)>1.6)continue;
     // A centre/shin ray can miss an actual crate touching our shoulder.
     // Sample the full ordinary player's swept body to a prompt-distance
     // endpoint rather than selecting an obstructed artificial approach.
     let clear=true;
     for(let r=d;r>=2.3&&clear;r-=.24){
       const xx=target.x+Math.cos(a)*r,zz=target.z+Math.sin(a)*r,yy=groundAt(xx,target.y+1,zz);
       if(!Number.isFinite(yy)||Math.abs(yy-y)>.4||solid(xx,yy+.92,zz,.44,.82).length)clear=false;
     }
     if(clear&&lineClear(new V(x,y+.7,z),new V(target.x,target.y+.7,target.z)))start={x,y,z};
   }
   if(!start)return {ok:false,why:'no clear short fixture approach'};
   placePlayer(start.x,start.y,start.z,Math.atan2(-(target.x-start.x),-(target.z-start.z)));B.sim(.2);
   const ok=await H.use({x:target.x,y:target.y,z:target.z},new RegExp(label.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')),20);
   return {ok,prompt:B.prompt(),label,moved:Math.hypot(P.pos.x-start.x,P.pos.z-start.z)>1, pos:P.pos.toArray(),target:target.toArray(),zone:G.zone,mode:G.mode,frozen:G.frozen,dialog:VB.ui.isOpen(),nearby:document.querySelector('.talk')?.textContent?.slice(0,200),screen:document.querySelector('.screen')?.textContent?.slice(0,200)};
 },spec);
 const option=async name=>{
  for(let i=0;i<15;i++){
    const choice=p.locator('.talk button.opt').filter({hasText:name}).first();
    if(await choice.isVisible()){await(touch?choice.tap():choice.click());await wait(300);return true}
    const next=p.locator('.talk button.next');if(await next.isVisible())await press('.talk button.next');else await wait(220);
  }return false;
 };
 await p.evaluate(()=>{const G=VB.G;G.story=99;VB.missions.start();G.flags.flown=1;G.credits=12000;G.heat=0;G.joined=false;
   G.flags.posts={glass:7};
   G.flags.econ={events:[{id:'blight',age:90}]};
   G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'withdraw',evidence:7},act5:{step:4,choice:'freed',witness:7}};
   G.flags.elyndra={step:7,choice:'licensed',surveys:63};
   G.flags.chandra={step:9,response:'mediate',reform:'sunset'};
   G.flags.habes={step:7,choice:'joint',evidence:15};
 });
 for(const spec of cases){
   const reached=await approach(spec);console.log(JSON.stringify({id:spec.id,reached}));
   if(!reached.ok||!reached.moved){await p.shot(tag+'-failed-'+spec.id);p.ok(false,'ordinary approach failed: '+spec.id);continue;}
   p.ok(true,'walk and activate existing local prompt: '+spec.id);
   if(spec.choice&&!await p.locator('.sheeted.shop').isVisible())p.ok(await option(spec.choice),'existing named dialogue leads to commerce: '+spec.id);
   await p.waitForSelector('.sheeted.shop',{timeout:8000});await wait(250);
   const before=await p.evaluate(async ({id,item})=>{const C=await import('/js/commerce.js');return {greeting:document.querySelector('.counter-greeting')?.textContent,news:document.querySelector('.local-market-news')?.textContent,quote:C.listing(id).find(q=>q.id===item),cr:VB.G.credits}},spec);
   p.ok(new RegExp(spec.word,'i').test(before.greeting||''),'local actual state note: '+spec.id);
   if(spec.match)p.ok(/Saltroot blight/.test(before.news||''),'correct live event on actual market sheet');
   p.ok(!!before.quote?.ok,'existing actual stock buyable: '+spec.id);
   await key('row-'+before.quote.key);await key('do-buy');
   const after=await p.evaluate(async ({id,item})=>{const C=await import('/js/commerce.js');return {quote:C.listing(id).find(q=>q.id===item),cr:VB.G.credits,saved:VB.G.flags.merch?.[id]?.seen}},spec);
   p.ok(after.cr===before.cr-before.quote.price&&after.saved===1&&after.quote.have===before.quote.have+1,'actual purchase, quote and existing save record: '+spec.id);
   if(['ngozi','crownwater-stores','habes-glassmere-stores'].includes(spec.id))await p.shot(tag+'-'+spec.id);
   await key('close');await wait(300);
 }
 if(touch)p.ok(await p.evaluate(()=>B.used.stick&&B.used.act),'native touch virtual joystick/action used');
 p.ok(await p.evaluate(()=>VB.G.zone==='habes'&&VB.G.mode==='foot'&&!VB.G.frozen),'restored play and completed native location fixture sequence');
},touch?{w:390,h:844,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exit(1)});
