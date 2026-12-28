// Declarative mission presentation over the current registered zone. No
// gameplay actors, assets, reward hooks, writes to player state, or mandatory
// timers; the mission caller owns every decision and checkpoint.
import { V3 } from './core.js';
import { audio } from './audio.js';
import { createCinematicTimeline } from './cinematic-timeline.js';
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
function soundEvents(events) {
  if (!Array.isArray(events)) return Object.freeze([]);
  return Object.freeze(events.slice(0, 8).flatMap(event => {
    const at = event?.at, cue = str(event?.cue, 40), voice = str(event?.voice, 180);
    if (!Number.isFinite(at) || at < 0 || at > 12) return [];
    if (/^[a-z][a-z0-9]*$/i.test(cue)) return [Object.freeze({ at, cue })];
    if (/^assets\/audio\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(ogg|mp3|wav)$/i.test(voice)) return [Object.freeze({ at, voice })];
    return [];
  }).sort((a, b) => a.at - b.at));
}

function shotList(beat) {
  if (!Array.isArray(beat.shots)) {
    const camera = rail(beat.camera);
    return Object.freeze(camera ? [Object.freeze({ at: 0, camera })] : []);
  }
  const shots = [];
  for (const item of beat.shots.slice(0, 4)) {
    const camera = rail(item?.camera), at = item?.at;
    if (!camera || !Number.isFinite(at) || at < 0 || at > 12 || (shots.length && at <= shots.at(-1).at)) continue;
    shots.push(Object.freeze({ at, camera }));
  }
  return Object.freeze(shots);
}

export function cinematicDefinition(o) {
  if (!o || !validCinematicId(o.id) || typeof o.zone !== 'string' || !/^[a-z][a-z0-9-]{0,63}$/.test(o.zone) ||
      !Array.isArray(o.beats) || !o.beats.length || o.beats.length > CINEMATIC_LIMITS.beats) return null;
  const beats = o.beats.map((b, i) => {
    const line = str(b?.line, 600);
    if (!line) return null;
    const shots = shotList(b);
    return Object.freeze({
      who: str(b.who, 80), line,
      action: str(b.action, 48) || (i === o.beats.length - 1 ? 'Return to gameplay' : 'Continue'),
      camera: shots[0]?.at === 0 ? shots[0].camera : null,
      shots, events: soundEvents(b.events),
    });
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

export function createCampaignCinematics(engine, soundtrack = audio) {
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
    s.timeline?.close();
    // UI removal can invoke onDismiss. Always restore the suspended game.
    try { s.close?.(); } finally { engine.restore(s.state, reason); }
    if ((reason === 'completed' || reason === 'skipped') && s.cue.recordSeen && markCinematicSeen(engine.flags(),s.cue.id)) engine.save();
    s.onComplete?.({ id:s.cue.id, reason });
    return true;
  }
  function showBeat(s, beat) {
    if (active !== s) return;
    s.timeline?.close();
    s.shots = beat.shots.map(shot => {
      try { return { ...shot, camera: engine.acceptRail(shot.camera, s.state) ? shot.camera : null }; }
      catch { return { at: shot.at, camera: null }; }
    });
    s.timeline = createCinematicTimeline(beat.events, event => event.voice
      ? soundtrack.dialogue?.(event.voice)
      : soundtrack.cue?.(event.cue));
    s.timeline.pause(s.paused);
    s.timeline.advance(0);
  }
  function play(id, opts={}) {
    const cue = registry.get(id);
    if (!cue || active || engine.zone() !== cue.zone || !engine.canPlay()) return false;
    const state = engine.suspend();
    const s = active = { cue,state, camera:engine.camera().clone(false), shots:[], timeline:null, paused:false, close:null, onComplete:typeof opts?.onComplete==='function'?opts.onComplete:null };
    try {
      s.close = engine.show({ title:cue.title,intro:cue.intro,script:cue.beats,skipLabel:'Skip cinematic',escSkip:true,
        onCue:beat=>showBeat(s,beat),onPause:paused=>{s.paused=paused;s.timeline?.pause(paused);},onEnd:reason=>{if(active===s)finish(reason==='skipped'?'skipped':'completed');},onDismiss:()=>{if(active===s)finish('dismissed');} });
      if (active !== s) s.close?.();
      return true;
    } catch (e) { finish('cancelled'); throw e; }
  }
  function update(dt, aspect, reduceMotion=false) {
    const s = active;
    if (!s) return null;
    if (!engine.valid(s.state)) { finish('cancelled'); return null; }
    const elapsed = s.timeline?.advance(dt) ?? 0;
    if (reduceMotion || !(aspect > 0)) return null;
    const shot = s.shots.findLast(candidate => candidate.at <= elapsed + 1e-8);
    if (!shot?.camera) return null;
    const r = shot.camera, x = Math.min(1, Math.max(0, elapsed - shot.at) / r.seconds), t = x*x*(3-2*x);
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
