import { audio } from './audio.js';

const exteriorShots = new Set(['reveal', 'launch', 'approach', 'arrival']);

function openingSoundscape(shot) {
  if (shot === 'launch') return { zone: 'space', phase: 'launch' };
  if (exteriorShots.has(shot) || shot.startsWith('battle-')) return { zone: 'space', vessel: 'capital', mode: 'fly' };
  return { zone: 'space', room: 'command' };
}

// Stage approved exterior leases before the first visible cut of each film;
// captions and Skip remain independent of loading.
export function createPreludeCueGate(cut, update, {timeout=2400, schedule=setTimeout, cancel=clearTimeout}={}) {
  let version=0, closed=false, firstExterior=false, wait=null, timer=null, finish=null;
  let battleWait=null,battleTimer=null,battleFinish=null, scored=false;
  const prepBattle=()=>battleWait ||= new Promise(resolve=>{
    const done=()=>{if(battleFinish!==done)return;battleFinish=null;if(battleTimer!=null)cancel(battleTimer);battleTimer=null;resolve();};
    battleFinish=done;battleTimer=schedule(done,timeout);Promise.resolve(cut.prepareBattle?.()).then(done,done);
  });
  const exterior=shot=>exteriorShots.has(shot);
  function staging() {
    if(wait)return wait;
    wait=new Promise(resolve=>{
      const done=()=>{
        if(finish!==done)return;
        finish=null;if(timer!=null)cancel(timer);timer=null;resolve();
      };
      finish=done;timer=schedule(done,timeout);
      Promise.allSettled([cut.ready,cut.escortReady]).then(done);
    });
    return wait;
  }
  function cue(page) {
    const token=++version, outside=exterior(page.shot);
    // The host selects a basic zone bed when it paints the page. Resolve the
    // staged room after that synchronous hook, and discard late/cancelled pages.
    queueMicrotask(() => {
      if (closed || token !== version) return;
      try { audio.environment?.(openingSoundscape(page.shot)); } catch { /* optional audio */ }
    });
    const apply=()=>{
      if(closed||token!==version)return false;
      cut.cue(page);update();
      const scorePlace = page.era === 'present' ? null : page.shot === 'reveal' ? 'anchorage' : page.shot === 'arrival' ? 'hollow' : null;
      try {
        if (scorePlace) audio.music('calm', { place: scorePlace });
        else if (scored) audio.music('off');
        scored = !!scorePlace;
      } catch { /* optional score */ }
      if(outside)firstExterior=true;
      return true;
    };
    // A player who advances rapidly from Approach to Arrival can still get a
    // staged first exterior frame; a cancelled cue never paints stale scenery.
    if(page.shot.startsWith('battle-')&&cut.prepareBattle)return prepBattle().then(apply);
    return outside&&!firstExterior?staging().then(apply):Promise.resolve(apply());
  }
  return {
    cue,
    close() {
      closed = true; version++; finish?.(); battleFinish?.();
      if (scored) {
        try { audio.music('off'); } catch { /* optional score */ }
        scored = false;
      }
    },
  };
}
