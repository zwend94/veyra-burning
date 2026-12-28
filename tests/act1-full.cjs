// One fresh save from Halden, no mission jumps/teleports, no injected
// equipment, rewards, defeat or state. The live prologue skip is used to
// reach the first playable district; separate prologue tests own its flight.
// A bounded run may stop at a real chapter and export its authentic game
// save. A later run imports that unchanged file via Settings and Continue;
// never edit a checkpoint to make it pass.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),seconds=+process.argv[2]||900;
const stop=+(process.env.VB_ACT1_STOP||8),resume=process.env.VB_ACT1_RESUME,shots=path.join(__dirname,'shots');
if(!Number.isInteger(stop)||stop<1||stop>8)throw Error('invalid Act I stop');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
require('./lib.cjs').run(async p=>{
  const boot=async()=>{await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.waitForTimeout(240);};
  const button=async t=>{await p.waitForTimeout(240);await p.getByRole('button',{name:t,exact:true}).click();};
  let expected=0,incoming=null;
  if(resume){
    const raw=fs.readFileSync(resume,'utf8'),s=JSON.parse(raw);if(s.v!==2||s.flags?.act1?.route!==1||!Number.isInteger(s.story)||s.story<0||s.story>=stop||(s.story===0&&!s.step&&!s.flags.act1.awakeningStep))throw Error('not an authentic prior revised Act I checkpoint in range');
    expected=s.story;incoming=s;console.log('IMPORT AUTHENTIC CHECKPOINT',JSON.stringify({sha256:hash(raw),story:s.story,step:s.step,credits:s.credits}));
    // Title import is the same supported transfer as a player moving a save
    // between browsers. The starter page created by lib.run is throwaway.
    await p.reload();await boot();await button('Settings');
    const [fc]=await Promise.all([p.waitForEvent('filechooser'),button('Import save')]);await fc.setFiles({name:'act1-continuation.json',mimeType:'application/json',buffer:Buffer.from(raw)});
    await p.waitForTimeout(500);await p.reload();await boot();await button('Continue');await p.waitForTimeout(500);await p.sim(.2);
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:10000});
  }
  const initial=await p.evaluate(()=>({story:VB.G.story,route:VB.G.flags.act1?.route,zone:VB.G.zone,mode:VB.G.mode,credits:VB.G.credits,flags:VB.G.flags.act1}));
  console.log(resume?'CONTINUED ACT I':'FRESH ACT I',JSON.stringify(initial));
  p.ok(initial.story===expected&&initial.route===1&&initial.mode==='foot'&&(!incoming||(initial.credits===incoming.credits&&Object.entries(incoming.flags.act1).every(([k,v])=>initial.flags[k]===v))),resume?'authentic checkpoint imports and Continues with the original earned progress':'new-game revised route starts on Halden');
  if(initial.story!==expected||initial.route!==1)throw Error('not the requested revised route');
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  p.on('console',m=>{if(m.text().startsWith('ACT I LIVE'))console.log(m.text());});
  const r=await p.evaluate(async ({seconds,stop})=>{
    const pilot=await PILOT,{G}=VB,chapters=[];pilot.T.careful=true;
    // This test covers Veyra's own Act I. The Convergence now leads the objectives after chapter 1 and has its own full
    // ordinary-input run (convergence-play.cjs), so here it is recorded as over. Nothing else is set.
    const {guides,KINDS}=await import('/js/convergence-state.js');
    let last=-1,lastObj='',lastReport=-30;const result=await pilot.play(stop,seconds*1000,6800,()=>{
      if(G.story===1&&guides(G.flags)){G.flags.convergence={v:1,first:true,heard:true,done:[...KINDS],picks:{},resolution:'open'};console.log('ACT I LIVE Convergence recorded as over for this Act I test');}
      if(G.story!==last){last=G.story;chapters.push({story:last,flags:JSON.parse(JSON.stringify(G.flags.act1)),credits:G.credits,place:G.api.dockedAt(),zone:G.zone});console.log('ACT I LIVE chapter '+G.story);}
      const obj=B.obj().split(' [')[0];if(obj!==lastObj||pilot.T.t-lastReport>=45){lastObj=obj;lastReport=pilot.T.t;console.log('ACT I LIVE '+Math.round(pilot.T.t)+'s '+G.story+' '+obj+' '+G.zone+'/'+G.mode+' HP '+Math.round(VB.P.hp));}
      return G.story>=stop;
    });
    return {...result,chapters,final:{story:G.story,flags:G.flags.act1,won:G.flags.won,hushQ:G.flags.hushQ,blade:G.flags.blade,credits:G.credits}};
  },{seconds,stop});
  for(const l of r.log)console.log('ACT I',l.s+'s',l.step,'HP',l.hp,'hull',l.hull,'deaths',l.deaths);
  for(const c of r.chapters)console.log('CHAPTER',JSON.stringify(c));
  if(!r.done){for(const lock of r.freezeLog||[])console.log('FREEZE OWNER',JSON.stringify(lock));for(const stall of r.stalls?.slice(-15)||[])console.log('STUCK',JSON.stringify(stall));console.log('STOPPED AT',JSON.stringify(r.now));}
  console.log('ACT I FINAL',JSON.stringify(r.final));
  fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,'act1-full-'+expected+'-'+stop+'.json'),JSON.stringify(r));
  const f=r.final.flags||{},requiredByChapter=[['awake','firstPush'],['bladeCut','bladeGuard','commonFrame','bladeTone'],['mentor'],['hunter'],['sanctuaryPush','sanctuaryPull','sanctuary'],['evidence'],['apprentice'],['malek','malekEncounter','aftermath']],required=requiredByChapter.slice(0,stop).flat();
  p.ok(r.done&&r.final.story===stop&&(stop!==8||r.final.won)&&(stop<2||r.final.blade&&r.final.hushQ>=1)&&required.every(k=>!!f[k]),'ordinary input completes requested Act I chapters through '+stop+' with every applicable original/new history');
  await p.shot('act1-full-'+expected+'-'+stop);
  // Preserve actual generated save evidence even at a failed time boundary.
  // Failure remains failure; this file is only for legitimate Continue.
  await p.evaluate(()=>VB.G.api.save());await p.reload();await boot();await button('Settings');
  const [dl]=await Promise.all([p.waitForEvent('download'),button('Export save')]);const exported=fs.readFileSync(await dl.path(),'utf8'),ex=JSON.parse(exported);
  fs.writeFileSync(path.join(shots,'act1-continuation.json'),exported);console.log('EXPORTED ACT I CHECKPOINT',JSON.stringify({sha256:hash(exported),story:ex.story,step:ex.step,credits:ex.credits}));
  if(!r.done)return;
  await p.reload();await boot();await button('Continue');const saved=await p.evaluate(()=>({story:VB.G.story,flags:VB.G.flags.act1,won:VB.G.flags.won,credits:VB.G.credits}));
  p.ok(saved.story===stop&&saved.won===r.final.won&&saved.credits===r.final.credits&&required.every(k=>saved.flags[k]===f[k]),'actual Continue restores the revised history and one-time payout for this segment');
}).catch(e=>{console.log(e);process.exit(1);});
