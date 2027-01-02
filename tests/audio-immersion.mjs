import assert from 'node:assert/strict';
import { audio } from '../js/audio.js';
import { AUDIO_CHANNELS, audioPosition, spatialSound } from '../js/audio-mix.js';
import { ambienceProfile, environmentProfile } from '../js/audio-profiles.js';

const contexts = [], intervals = new Set(), timeouts = new Map(), documentEvents = new Map(), storage = new Map();
const document = {
  hidden: false,
  addEventListener: (name,fn) => documentEvents.set(name,fn),
  removeEventListener: name => documentEvents.delete(name),
};
const param = (value = 0) => ({
  value,
  setValueAtTime(v) { this.value = v; },
  linearRampToValueAtTime(v) { this.value = v; },
  exponentialRampToValueAtTime(v) { this.value = v; },
  setTargetAtTime(v) { this.value = v; },
  cancelScheduledValues() {},
  cancelAndHoldAtTime() {},
});
class FakeNode {
  constructor(context,type) {
    Object.assign(this,{ context,type,edges:[],gain:param(1),pan:param(),frequency:param(),Q:param(),detune:param(),
      threshold:param(),knee:param(),ratio:param(),attack:param(),release:param() });
    context.nodes.push(this);
  }
  connect(node) { this.edges.push(node); return node; }
  disconnect() { this.edges.length = 0; this.disconnected = true; }
  start(at = this.context.currentTime) { this.started = at; }
  stop(at = this.context.currentTime) { this.ends = at; }
}
class FakeAudioContext {
  sampleRate = 128;
  currentTime = 0;
  state = 'suspended';
  nodes = [];
  destination = this.node('destination');
  allowResume = false;
  constructor() { contexts.push(this); }
  node(kind) { return new FakeNode(this,kind); }
  createBuffer() { return { getChannelData: () => new Float32Array(this.sampleRate) }; }
  createGain() { return this.node('gain'); }
  createDynamicsCompressor() { return this.node('compressor'); }
  createConvolver() { return this.node('convolver'); }
  createBiquadFilter() { return this.node('filter'); }
  createStereoPanner() { return this.node('panner'); }
  createOscillator() { return this.node('oscillator'); }
  createBufferSource() { return this.node('sample'); }
  decodeAudioData() { return Promise.resolve({length:128,duration:1,numberOfChannels:1}); }
  async resume() {
    if (!this.allowResume) throw Error('activation required');
    this.state = 'running';
  }
  async suspend() { this.state = 'suspended'; }
  async close() { this.state = 'closed'; }
  advance(time) {
    this.currentTime += time;
    for (const node of [...this.nodes]) {
      if (node.onended && node.ends <= this.currentTime) {
        const ended = node.onended; node.onended = null; ended();
      }
    }
    for (const pulse of intervals) pulse();
  }
  loops() { return this.nodes.filter(n => n.started !== undefined && n.ends === undefined).length; }
}
const oldGlobals = new Map();
const install = (name,value) => {
  oldGlobals.set(name,Object.getOwnPropertyDescriptor(globalThis,name));
  Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});
};
const later = () => new Promise(resolve => setImmediate(resolve));
let requests = 0;
install('document',document);
install('AudioContext',undefined);
install('location',new URL('https://game.local/'));
install('localStorage',{ getItem: key => storage.get(key), setItem: (key,value) => storage.set(key,value) });
install('setInterval',fn => { intervals.add(fn); return fn; });
install('clearInterval',fn => intervals.delete(fn));
install('setTimeout',(fn,ms) => { timeouts.set(fn,ms); return fn; });
install('clearTimeout',fn => timeouts.delete(fn));
install('fetch',async (url,{signal}) => {
  requests++;
  if (url.includes('stalled')) return new Promise((_, reject) => {
    signal.addEventListener('abort',() => reject(Error('aborted')),{once:true});
  });
  return url.includes('missing') ? new Response(null,{ status:404 }) : new Response(Uint8Array.of(1,2,3));
});

try {
  assert.deepEqual(AUDIO_CHANNELS,['music','ambience','dialogue','interface','effects']);
  const worlds = ['city','kharuun','elyndra','chandra','habes'];
  assert.equal(new Set(worlds.map(zone => environmentProfile({zone,mode:'foot'}))).size,5);
  assert(worlds.every(zone => ambienceProfile(zone) !== 'off'));
  for (const orbit of ['space','kharuun-orbit','elyndra-orbit','chandra-orbit','habes-orbit']) {
    assert.equal(ambienceProfile(orbit),'space');
  }
  assert.equal(environmentProfile({zone:'city',place:'foundry'}),'foundry');
  assert.equal(environmentProfile({zone:'city',underground:true}),'underworld');
  assert.equal(environmentProfile({zone:'chandra',place:'chandra-votive'}),'academy');
  assert.equal(environmentProfile({zone:'habes',place:'glassmere'}),'palace');
  assert.equal(environmentProfile({zone:'space',place:'patience',mode:'foot'}),'capital');
  assert.equal(environmentProfile({zone:'space',place:'zenith',mode:'foot'}),'station');
  assert.equal(environmentProfile({zone:'space',vessel:'freighter',mode:'fly'}),'freighter');
  assert.equal(environmentProfile({zone:'space',room:'engineering',vessel:'capital'}),'engineering');
  assert.equal(environmentProfile({zone:'kharuun',phase:'descent'}),'descent');
  assert.equal(ambienceProfile('constructor'),'off');
  assert.equal(audioPosition({x:1,y:2,z:Infinity}),null);
  assert.deepEqual(spatialSound([100,0,0],[0,0,0],[1,0,0],80),{gain:0,pan:1});
  assert.equal(spatialSound([12,0,0],[0,0,0],[1,0,0],80).pan,1);
  assert(spatialSound([12,0,0],[0,0,0],[1,0,0],80).gain > spatialSound([40,0,0],[0,0,0],[1,0,0],80).gain);

  audio.init();
  assert.equal(audio.cue('radio'),null,'audio-disabled browser has a silent no-op path');
  audio.environment({zone:'elyndra'});
  audio.setChannel('interface',{ volume:.3,muted:true });
  assert.equal(audio.setChannel('constructor',{volume:0}),false);
  assert.equal(audio.channels().interface.volume,.3);
  assert.equal(audio.channels().effects.muted,false);
  const channels = audio.channels();
  channels.interface.volume = 1;
  assert.equal(audio.channels().interface.volume,.3,'settings snapshots do not share state');
  assert([...storage.values()].some(value => JSON.parse(value).interface.muted),'preferences persist apart from saves');

  globalThis.AudioContext = FakeAudioContext;
  audio.init();
  const c = contexts[0];
  await later();
  assert.equal(intervals.size,1);
  assert.equal(audio.cue('radio'),null,'autoplay denial does not enqueue stale cues');
  assert.equal(c.state,'suspended');
  c.allowResume = true;
  documentEvents.get('pointerdown')({isTrusted:false});
  assert.equal(c.state,'suspended','synthetic events do not trigger recovery');
  documentEvents.get('pointerdown')({isTrusted:true});
  await later();
  assert.equal(c.state,'running');
  assert.equal(audio.cue('ui'),null,'ordinary interface cue follows its own mute');
  assert.equal(typeof audio.cue('radio'),'function','effects remain independent of interface audio');
  audio.setChannel('effects',{muted:true});
  assert.equal(audio.cue('radio'),null);
  audio.setChannel('effects',{muted:false});
  assert.equal(typeof audio.cue('radio'),'function','unmute restores new effects');

  audio.setListener([0,0,0],[3,0,0]);
  assert.equal(audio.cue('dock',{position:[100,0,0],range:30}),null,'out-of-range sound allocates no voice');
  const cue = audio.cue('dock',{position:[12,0,0],range:30});
  assert.equal(c.nodes.findLast(node => node.type === 'panner').pan.value,1);
  cue();
  c.advance(2);
  const voices = Array.from({length:25},() => audio.cue('dock'));
  assert(voices.slice(0,24).every(fn => typeof fn === 'function'));
  assert.equal(voices[24],null,'short effects have a hard voice limit');
  voices[0]();
  assert.equal(typeof audio.cue('dock'),'function','cancellation releases capacity immediately');
  c.advance(2);
  assert.equal(typeof audio.cue('dock'),'function','natural endings release capacity');

  // The independent ambience scheduler can legitimately create a panner at
  // 5–10 fake seconds. Isolate that channel for the original strict emitter
  // count, then verify its own early/late schedule separately below.
  const ambienceWasMuted = audio.channels().ambience.muted;
  audio.setChannel('ambience',{muted:true});
  let emitterReads = 0;
  const remove = audio.registerEmitter({cue:'servoShift',position:() => { emitterReads++; return [1,0,0]; },interval:.5});
  const emitters = Array.from({length:12},() => audio.registerEmitter({cue:'dock',position:[9,0,0]}));
  assert(emitters.slice(0,11).every(fn => typeof fn === 'function'));
  assert.equal(emitters[11],null,'world emitter registration is bounded');
  const panners = () => c.nodes.filter(node => node.type === 'panner').length;
  let before = panners();
  c.advance(.6);
  assert.equal(panners(),before+1,'nearby emitter plays through the spatial mixer');
  assert.equal(emitterReads,1,'the registered emitter supplies its position exactly once');
  remove();
  before = panners();
  c.advance(.6);
  assert.equal(panners(),before,'leaving a location stops its emitter');
  assert.equal(emitterReads,1,'removed emitter is never polled again');
  for (const stop of emitters) stop?.();
  audio.setChannel('ambience',{muted:ambienceWasMuted});
  // Preserve coverage of the ambient scheduler instead of letting its
  // independent random accent race the emitter assertion. Select both timing
  // endpoints with the existing fake clock, without touching production audio.
  for (const [profile,random,early,late] of [['city',0,4.9,.2],['elyndra',.999,5.2,4.9]]) {
    const originalRandom = Math.random;
    try { Math.random = () => random; audio.ambience(profile); }
    finally { Math.random = originalRandom; }
    const prior = panners();
    c.advance(early);
    assert.equal(panners(),prior,`${profile} accent waits for its scheduled interval`);
    c.advance(late);
    assert.equal(panners(),prior+1,`${profile} accent still plays independently after emitter removal`);
    assert.equal(emitterReads,1,'independent accent never revives the removed emitter');
  }

  audio.engine(true,.7,'bike');
  let loops = c.loops();
  assert(loops >= 3);
  audio.engine(false);
  c.advance(1);
  assert.equal(c.loops(),loops-3,'generic engine stop releases the bike rig too');
  audio.ambience('off');
  c.advance(2);
  assert.equal(c.loops(),0,'ambience off frees sources after fade');
  audio.environment({zone:'habes',place:'glassmere'});
  loops = c.loops();
  for (let i=0;i<10;i++) audio.environment({zone:'habes',place:'glassmere'});
  assert.equal(c.loops(),loops,'re-entering the same acoustic profile does not allocate');
  for (let i=0;i<20;i++) audio.ambience(worlds[i % worlds.length]);
  assert(c.loops() <= 15,'rapid alternating zones keep a bounded bed graph');
  c.advance(2);
  assert.equal(c.loops(),6,'outgoing layers release after the transition');
  audio.pause(true);
  audio.pause(false);

  assert.equal(audio.dialogue('https://elsewhere.invalid/assets/test.ogg'),null,'dialogue cannot load from an external source');
  assert.equal(audio.dialogue('/js/test.ogg'),null,'dialogue assets stay in the approved directory');
  assert.equal(typeof audio.dialogue('/assets/missing.ogg'),'function');
  await later();
  assert.equal(requests,1);
  const beforeMissing = c.nodes.filter(n => n.type === 'sample').length;
  audio.dialogue('/assets/missing.ogg');
  await later();
  assert.equal(requests,1,'missing file is temporarily cached without repeated requests');
  assert.equal(c.nodes.filter(n => n.type === 'sample').length,beforeMissing,'missing clip leaves no playback nodes');
  const stop = audio.dialogue('/assets/test.ogg',{position:[2,0,0]});
  const stopConcurrent = audio.dialogue('/assets/test.ogg');
  assert.equal(audio.dialogue('/assets/test.ogg'),null,'dialogue has its own simultaneous playback cap');
  await later();
  assert.equal(requests,2,'simultaneous requests cache one fetch and decoded asset');
  stop();
  stopConcurrent();
  audio.dialogue('/assets/test.ogg')();
  await later();
  assert.equal(requests,2,'replay uses the same decoded buffer');
  audio.dialogue('/assets/stalled.ogg');
  audio.dialogue('/assets/stalled2.ogg');
  assert.equal(audio.dialogue('/assets/next.ogg'),null);
  assert.equal(timeouts.size,2);
  for (const [complete,ms] of timeouts) {
    assert.equal(ms,8000);
    complete();
  }
  await later();
  assert.equal(timeouts.size,0);
  assert.equal(typeof audio.dialogue('/assets/next.ogg'),'function','a failed response cannot monopolize all dialogue playback slots');
  await later();

  document.hidden = true;
  documentEvents.get('visibilitychange')();
  assert.equal(c.state,'suspended');
  assert.equal(audio.cue('radio'),null);
  document.hidden = false;
  c.state = 'interrupted';
  documentEvents.get('visibilitychange')();
  await later();
  assert.equal(c.state,'running','mobile-style interrupted contexts resume after visibility returns');
  audio.dispose();
  assert.equal(c.state,'closed');
  assert.equal(intervals.size,0);
  assert.equal(documentEvents.size,0);
  assert.equal(c.loops(),0);
  audio.init();
  assert.equal(contexts.length,2);
  assert.equal(audio.channels().interface.muted,true,'new context retains player audio preferences');
} finally {
  audio.dispose();
  for (const [name,old] of oldGlobals) {
    if (old) Object.defineProperty(globalThis,name,old);
    else delete globalThis[name];
  }
}
console.log('Audio channel persistence, context recovery, profile fades, emitter and voice bounds, and asset fallback passed.');
