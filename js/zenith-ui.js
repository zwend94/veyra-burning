import { ZENITH_LANDMARKS } from './zenith-furnishings.js';
import { assetManifest } from './asset-library.js';
import { EXHIBITS } from './zenith-exhibits.js';
import { census } from './first-watch.js';
import { G } from './core.js';
import { $,button,openSheet } from './sheet.js';
import { grant } from './commerce.js';
import { newGarden,gardenMove,gardenAI,newDials,dialMove,settleWin } from './zenith-games.js';
import { newSandbox,sandboxAction,sandboxView,MEDKIT_PRICE,simulatorMove } from './zenith-sandbox.js';
import { newGame, turn, legalMoves, view, play, aiMove } from './cards.js';
import { mountZenithSim, mountTargetDrill } from './zenith-sim-ui.js';
import { ZENITH_SHOPS } from './zenith.js';
import { ZENITH_PAVILIONS } from './zenith-pavilions.js';
import { HUB_DISTRICTS, HUB_COVERAGE } from './zenith-hub.js';
const ROW='btn small';
export function openZenithDirectory(){
  const sh=openSheet({title:'The Zenith Exchange • visitor directory',show:draw});if(!sh)return;const body=$('div','body',sh.box);
  function draw(){sh.redraw(body,()=>{
    const h=(t)=>$('h3','',body,t),p=t=>$('p','note',body,t);
    if (G.flags.watchSlip === true && !G.flags.granted?.watchManifest) {
      h('Lift Nine • passenger correction');
      if (G.flags.watchChart === true) p('Chart filed: 300 recorded departures, not verified arrivals. Bring the record to Sallow at Cinder Dock.');
      else {
        p('The cargo column reports empty. Add the three recorded boarding entries on the Halden slip, not available bunks or verified arrivals.');
        const feedback = $('p','note',body);
        feedback.setAttribute('aria-live','polite');
        for (const n of [100, 300, 3]) button(body, n + ' passengers', ROW, 'count-'+n, () => {
          const warning = census(n);
          if (warning) feedback.textContent = warning;
          else draw();
        });
      }
    }
    h('Interior commercial promenade');p('Disembark and walk straight through the hangar doorway. All eleven merchants face the continuous lower concourse; the six original external commodity price boards remain separate flight destinations.');
    ZENITH_SHOPS.filter(m=>m.point.startsWith('market')).forEach(m=>p(m.name+' • '+m.spec));
    h('Lower gallery');p('Passenger cabin, hangar, all eleven merchants, crafting, clothing, dining and ship fitting.');
    h('Upper gallery');p('Take the lift beside the cabin for Undertow, Circuit Garden, Twin Dials, lane simulator, visitor berth, purchasable Crown Suite (stash, wardrobe and trophies), and independent developer bench.');
    h('Public collections');p(EXHIBITS.length+' public exhibits can be inspected at their display markers.');
    for(const d of HUB_DISTRICTS){h(d.name);p(d.blurb+' Use the front entrance bank or rear express directory for any deck or the public hangar.');for(const a of [...ZENITH_PAVILIONS,...ZENITH_LANDMARKS].filter(a=>a.deck===d.id))p(a.label);}
  });}sh.start();
}

// Actual physical exhibit interpretation uses the original registered
// asset's metadata, not a duplicate 3D canvas or a fabricated lore unlock.
export function openZenithExhibit(e){
  if(!EXHIBITS.includes(e))return;
  let record=null,failed=false;
  const sh=openSheet({title:e.title,show:draw});if(!sh)return;
  const body=$('div','body',sh.box);
  function draw(){
    sh.redraw(body,()=>{
      $('h3','',body,'Public collection • scale display');
      if(e.demonstration){
        $('p','note',body,'This scale model combines an existing hull with optional spacecraft fittings.');
        return;
      }
      $('p','note',body,'The model on the plinth is a public visual study, not a usable ship, building or campaign location.');
      if(e.id.startsWith('listener')){
        $('p','note',body,G.flags.hush?'Review the notes you have earned in your own journal. A model cannot bestow Hush abilities.':'The exhibit is a study of architectural forms. Its purpose and provenance remain unresolved.');
      }
      if(record){
        $('p','note',body,record.creator+' • '+record.license);
        $('p','note',body,'Original model dimensions: '+(Array.isArray(record.dimensionsM)?record.dimensionsM.map(n=>Number(n).toFixed(2)).join(' × '):'unavailable')+' m; scale on this plinth '+e.scale.toFixed(3)+'.');
        $('p','note',body,'Registered identifier: '+e.id);
      }else $('p','note',body,failed?'Asset metadata unavailable; the public display remains accessible.':'Loading collection provenance…');
    });
  }
  sh.start();
  if(e.demonstration)return;
  assetManifest([e.id]).then(rows=>{record=rows.find(r=>r.id===e.id);failed=!record;if(sh.el.isConnected)draw();}).catch(()=>{failed=true;if(sh.el.isConnected)draw();});
}
export function openZenithCoverage(){
  const tabs=Object.fromEntries(HUB_DISTRICTS.map(d=>[d.id,d.name]));
  const sh=openSheet({title:'Zenith gameplay integration index',tabs,show:draw});if(!sh)return;const body=$('div','body',sh.box);
  function draw(district){sh.redraw(body,()=>{for(const row of HUB_COVERAGE.filter(q=>q.district===district)){
    const card=$('div','card',body);$('b','',card,row.id.replaceAll('-',' '));$('p','note',card,row.status+' • '+row.prereq);$('small','',card,row.source);
  }});}sh.start();
}
const prize=(game,win,sandbox)=>settleWin(game,win,sandbox,grant,()=>G.api.save());
export function openZenithGames(sandbox=false,initial=null){
  let fixture=sandbox?newSandbox():null, garden=fixture?.garden??newGarden(), dials=fixture?.dials??newDials(), cards=null, last='', stopSim=null;
  const tabs=sandbox?{bench:'Fixture bench',garden:'Circuit Garden',dials:'Twin Dials',cards:'Undertow practice',race:'Lane simulator',flight:'Flight trainer',racing:'Skyway slalom',targets:'Holo-reflex arena'}:{garden:'Circuit Garden',dials:'Twin Dials',race:'Lane simulator',flight:'Flight trainer',racing:'Skyway slalom',targets:'Holo-reflex arena'};
  const title=sandbox?'Zenith development bench — local fixture only':'Zenith entertainment lounge';
  let training=fixture||newSandbox();
  const sh=openSheet({title,tabs,tab:initial||undefined,show:render,onClose:()=>{stopSim?.();fixture=null;cards=null;}});
  if(!sh)return;
  const main=$('div','body',sh.box);
  function render(tab){
    stopSim?.();stopSim=null;
    sh.sub.textContent=sandbox?'Read/write only in this disposable fixture. No save or real credits.':'Free-play strategy tables; first win rewards once using normal credit rules.';
    sh.redraw(main,()=>{
      const add=(label,id,fn)=>button(main,label,ROW,id,()=>{fn();render(tab);});
      const note=t=>$('p','note',main,t);
      if(['flight','racing','targets'].includes(tab)){
        const settled=(s,improved)=>{if(sandbox)return '';const message=prize(tab,s.hits>=(tab==='targets'?8:6),false);if(improved&&!message.includes('First-win reward:'))G.api.save();return message;};
        stopSim=tab==='targets'?mountTargetDrill(main,sandbox?fixture.flags:G.flags,settled):mountZenithSim(main,tab,sandbox?fixture.flags:G.flags,settled);
      }else if(tab==='bench'){
        note('Actual shared pack, prices, XP thresholds, faction eligibility, relationship event ledger, companion choice validation, campaign ending checks and fleet purchase/paint work on a disposable state. These are data/rule fixtures, not live mission or companion entities.');
        note(JSON.stringify(sandboxView(fixture)));
        for(const [id,label] of Object.entries({buy:'Buy fixture medkit ('+MEDKIT_PRICE+' test cr)',use:'Remove fixture medkit',xp:'Grant 25 fixture XP',dialogue:'Choose support response',faction:'Advance fixture faction standing',style:'Toggle fitted ship paint',companion:'Set fixture companion choice',fund:'Grant 15,000 test cr',ship:'Purchase Stiletto from test yard',vehicle:'Purchase aircar for fixture garage',member:'Join or leave fixture Traders membership'}))add(label,id,()=>sandboxAction(fixture,id));
        add('Reset local fixture','reset',()=>{fixture=newSandbox();training=fixture;garden=fixture.garden;dials=fixture.dials;cards=null;last='';});
      }else if(tab==='garden'){
        note('Draft eight cells against the steward. Score one for each cell and one for each orthogonal connection to an existing own cell.');
        note('Violet garden '+garden.score[0]+' • Cyan steward '+garden.score[1]+' • '+(garden.done?'Game over':'Your turn'));
        const grid=$('div','',main);grid.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(44px,1fr));gap:5px;max-width:360px';
        garden.cells.forEach((c,i)=>{const b=button(grid,c===1?'V':c===2?'C':'·',ROW,'cell-'+i,()=>{if(!gardenMove(garden,i))return;if(!garden.done)gardenMove(garden,gardenAI(garden));if(garden.done)last=garden.score[0]>garden.score[1]?'You won!'+prize('garden',true,sandbox):garden.score[0]===garden.score[1]?'Draw.':'Steward won.';render(tab);});b.disabled=!!c||garden.done;b.setAttribute('aria-label','Cell '+(i+1)+(c===1?' violet':c===2?' cyan':' empty'));});
        if(garden.done){note(last);add('New game','new-garden',()=>{garden=newGarden();last='';});}
      }else if(tab==='dials'){
        note('Predict low (2–6), centre (7) or high (8–12). Three rolls; correct predictions score one, centre scores two. Win at two points.');
        note('Round '+dials.round+'/3 • Points '+dials.score);if(dials.last)note('Dials '+dials.last.a+' + '+dials.last.b+' = '+(dials.last.a+dials.last.b)+' — '+(dials.last.win?'Correct':'Miss'));
        if(!dials.done)for(const pick of ['low','centre','high'])add(pick,'dial-'+pick,()=>{dialMove(dials,pick);if(dials.done)last=dials.score>=2?'You won!'+prize('dials',true,sandbox):'Try another round.';});
        else {note(last);add('New round','new-dials',()=>{dials=newDials();last='';});}
      }else if(tab==='race'){
        const race=training.race;note('Arcade lane simulator: choose the illuminated lane at each gate. A missed gate adds two seconds. Runs and ghost records use an isolated practice flag table; never the campaign trial book.');
        note('Gate '+Math.min(race.at+1,race.gates.length)+'/'+race.gates.length+' • Time '+race.time.toFixed(1)+'s'+(race.done?' • Finished':' • Correct lane '+(race.gates[race.at]+1)));
        if(!race.done)for(let lane=0;lane<3;lane++)add('Lane '+(lane+1),'lane-'+lane,()=>simulatorMove(training,lane));
        else{note('Practice best '+(sandboxView(training).raceBest||'none')+'s');add('Restart simulator','new-race',()=>sandboxAction(training,'race'));}
      }else if(tab==='cards'){
        if(!cards)cards=newGame(814,0);const v=view(cards,0);
        note('Undertow rules: call Shallow or Deep, or doubt / answer a call. Higher wins unless total ≥10, then lower wins. Free practice.');
        note('Score '+v.score.join(' / ')+' • Tide '+v.tide+' • Hand '+v.hand.join(', '));
        if(cards.phase==='over'){note(cards.winner===0?'You won!':cards.winner===null?'Draw':'Steward won');add('Deal again','deal',()=>{cards=newGame(815,0);});}
        else for(const [i,m] of legalMoves(cards).entries())if(turn(cards)===0)add(m.type==='doubt'?'Doubt':m.type+' '+v.hand[m.card]+' '+(m.claim||''),'card-'+i,()=>{play(cards,m);while(turn(cards)===1)play(cards,aiMove(view(cards,1),1,'zenith',Math.random));});
      }
    });
  }
  sh.start();
}
