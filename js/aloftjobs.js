// Upper-atmosphere work: the sky folk, their services, five side jobs and the events that find pilots flying high.
// Built from the step helpers missions.js passes in, like encounters.js; it reaches the engine only through G.api.
import { G, V3, rng, pick, rand, clamp } from './core.js';
import { audio } from './audio.js';

const NAME = { tether: 'the Tether Spire', drift: 'the Driftmarket', skein: 'the Skein Rig', earshot: 'Earshot Post' };
// name, title, home, story-stage chat: newcomer, joined, deep in, after the win (as NPC in missions.js)
const NPC = {
  vane: ['Vane', 'Pad marshal, Tether Spire', 'tether', 'Pad one, nose into the wind, and please do not touch the spire. Everyone touches the spire.', 'Amber transponders get the good pads. I did not say that on an open band.', 'Interceptors have been circling the spire all week. Bad for business, worse for my nerves.', 'Traffic to orbit doubled since the lid came off. I have never been so tired or so happy.'],
  orlo: ['Orlo', 'Fixer, Driftmarket', 'drift', 'Everything here came from somewhere. Do not ask where; I charge extra for geography.', 'The Kindling buy rope, rations and silence. Silence sells best.', 'Earshot is meant to be empty. Empty places do not usually need guarding.', 'Prices are falling. I have taken to my bed.'],
  kettle: ['Kettle', 'Foreman, Skein Rig', 'skein', 'If the hoses sing, step back. If they scream, jump.', 'The deck gives up ice and charge to anyone patient. The Dominion is not patient.', 'Storm season came early. It always comes early. I say so every year.', 'Clear skies for a month. I miss the lightning. Do not tell anyone.'],
};
// side work: [calm or fury, standing...] (as JOB_DEEDS)
const DEEDS = { skyrace: [0, ['traders', 1]], skimmer: [0, ['traders', 2]], earshot: [0, ['kindling', 3], ['dominion', -2]], adrift: [5, ['traders', 3]], hunters: [-1, ['syndicate', 4], ['dominion', -3]] };

export function createAloft(H) {
  const { step, kill, worth, flying, gone, clock, posOf, off, toast } = H;
  const spotOf = (id, k) => { const s = G.api.place(id)?.spots?.[k]; return s ? V3(s.x, s.y, s.z) : posOf(id); };
  const landAt = (id, text, o) => step(text, { marker: () => ({ zone: 'city', pos: posOf(id), label: NAME[id][0].toUpperCase() + NAME[id].slice(1) }), tick: () => G.api.dockedAt() === id, ...o });
  // Use each point once, from the cockpit or on foot; flying pickups also get a drifting canister to look at
  const gather = (text, pts, label, cockpit) => {
    const s = step(text, {
      start: (s, b) => {
        s.d.h = pts.map(p => {
          const h = b.interact({ zone: 'city', pos: p, label, r: cockpit ? 40 : 3, f: () => {
            if (cockpit ? !flying() : !G.api.onFoot()) return toast(cockpit ? 'Scoop it up from the cockpit.' : 'Set down first.');
            h.remove(); h.took = 1; s.hits++; audio.sfx('pickup'); if (s.hits >= pts.length) s.done = true;
          } });
          const pod = cockpit && G.api.pod?.(p); if (pod) { const rm = h.remove; h.remove = () => { rm(); pod.remove(); }; }
          return h;
        });
      },
      sub: s => `${s.hits} of ${pts.length}`,
    });
    s.marker = () => { const i = s.d?.h ? s.d.h.findIndex(h => !h.took) : 0; return i >= 0 ? { zone: 'city', pos: pts[i], label } : null; };
    return s;
  };
  const near = (id, r, dist, lift) => { const a = r() * 6.283; return off(posOf(id), Math.cos(a) * dist, lift, Math.sin(a) * dist); };

  // The Spire circuit: round the spire, out to the Driftmarket and back
  const course = () => {
    const t = posOf('tether'), d = posOf('drift'), q = rng(5151), pts = [];
    for (let i = 0; i < 4; i++) { const a = -1.2 + i * 1.35; pts.push(off(t, Math.cos(a) * 115, 30 + i * 28, Math.sin(a) * 115)); }
    for (let i = 1; i <= 3; i++) { const u = i / 4, p = V3().lerpVectors(t, d, u); pts.push(off(p, (q() - .5) * 260, 160 + Math.sin(u * 3.14) * 180 , (q() - .5) * 260)); }
    for (let i = 0; i < 3; i++) { const a = .6 + i * 1.9; pts.push(off(d, Math.cos(a) * 150, 45 + i * 10, Math.sin(a) * 150)); }
    for (const u of [.3, .55, .8]) pts.push(off(V3().lerpVectors(d, t, u), (q() - .5) * 200, 110 + u * 40, (q() - .5) * 200));
    pts.push(off(t, 140, 40, -60));
    return pts;
  };
  const span = pts => pts.reduce((n, p, i) => n + (i ? p.distanceTo(pts[i - 1]) : 0), 0);

  const JOBS = {
    skyrace() {
      const key = 'race_spire', pts = course(), limit = Math.ceil(span(pts) / 62), j = { title: 'Spire circuit', reward: worth(220, 2400), desc: `Vane's circuit round the Tether Spire and the Driftmarket. ${limit} s to finish; bonus for a new record.` };
      let time = 0;
      j.steps = () => [step('Fly to the start gate by the Tether Spire', { marker: () => ({ zone: 'city', pos: pts[0], label: 'Start' }), tick: () => flying() && G.api.playerPos().distanceTo(pts[0]) < 120 }),
        step('Race the Spire circuit', { hot: true, marker: () => ({ zone: 'city', pos: pts[0], label: 'Circuit' }),
          start: (s, b) => { s.d.r = b.rings(pts); G.api.radio('Vane', 'Clear sky, clear lane. Go.'); },
          tick: s => { time = s.t; if (s.t > limit) s.failed = 'Out of time. Vane logs it as a scenic flight.'; return s.d.r.done; },
          sub: s => `Gate ${Math.min((s.d.r?.next || 0) + 1, pts.length)} of ${pts.length}. ${clock(limit - s.t)}. Best ${G.flags[key] ? G.flags[key].toFixed(1) + ' s' : 'none'}` })];
      j.bonus = () => (G.flags[key] && time < G.flags[key] ? Math.round(j.reward * .5) : 0);
      j.win = () => { if (!G.flags[key] || time < G.flags[key]) { G.flags[key] = time; toast(`Record: ${time.toFixed(1)} s`); } };
      return j;
    },
    skimmer(r) {
      const n = 4, c = posOf('skein'), pts = Array.from({ length: n }, () => { const a = r() * 6.283, d = 170 + r() * 430; return off(c, Math.cos(a) * d, -330 + r() * 190, Math.sin(a) * d); });
      return { title: 'Skimmer canisters', reward: worth(260, 1600), desc: `A gust snapped the skimmer lines. ${n} charge canisters are drifting in the cloud deck under the Skein Rig. Scoop them up and bring them in.`,
        steps: () => [gather('Scoop the canisters out of the cloud deck', pts, 'Scoop canister', true), landAt('skein', 'Unload the canisters on foot at the Skein Rig')] };
    },
    earshot() {
      const guards = () => [1, 2, 3, 4, 5].map(i => spotOf('earshot', 'guard' + i));
      return { title: 'Earshot logs', reward: worth(380, 2600), desc: 'Pull three log cores out of the dead listening post at Earshot. Someone will notice.',
        steps: () => [landAt('earshot', 'Set down at Earshot Post'), gather('Pull the log cores from the consoles', [1, 2, 3].map(i => spotOf('earshot', 'log' + i)), 'Pull log core', false),
          kill('A Dominion salvage team has dropped in', { hot: true, zone: 'city', range: 120, at: () => posOf('earshot'), label: 'Salvage team', spawn: b => { G.api.radio('Dominion', 'Station forty-one, unauthorised access. Detain and recover.'); return b.troops(['trooper', 'marksman', 'trooper', 'wisp', 'bulwark'], 'dominion', guards()); } })],
        win: () => G.api.addHeat(1) };
    },
    adrift(r, at) {
      const c = at || near(pick(['drift', 'skein', 'tether'], r), r, 700, -60);
      const s = step('Save the drifting barge', {
        tick: (s, b, dt) => {
          const p = G.api.playerPos();
          if (!s.d.ward) { if (G.zone === 'city' && p.distanceTo(c) < 1500) { s.d.ward = b.ships('barge', 'kindling', 1, c, { spread: 0, name: 'Drifting barge' }); s.d.foes = b.ships('scrapper', 'pirate', 3, off(c, 260, 60, 160), { spread: 90, target: s.d.ward[0] }); G.api.radio('Barge Hesper', 'Engines dead, raiders on us. Anyone up here?'); } return false; }
          const w = s.d.ward[0]; if (!w.alive) { s.failed = 'The barge broke up and fell through the clouds.'; return false; }
          if (!gone(s.d.foes)) return false;
          if (!s.d.said) { s.d.said = 1; G.api.radio('Barge Hesper', 'They are running. Come in close and we will pass you a tow line.'); }
          s.d.tow = flying() && p.distanceTo(w.pos) < 110 ? (s.d.tow || 0) + dt : 0; return s.d.tow > 2;
        },
        sub: s => (!s.d.ward ? '' : !gone(s.d.foes) ? `${s.d.foes.filter(e => e.alive).length} raiders left` : `Hold close to take the line ${Math.min(100, Math.round((s.d.tow || 0) * 50))}%`),
      });
      s.marker = () => ({ zone: 'city', pos: s.d?.ward?.[0]?.alive ? s.d.ward[0].pos : c, label: 'Drifting barge' });
      return { title: 'Barge adrift', reward: worth(320, 1800), desc: 'An engineless barge is drifting under the platforms with raiders picking at it.', steps: () => [s] };
    },
    hunters(r, at) {
      const c = at || near(pick(['tether', 'drift'], r), r, 650, 140);
      return { title: 'Smugglers hunted', reward: worth(360, 2000), desc: 'Dominion interceptors are hunting two smuggler skiffs near the platforms. Keep the skiffs flying.',
        steps: () => [kill('Drive the interceptors off the smugglers', { zone: 'city', range: 1500, at: () => c, label: 'Smugglers', spawn: (b, st) => {
          st.d.ward = b.ships('scrapper', 'kindling', 2, c, { spread: 60, name: 'Smuggler skiff' });
          G.api.radio('Skiff Lark', 'Violet lights on our tail. Someone up here owes us a favour, surely.');
          return b.ships('lancet', 'dominion', 3, off(c, -320, 70, 220), { spread: 90, target: st.d.ward[0] });
        }, fail: st => (gone(st.d.ward) ? 'Both skiffs went down. So did whatever they were carrying.' : null) })] };
    },
  };
  // Services of the sky folk; fee and work are missions.js's own option builders
  function services(id, fee, work) {
    switch (id) {
      case 'vane': return [fee('Fuel and patch the ship', 70, 'Full hull, shield and missiles', () => G.api.repair()), work('Put me on the Spire circuit', 'skyrace', 'Gates are up.'), work('Anyone need an escort?', 'hunters', 'Funny you should ask.')];
      case 'orlo': return [fee('A cup of bitterleaf', 15, 'Restores some health', () => G.api.heal(35)), work('Anything worth fetching from Earshot?', 'earshot', 'Since you ask so nicely.')];
      case 'kettle': return [work('Need hands on the skimmers?', 'skimmer', 'Always.'), work('Heard of anyone in trouble out there?', 'adrift', 'The band has been busy.')];
      default: return null;
    }
  }
  // A world event for a pilot flying high over the city, or null
  function event(p, a) {
    if (G.zone !== 'city' || !flying() || p.y < 1500) return null;
    const pos = off(p, Math.cos(a) * 1000, rand(-80, 120), Math.sin(a) * 1000); pos.y = clamp(pos.y, 1800, 4900);
    if (Math.random() < .5) { G.api.radio('Barge Hesper', 'Mayday, mayday. Engineless and drifting, raiders closing.'); return { zone: 'city', pos, r: 700, ttl: 100, label: 'Barge adrift', make: c => H.makeJob('adrift', c) }; }
    G.api.radio('Skiff Lark', 'Anyone near the platforms? We have interceptors on us.'); return { zone: 'city', pos, r: 700, ttl: 100, label: 'Smugglers hunted', make: c => H.makeJob('hunters', c) };
  }
  return { npc: NPC, names: NAME, deeds: DEEDS, jobs: JOBS, services, event, ids: Object.keys(NAME) };
}
