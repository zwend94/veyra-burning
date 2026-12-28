// A free-play physical resort lounge table using the existing Circuit Garden
// board rule and shared sheet. This uses fictional game credits only; no wager.
import {G} from './core.js';
import {newGarden,gardenMove,gardenAI} from './zenith-games.js';
import {grant} from './commerce.js';
import {addXp} from './rpg.js';
import {note} from './journal.js';
import {$,button,openSheet} from './sheet.js';
export function settleHabesGarden(s,at='Quiet Isle'){
 if(!s.done||s.score[0]<=s.score[1]||!grant({credits:60},'habes-garden-win').ok)return false;
 const venue=at==='Aulren Terrace'?'Aulren Terrace':'Quiet Isle';addXp(20,venue+' Garden');note('Won a free-play garden table on '+venue+'.');G.api.save();return true;
}
export function openHabesGarden(at='Quiet Isle'){
 const venue=at==='Aulren Terrace'?'Aulren Terrace':'Quiet Isle';
 let game=newGarden(),message='';
 const sh=openSheet({title:venue+' • Garden table',show:draw});if(!sh)return;
 const body=$('div','body',sh.box);
 function draw(){sh.sub.textContent='Free play • one shared Habes first-win prize';sh.redraw(body,()=>{
  $('p','note',body,'Claim a garden cell against the steward. Each orthogonal connection to your own cell scores a further point. Eight turns each.');
  $('p','note',body,'Jade '+game.score[0]+' • Ivory '+game.score[1]+' • '+(game.done?'Finished':'Your turn'));
  const grid=$('div','',body);grid.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(44px,1fr));gap:5px;max-width:360px';
  game.cells.forEach((c,i)=>{const b=button(grid,c===1?'J':c===2?'I':'·','btn small','cell-'+i,()=>{if(!gardenMove(game,i))return;if(!game.done)gardenMove(game,gardenAI(game));if(game.done)message=game.score[0]>game.score[1]?(settleHabesGarden(game,venue)?'First win: 60 cr.':'You won. First prize already paid.'):game.score[0]===game.score[1]?'Draw.':'The steward wins.';draw();});b.disabled=!!c||game.done;b.setAttribute('aria-label','Cell '+(i+1)+(c===1?' jade':c===2?' ivory':' empty'));});
  if(game.done){$('p','note',body,message);button(body,'New game','btn small','new',()=>{game=newGarden();message='';draw();});}
 });}sh.start();
}
