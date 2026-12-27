// One fresh save from Halden, no mission jumps/teleports, no injected
// equipment, rewards, defeat or state. The live prologue skip is used to
// reach the first playable district; separate prologue tests own its flight.
const path=require('node:path'),fs=require('node:fs'),seconds=+process.argv[2]||900;
require('./lib.cjs').run(async p=>{
  const initial=await p.evaluate(()=>({story:VB.G.story,route:VB.G.flags.act1?.route,zone:VB.G.zone,mode:VB.G.mode,credits:VB.G.credits}));
  console.log('FRESH ACT I',JSON.stringify(initial));p.ok(initial.story===0&&initial.route===1&&initial.zone==='city'&&initial.mode==='foot','new-game revised route starts on Halden');
  if(initial.story!==0||initial.route!==1)throw Error('not a fresh revised route');
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const r=await p.evaluate(async seconds=>{
    const pilot=await PILOT,{G}=VB,chapters=[];pilot.T.careful=true;
    let last=-1;const result=await pilot.play(8,seconds*1000,6800,()=>{
      if(G.story!==last){last=G.story;chapters.push({story:last,flags:JSON.parse(JSON.stringify(G.flags.act1)),credits:G.credits,place:G.api.dockedAt(),zone:G.zone});}
      return G.story>=8;
    });
    return {...result,chapters,final:{story:G.story,flags:G.flags.act1,won:G.flags.won,hushQ:G.flags.hushQ,blade:G.flags.blade,credits:G.credits}};
  },seconds);
  for(const l of r.log)console.log('ACT I',l.s+'s',l.step,'HP',l.hp,'hull',l.hull,'deaths',l.deaths);
  for(const c of r.chapters)console.log('CHAPTER',JSON.stringify(c));
  if(!r.done){for(const stall of r.stalls?.slice(-15)||[])console.log('STUCK',JSON.stringify(stall));console.log('STOPPED AT',JSON.stringify(r.now));}
  console.log('ACT I FINAL',JSON.stringify(r.final));
  fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});fs.writeFileSync(path.join(__dirname,'shots','act1-full.json'),JSON.stringify(r));
  const f=r.final.flags||{},required=['awake','firstPush','bladeCut','bladeGuard','commonFrame','bladeTone','mentor','hunter','sanctuaryPush','sanctuaryPull','sanctuary','evidence','apprentice','malek','malekEncounter','aftermath'];
  p.ok(r.done&&r.final.story===8&&r.final.won&&r.final.blade&&r.final.hushQ>=1&&required.every(k=>!!f[k]),'fresh path completes all eight original/revised missions and records every new choice and training milestone');
  await p.shot('act1-full-final');
  if(!r.done)return;
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).click();const save=await p.evaluate(()=>({story:VB.G.story,flags:VB.G.flags.act1,won:VB.G.flags.won,credits:VB.G.credits}));
  p.ok(save.story===8&&save.won===r.final.won&&save.credits===r.final.credits&&required.every(k=>save.flags[k]===f[k]),'Continue restores final revised history and one-time payout');
}).catch(e=>{console.log(e);process.exit(1);});
