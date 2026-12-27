// Declarative mission presentation over the current registered zone. No
// gameplay actors, assets, reward hooks, writes to player state, or mandatory
// timers; the mission caller owns every decision and checkpoint.
import { THREE, V3 } from './core.js';
import { CINEMATIC_LIMITS, validCinematicId, cinematicSeen, markCinematicSeen } from './cinematic-state.js';

const str = (x, n) => typeof x === 'string' ? x.trim().slice(0, n) : '';
const pt = p => Array.isArray(p) && p.length === 3 && p.every(x => Number.isFinite(x) && Math.abs(x) <= 1e6) ? Object.freeze([...p]) : null;
const number = (n, lo, hi, d) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
function rail(cam) {
  if (!cam || typeof cam !== 'object') return null;
  const from = pt(cam.from), to = pt(cam.to ?? cam.from), look = pt(cam.look), lookTo = pt(cam.lookTo ?? cam.look);
  if (!from || !to || !look || !lookTo) return null;
  return Object.freeze({ from, to, look, lookTo, seconds: number(cam.seconds, .5, 12, 3), fov: number(cam.fov, 28, 70, 46) });
}
export function cinematicDefinition(o) {
  if (!o || !validCinematicId(o.id) || typeof o.zone !== 'string' || !/^[a-z][a-z0-9-]{0,63}$/.test(o.zone) ||
      !Array.isArray(o.beats) || !o.beats.length || o.beats.length > CINEMATIC_LIMITS.beats) return null;
  const beats = o.beats.map((b, i) => {
    const line = str(b?.line, 600);
    return line ? Object.freeze({ who: str(b.who,80), line, action: str(b.action,48) || (i === o.beats.length-1 ? 'Return to gameplay' : 'Continue'), camera: rail(b.camera) }) : null;
  });
  if (beats.some(b => !b)) return null;
  return Object.freeze({ id: o.id, zone: o.zone, title: str(o.title,100) || 'Story moment', intro: str(o.intro,100), recordSeen: o.recordSeen !== false, beats: Object.freeze(beats) });
}

// Only an optional authored rail in the already loaded local scene is allowed.
// Proof is supplied by the actual engine collision provider. No streaming,
// camera-relative gameplay or player movement is initiated by this module.
export function allowedCinematicRail(spec, anchor, radius, isClear) {
  if (!spec || !anchor || !Number.isFinite(radius) || !(radius > 0)) return false;
  const from = V3(...spec.from), to = V3(...spec.to), look = V3(...spec.look), lookTo = V3(...spec.lookTo);
  if ([from,to,look,lookTo].some(p => p.distanceTo(anchor) > radius)) return false;
  for (let i=0;i<=8;i++) {
    const p = from.clone().lerp(to,i/8), q = look.clone().lerp(lookTo,i/8);
    if (p.distanceToSquared(q) < .01 || !isClear(p,q)) return false;
  }
  return true;
}

export function createCampaignCinematics(engine) {
  const registry = new Map();
  let active = null;
  const pos = V3(), look = V3(), from = V3(), to = V3(), a = V3(), b = V3();
  function register(definition) {
    const cue = cinematicDefinition(definition);
    if (!cue || registry.has(cue.id) || registry.size >= CINEMATIC_LIMITS.registry) return false;
    registry.set(cue.id, cue); return true;
  }
  function finish(reason = 'cancelled') {
    const s = active;
    if (!s) return false;
    if ((reason==='completed'||reason==='skipped') && !engine.valid(s.state)) reason='cancelled';
    active = null;
    s.close?.(); // UI removal can invoke onDismiss; active is already cleared.
    engine.restore(s.state,reason);
    if ((reason === 'completed' || reason === 'skipped') && s.cue.recordSeen && markCinematicSeen(engine.flags(),s.cue.id)) engine.save();
    s.onComplete?.({ id:s.cue.id, reason });
    return true;
  }
  function showBeat(s, beat) {
    if (active !== s) return;
    s.beat = beat; s.elapsed = 0;
    try { s.rail = engine.acceptRail(beat.camera,s.state) ? beat.camera : null; }
    catch { s.rail = null; } // unavailable geometry must not strand a modal
  }
  function play(id, opts={}) {
    const cue = registry.get(id);
    if (!cue || active || engine.zone() !== cue.zone || !engine.canPlay()) return false;
    const state = engine.suspend();
    const s = active = { cue,state, camera:engine.camera().clone(false), rail:null, elapsed:0, close:null, onComplete:typeof opts?.onComplete==='function'?opts.onComplete:null };
    try {
      s.close = engine.show({ title:cue.title,intro:cue.intro,script:cue.beats,skipLabel:'Skip cinematic',escSkip:true,
        onCue:beat=>showBeat(s,beat),onEnd:reason=>{if(active===s)finish(reason==='skipped'?'skipped':'completed');},onDismiss:()=>{if(active===s)finish('dismissed');} });
      if (active !== s) s.close?.();
      return true;
    } catch (e) { finish('cancelled'); throw e; }
  }
  function update(dt, aspect, reduceMotion=false) {
    const s = active;
    if (!s) return null;
    if (!engine.valid(s.state)) { finish('cancelled'); return null; }
    s.elapsed += Math.min(.1, Math.max(0, Number.isFinite(dt)?dt:0));
    if (!s.rail || reduceMotion || !(aspect>0)) return null; // use original live camera with motion frozen
    const r=s.rail, x=Math.min(1,s.elapsed/r.seconds), t=x*x*(3-2*x);
    from.fromArray(r.from); to.fromArray(r.to); pos.copy(from).lerp(to,t);
    a.fromArray(r.look); b.fromArray(r.lookTo); look.copy(a).lerp(b,t);
    const c=s.camera; c.position.copy(pos); c.lookAt(look);
    // Portrait composes a wider vertical field, rather than moving through
    // collision. Bounds and unchanged render budgets are enforced by caller.
    const fov=Math.min(70,r.fov + (aspect<.75 ? 12:0));
    if(c.aspect!==aspect||c.fov!==fov){c.aspect=aspect;c.fov=fov;c.updateProjectionMatrix();}
    c.updateMatrixWorld(); return c;
  }
  return {
    register, play, update, cancel:()=>finish(), seen:id=>cinematicSeen(engine.flags(),id),
    get active(){return !!active;}, get activeId(){return active?.cue.id??null;},
  };
}
