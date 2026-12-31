// Chandra after the hearing, and the people in it: conversations, the
// replacement pumps, two personal accounts, old pump marks and the public
// record. It uses the game's own dialogue, interaction, reward, journal,
// relationship, price and save systems and adds none.
import { G, V3, Kit } from './core.js';
import { addProvider } from './world.js';
import { ui } from './ui.js';
import { grant } from './commerce.js';
import { addXp, addStanding, takeItem, itemCount } from './rpg.js';
import { note, unlock, bump } from './journal.js';
import { nudge } from './relations.js';
import { lasting } from './economy.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { ZONE, SITES, height, state } from './chandra-data.js';
import { PEOPLE, REACTIONS, greeting, topics, adviser } from './chandra-story-people.js';
import {
  cleanDelivery, deliveryAct, claimAnswers, remedyOptions, threadOf, threadAct, THREADS, trusts,
  marksOf, bits, recordDone, MILESTONES,
} from './chandra-story-state.js';

export const STORY_SITES = Object.freeze({
  landing: [208, 102], factor: [-99, -55], markCivic: [-78, 68], markLake: [352, -232], markOrchard: [-366, 228],
});
const point = k => { const [x, z] = STORY_SITES[k] || SITES[k]; return V3(x, height(x, z), z); };
const leave = () => ({ t: 'Leave' });
const MARKS = {
  markCivic: [1, 'Votive west walk', 'A drinking-fountain pump, older than the avenue. The maker’s plate has been lifted and riveted back a finger’s width off its old shadow. The number under it is not the number on it.'],
  markLake: [2, 'Lakecrest garden', 'The garden’s standby pump. Somebody has stamped a new year over an old one and not quite covered the tail of a seven.'],
  markOrchard: [4, 'Orchard field commons', 'An irrigation pump with two sets of rivet holes and one plate. Students have chalked beside it: “Why four extra holes?” Nobody has answered.'],
};
const LANDED = {
  restore: 'Half the crates are open on trestles. The vendor’s own fitters are stripping the old stock while a city inspector calls out each serial number.',
  commons: 'A rota is chalked on the pump-house door in three different hands. Somebody has drawn a kettle on Tuesdays.',
  recover: 'The crates have gone back down the barge. Buckets stand in a line by the standpipe, each with a name on it.',
  accept: 'Nine pumps are bolted in place and running. The gauge sits at two-thirds, where it has plainly been sitting all day.',
};
const REMEDY_DONE = {
  restore: 'The Assembly orders a rebuild under inspection. “Slow,” Mara says, writing it down. “Slow and in front of everybody.”',
  commons: 'The Assembly hands the pumps to a co-operative and bills the vendor for parts. “We have just given away some authority,” Mara says. “Check I wrote that correctly.”',
  recover: 'The Assembly claws the payment back. “The money is coming home,” Mara says. “Water is not. Put both in the same sentence.”',
  accept: 'The Assembly keeps the pumps at a reduced price. Mara reads it out, then reads it out again, without any expression at all.',
};
const DELIVERY_PRICES = { restore: .9, commons: .88, recover: 1.1, accept: 1.15 };
export function applyDeliveryTerms(flags) {
  const d = cleanDelivery(flags?.chandra?.delivery);
  if (d.outcome) lasting(flags, 'chandra-next-delivery', 'chandra-ceramics', 'saltroot', DELIVERY_PRICES[d.outcome]);
}

// What stands on the landing: nine crates, then either the pumps or a line of buckets.
const STACK = [[-3, -3.4], [-1.5, -3.4], [0, -3.4], [1.5, -3.4], [3, -3.4], [-2.25, -4.9], [-.75, -4.9], [.75, -4.9], [2.25, -4.9]];
function landingCargo() {
  const spots = STACK.map(([dx, dz]) => { const x = STORY_SITES.landing[0] + dx, z = STORY_SITES.landing[1] + dz; return [x, height(x, z), z]; });
  const build = draw => { const K = new Kit(); spots.forEach((q, i) => draw(K, q, i)); const g = K.build({ compact: true, cast: false }); g.visible = false; return g; };
  const flat = { flat: true };
  return {
    boxes: spots.map(([x, y, z]) => ({ x0: x - .55, x1: x + .55, y0: y - .2, y1: y + .9, z0: z - .55, z1: z + .55 })),
    crates: build((K, [x, y, z]) => { K.box(x, y + .45, z, 1.1, .9, 1.1, 0x9b7850, flat); for (const h of [.18, .72]) K.box(x, y + h, z, 1.14, .08, 1.14, 0x44617f, flat); }),
    pumps: build((K, [x, y, z]) => { K.box(x, y + .09, z, 1.1, .18, 1.1, 0x55565c, flat); K.cyl(x, y + .52, z, .36, .42, .68, 0x397f85, { seg: 8, flat: true }); K.cyl(x, y + .9, z, .13, .13, .14, 0xad8051, { seg: 6, flat: true }); K.box(x + .36, y + .5, z, .36, .16, .16, 0xad8051, flat); }),
    buckets: build((K, [x, y, z], i) => { if (i < 5) K.cyl(x, y + .17, z + 1, .2, .15, .34, 0xad8051, { seg: 8, flat: true }); }),
  };
}

export function createStory(root) {
  let disposed = false;
  const handles = [], near = p => !disposed && G.zone === ZONE && G.mode === 'foot' && G.player?.alive !== false && !G.prologueActive && G.api.playerPos().distanceTo(p) < 4.4;
  applyDeliveryTerms(G.flags);
  // Every choice belongs to the save and the spot that showed it.
  const opt = (p, t, f, more = {}) => { const session = G.flags; return { t, ...more, f: () => { if (G.flags === session && near(p)) f(); } }; };
  const say = (name, sub, text, opts = []) => ui.choose({ name, sub, text, opts: [...opts, leave()] });
  const save = () => G.api.save(); // called once a choice and everything it earned are in place
  const regard = (id, n, key, name) => { const to = nudge(id, n, key); if (to && n > 0) ui.toast(`${name}: ${to === 'ally' ? 'now trusts you' : to === 'friend' ? 'counts you a friend' : to === 'confidant' ? 'takes you into confidence' : 'thinks better of you'}`, 'good'); };
  function react(action) { for (const [site, n] of Object.entries(REACTIONS[action] || {})) regard(PEOPLE[site].id, n, 'chandra-' + action, PEOPLE[site].first); }

  // ---------------------------------------------------------------- conversation
  function converse(site, name, sub, back) {
    const p = point(site), list = topics(site, G.flags);
    say(name, sub, greeting(site, G.flags), [...list.map(q => opt(p, q.t, () => {
      regard(PEOPLE[site].id, q.regard, 'topic-' + q.key, PEOPLE[site].first); save();
      say(name, sub, q.text(G.flags), [opt(p, 'Ask something else', () => converse(site, name, sub, back))]);
    })), opt(p, 'Back to business', back)]);
  }

  // ---------------------------------------------------------------- The Next Delivery
  const delivery = () => cleanDelivery(G.flags.chandra?.delivery);
  function step(kind, arg) {
    const next = deliveryAct(G.flags, kind, arg);
    if (!next) return null;
    state(G.flags).delivery = next; return next;
  }
  function accept() {
    if (!step('accept')) return;
    note('Mara asked you to stand at the receiving of the replacement pumps.'); save();
    say('Clerk Mara Vei', 'The Next Delivery', '“Commonwater landing, east of the shore station. Oda Penhall keeps the pump house and does not care for any of us. Look before you sign for anything. Rill’s porters unloaded it, and Essa keeps the only gauge I believe.”');
  }
  function landing() {
    const p = point('landing'), d = delivery(), who = 'Commonwater pump landing', f = state(G.flags), mine = threadOf(G.flags, 'mara');
    const extra = mine.at === 1 ? [opt(p, 'Read the old low-water line', () => {
      const next = threadAct(G.flags, 'mara', 'find'); if (!next) return;
      (state(G.flags).threads ||= {}).mara = next; save();
      say(who, THREADS.mara.title, 'A dark line on the pump-house wall, chest high on a child. Under it, scratched with something small: a row of tally marks and the word BUCKETS. The newest paint stops just short of it, as though the painter knew.');
    })] : [];
    if (f.step < 9) return say(who, 'Pump house', 'Oda Penhall does not look up from a seized valve. A board says: “Replacement pumps. Date pending the hearing.” Someone has underlined pending.', extra);
    if (d.at === 0) return say(who, 'Oda Penhall, pump-house keeper', '“Nine crates on my landing and nobody from the Assembly to sign for them. I will not. Are you anybody?”', [opt(p, 'Stand at the receiving', accept), ...extra]);
    if (d.at === 1) return inspect(extra);
    if (d.at < 4) return say(who, 'Oda Penhall, pump-house keeper', d.at === 2 ? '“The factor is up at the Liaison Court being sorry about paperwork. My crates stay shut until somebody is sorry about pumps.”' : '“You have had your hearing. Now somebody upstairs has to decide something, and I have to bolt it to the floor.”', extra);
    say(who, 'Oda Penhall, pump-house keeper', LANDED[d.outcome] + '\n\nOda: “' + { restore: 'First vendor I ever saw carry their own crate.', commons: 'They argue. They also turn up.', recover: 'Honest and dry. Come back after the rains.', accept: 'It pumps. Do not ask me to say more than that.' }[d.outcome] + '”', extra);
  }
  function inspect(extra = []) {
    const p = point('landing'), d = delivery(), who = 'Commonwater pump landing';
    const look = (arg, text) => () => {
      if (arg === 'kit') { if (itemCount('repair_kit') < 1 || !deliveryAct(G.flags, 'inspect', 'kit') || takeItem('repair_kit', 1) !== 1) return; }
      if (!step('inspect', arg)) return;
      addXp(30, 'Pump inspection'); save();
      say(who, 'What you found', text, [opt(p, 'Check something else', () => inspect()), opt(p, 'Take what you have to the Liaison Court', report)]);
    };
    const opts = [];
    if (!(d.found & 1)) opts.push(opt(p, 'Open a crate and read the maker’s plate', look('plates', 'The plate is new. The four holes beside its rivets are not. Under the plate, stamped into the casing itself, is a serial seven years old.')));
    if (!(d.found & 2)) opts.push(opt(p, 'Count the crates with Rill’s porters', look('count', 'Eight crates hold pumps. The ninth holds river stone, packed in the vendor’s own straw and sealed with the vendor’s own wax. The porters had noticed. Nobody had asked them.'), d.porters ? {} : { off: true, note: 'Ask Rill at the Ceramic Exchange for the porters' }));
    if (!(d.found & 4)) {
      const pressure = 'The pump catches, coughs and settles. The needle climbs, and stops at two-thirds of what the order promised. It stays there however long you give it.';
      opts.push(opt(p, 'Prime a pump against Essa’s gauge', look('pressure', pressure), d.gauge ? {} : { off: true, note: 'Borrow the gauge from Essa at the Glass Garden' }));
      if (!d.gauge) opts.push(opt(p, 'Rig your own gauge (uses 1 repair kit)', look('kit', pressure), itemCount('repair_kit') > 0 ? {} : { off: true, note: 'You carry no repair kit' }));
    }
    if (d.found) opts.push(opt(p, 'Take what you have to the Liaison Court', report));
    say(who, 'The Next Delivery', (d.found ? `${bits(d.found)} of three checks made.` : '“Nine crates, one slip, no questions, that is how the barge wanted it.” Oda hands you a crate iron. “Ask some.”') + adviser(G.flags, 'landing'), [...opts, ...extra]);
  }
  function report() {
    if (!step('report')) return;
    note('Took the findings from the pump landing to the Liaison Court.'); save();
    say('Commonwater pump landing', 'The Next Delivery', 'Pel has asked for a hearing and the vendor’s factor has accepted it. Factor Stade is waiting at the Liaison Court. Whatever you have not checked, you will not be able to use.');
  }
  function hearing() {
    const p = point('factor'), d = delivery(), who = 'Factor Corvin Stade';
    if (d.at === 3) return say(who, 'Liaison Court', `“I have said what I have to say,” Stade tells the window. ${d.strong >= 2 ? '“Less of it survived than I planned.”' : d.strong ? '“Most of it is still standing.”' : '“I do not think anything was actually disproved.”'} The Assembly now has to choose a remedy.`);
    if (d.at === 4) return say(who, 'Liaison Court', { restore: '“My own fitters,” Stade says, “on their knees, on your shore, being watched. You are very thorough people.”', commons: '“I am to supply parts to a porters’ committee. They send the invoices back with the spelling corrected.”', recover: '“You took the money back. You will order from someone. There are not many someones.”', accept: '“A sensible settlement,” Stade says warmly, and you find you would rather they had been angry.' }[d.outcome]);
    const q = claimAnswers(G.flags);
    if (!q) return say(who, 'Liaison Court', 'The factor’s chair is empty. A card says: “By appointment, once there is something to discuss.”');
    say(who, `The vendor’s claim ${q.index + 1} of 3`, q.say + (q.index === 0 ? adviser(G.flags, 'hearing') : ''), q.answers.map(a => opt(p, a.t, () => {
      const next = step('answer', a.id); if (!next) return;
      say(who, a.strong ? 'That held' : 'The claim stands', a.reply, next.at === 2 ? [opt(p, 'Hear the next claim', hearing)] : []);
      if (next.at === 3) { note(`The pump hearing closed with ${next.strong} of the factor’s three claims answered by evidence.`); addXp(30 + next.strong * 20, 'The pump hearing'); }
      save();
    }, a.ready ? {} : { off: true, note: 'Needs: ' + a.need })));
  }
  function remedy() {
    const p = point('assembly');
    say('Clerk Mara Vei', 'A remedy before the Assembly', '“The Assembly will take one motion on the pumps, and it will take yours. Tell me which, and I will tell you what it costs before I write it down.”' + adviser(G.flags, 'remedy'), remedyOptions(G.flags).map(r => opt(p, r.t, () => {
      say('Clerk Mara Vei', 'Before I write it', r.cost, [opt(p, 'Move it', () => settle(r.id)), opt(p, 'Consider the others', remedy)]);
    }, r.ready ? {} : { off: true, note: 'Needs: ' + r.need })));
  }
  function settle(id) {
    const next = step('settle', id); if (!next) return;
    grant({ credits: 420, items: [['repair_kit', 1]] }, 'chandra-next-delivery');
    addXp(140, 'The Next Delivery'); addStanding('traders', 2); bump('jobs'); unlock('chandra-next-delivery');
    const f = state(G.flags), [civic, trust] = { restore: [8, 8], commons: [4, 12], recover: [8, 4], accept: [2, 2] }[id];
    f.civic = Math.min(100, f.civic + civic); f.trust = Math.min(100, f.trust + trust);
    react(id === 'accept' ? 'accept_pumps' : id); applyDeliveryTerms(G.flags); note('The Next Delivery: ' + REMEDY_DONE[id]); save();
    say('Clerk Mara Vei', 'Carried', REMEDY_DONE[id]); ui.banner('The Next Delivery complete', '+420 credits · a repair kit', 'mission-completed');
  }

  // ---------------------------------------------------------------- personal accounts
  function thread(id, kind, arg) {
    const next = threadAct(G.flags, id, kind, arg); if (!next) return null;
    (state(G.flags).threads ||= {})[id] = next; save(); return next;
  }
  function finishThread(id, choice, name, text) {
    if (!thread(id, 'choose', choice)) return;
    const f = state(G.flags), q = THREADS[id];
    grant(id === 'senn' ? { credits: 150 } : { items: [['quiet_salts', 2]] }, 'chandra-thread-' + id);
    addXp(80, q.title); if (id === 'senn') f.civic = Math.min(100, f.civic + 4); else f.trust = Math.min(100, f.trust + 4);
    regard(q.who, 14, 'thread', id === 'senn' ? 'Senn' : 'Mara'); note(`${q.title}: ${text}`); save();
    say(name, q.title, text); ui.banner(q.title, id === 'senn' ? '+150 credits' : '+2 quiet salts', 'mission-completed');
  }
  function sennChoice() {
    const p = point('ministry'), who = 'Auditor Senn Rake';
    say(who, THREADS.senn.title, 'Senn sets the register between you, open at their own countersignature. “Ione dated it. I had three days between the first payment and mine. I could have checked. So: I can write what I suspected into the public register and give up the desk, or stay and never sign alone again. I find I cannot choose. You do not work here.”' + adviser(G.flags, 'senn'), [
      opt(p, 'Put it in the register under your own name', () => finishThread('senn', 'open', who, 'Senn writes four lines, signs them and hands back the office key. “There,” they say. “Now it is the only signature of mine anybody has to check.”')),
      opt(p, 'Stay, and add a second countersignature', () => finishThread('senn', 'second', who, 'Senn drafts the rule that binds them: two signatures on every urgent payment, the second from another office. “I have nominated the person who likes me least. They accepted at once.”')),
    ]);
  }
  function maraChoice() {
    const p = point('assembly'), who = 'Clerk Mara Vei';
    say(who, THREADS.mara.title, '“BUCKETS. I wrote that. I was eight and I was counting.” Mara is quiet for a while. “A clerk may not petition. I have a page about the wards that the Assembly ought to hear. I can file it as a resident and see what happens to my post. Or you read it as your witness and leave my name off.”' + adviser(G.flags, 'mara'), [
      opt(p, 'File it in your own name, as a resident', () => finishThread('mara', 'own', who, 'Mara files the page at their own counter, stamps it, and crosses to the public side to hand it in. The queue is two people long. They wait in it.')),
      opt(p, 'I will read it, with your name withheld', () => finishThread('mara', 'unnamed', who, 'You read a page about taps and tally marks into the minutes. Mara writes it down as you speak, a clerk taking their own words from a stranger, and does not miss one.')),
    ]);
  }

  // ---------------------------------------------------------------- the public record
  function record() {
    const p = point('archive'), list = recordDone(G.flags), n = list.filter(q => q.done).length;
    const due = MILESTONES.filter(m => n >= m.n && !(G.flags.granted && Object.hasOwn(G.flags.granted, m.key)));
    const open = list.filter(q => !q.done);
    say('Records keeper Ione Kelt', `The public record · ${n} of ${list.length} entered`, [
      n ? 'Entered: ' + list.filter(q => q.done).map(q => q.title).join('; ') + '.' : 'Nothing is entered under your name yet. Ione does not seem to mind.',
      open.length ? 'Still open:\n' + open.slice(0, 5).map(q => `· ${q.title}: ${q.where}`).join('\n') + (open.length > 5 ? `\n· and ${open.length - 5} more` : '') : '“There is nothing left to enter. I have never had to say that. Give me a moment.”',
    ].join('\n\n'), due.map(m => opt(p, m.t, () => {
      if (!grant(m.reward, m.key).ok) return;
      addXp(m.xp, 'Chandra public record'); save(); ui.banner('The public record', m.t.replace('Enter ', '') + ' entered', 'mission-completed'); record();
    })));
  }

  // ---------------------------------------------------------------- what each person's sheet gains
  function augment(site, name, sub, opts, back) {
    const p = point(site), f = state(G.flags), d = delivery(), add = [];
    if (site === 'assembly') {
      if (f.step === 9 && d.at === 0) add.push(opt(p, 'Ask about the replacement pumps', () => say(name, 'The Next Delivery', '“Nine of them, landed this week. The households will judge us by the next delivery, not the applause. I said that. I should like it to be true. Will you stand at the receiving?”', [opt(p, 'Stand at the receiving', accept)])));
      if (d.at === 3) add.push(opt(p, 'Put a pump remedy before the Assembly', remedy));
      if (threadOf(G.flags, 'mara').at === 0 && f.step >= THREADS.mara.min && trusts(THREADS.mara.who, G.flags)) add.push(opt(p, 'Ask about the low-water wards', () => {
        if (thread('mara', 'start')) say(name, THREADS.mara.title, '“There is a line on the pump-house wall at the Commonwater landing where the water stood the year our pump failed. I have not been to look since I took this desk. Would you? Tell me whether it is still there.”');
      }));
      if (threadOf(G.flags, 'mara').at === 2) add.push(opt(p, 'Tell Mara the line is still there', maraChoice));
    }
    if (site === 'ministry') {
      if (threadOf(G.flags, 'senn').at === 0 && f.step >= THREADS.senn.min && trusts(THREADS.senn.who, G.flags)) add.push(opt(p, 'Ask what Senn suspected when they signed', () => {
        if (thread('senn', 'start')) say(name, THREADS.senn.title, '“Suspected.” Senn turns the word over. “I told myself I did not. Ione keeps the payment register with the hour each entry was made. Ask for it. If there were days between, then I had days, and I would rather know than go on arranging it in my head.”');
      }));
      if (threadOf(G.flags, 'senn').at === 2) add.push(opt(p, 'Decide the second signature with Senn', sennChoice));
    }
    if (site === 'archive') {
      if (threadOf(G.flags, 'senn').at === 1) add.push(opt(p, 'Ask for the payment register, with the hours', () => {
        if (thread('senn', 'find')) say(name, THREADS.senn.title, '“Three days,” Ione says, before the book is fully open. “Entered on the fourth at nine, countersigned on the seventh at closing. Tell Senn exactly that. Do not round it in either direction.”');
      }));
      add.push(opt(p, 'Open the public record of your work', record));
    }
    if (site === 'market' && d.at === 1 && !d.porters) add.push(opt(p, 'Ask for the porters’ count', () => {
      if (step('porters')) { regard(PEOPLE.market.id, 4, 'porters', 'Rill'); save(); say(name, 'The Next Delivery', '“My cousin Lio carried that barge. Lio will meet you at the landing and will count out loud, slowly, in front of anyone. That is the porters’ whole method.”'); }
    }));
    if (site === 'garden' && d.at === 1 && !d.gauge) add.push(opt(p, 'Borrow the reservoir gauge', () => {
      if (step('gauge')) { regard(PEOPLE.garden.id, 4, 'gauge', 'Essa'); save(); say(name, 'The Next Delivery', '“Bring it back. Fit it below the first joint, give the pump a full minute, and write down the number you see, not the one you were hoping for.”'); }
    }));
    opts.unshift(...add);
    if (PEOPLE[site]) { const i = opts.findIndex(o => o.t === 'Leave'); opts.splice(i < 0 ? opts.length : i, 0, opt(p, 'Talk with ' + PEOPLE[site].first, () => converse(site, name, sub, back))); }
  }

  // ---------------------------------------------------------------- places of their own
  const handle = (k, label, fn) => { const p = point(k), h = G.api.interact({ zone: ZONE, footOnly: true, pos: p, r: 3.3, label, f: () => { if (near(p)) fn(); } }); handles.push(h); return h; };
  handle('landing', 'Visit the Commonwater pump landing', landing);
  const factorHandle = handle('factor', 'Talk to Factor Corvin Stade', hearing);
  for (const [k, [bit, place, text]] of Object.entries(MARKS)) handle(k, 'Read the old pump mark', () => {
    const fresh = !(marksOf(G.flags) & bit);
    if (fresh) {
      const f = state(G.flags); f.marks = marksOf(G.flags) | bit; addXp(20, 'Old pump mark'); note('Read an old pump mark: ' + place + '.');
      if (f.marks === 7 && grant({ credits: 90 }, 'chandra-pump-marks').ok) { addXp(60, 'Three old pump marks'); ui.banner('Three old pump marks', 'The same restamp, three times · +90 credits'); }
      save();
    }
    say(place, `Old pump marks · ${bits(marksOf(G.flags))} of 3 read`, text);
  });
  const person = (k, coat, coat2, dz) => { const g = makePerson({ ...LOOKS.rebel, coat, coat2, trousers: 0x3d4247 }); g.position.copy(point(k)).add(V3(0, 0, dz)); g.visible = false; root.add(g); return g; };
  const oda = person('landing', 0x4f6b73, 0xd2c7ac, -1.1), stade = person('factor', 0x6d3b52, 0xcbb67a, -1.1);
  factorHandle.zone = '';
  const cargo = landingCargo(); root.add(cargo.crates, cargo.pumps, cargo.buckets);
  const standingNow = () => { const d = delivery(); return G.flags.chandra?.step !== 9 ? null : !d.outcome ? 'crates' : d.outcome === 'recover' ? 'buckets' : 'pumps'; };
  const dress = () => { const now = standingNow(); for (const k of ['crates', 'pumps', 'buckets']) cargo[k].visible = k === now; };
  dress();
  // Crates and pumps are solid; a line of buckets is not.
  const unprovide = addProvider(ZONE, (x, z, r, out) => { const now = standingNow(); if (now === 'crates' || now === 'pumps') for (const b of cargo.boxes) if (b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); });

  function goal() {
    if (G.flags.chandra?.step >= 3) {
      const d = delivery();
      if (d.at === 1) return { title: 'The Next Delivery', text: d.found ? 'Make another check at the pump landing, or take what you have to the Liaison Court.' : 'Inspect the replacement pumps at the Commonwater landing.', site: 'landing' };
      if (d.at === 2) return { title: 'The Next Delivery', text: 'Answer Factor Stade’s claims at the Liaison Court.', site: 'factor' };
      if (d.at === 3) return { title: 'The Next Delivery', text: 'Put a remedy before the Assembly with Mara.', site: 'assembly' };
      const senn = threadOf(G.flags, 'senn').at, mara = threadOf(G.flags, 'mara').at;
      if (senn === 1) return { title: THREADS.senn.title, text: 'Ask Ione for the payment register.', site: 'archive' };
      if (senn === 2) return { title: THREADS.senn.title, text: 'Take the dates back to Senn.', site: 'ministry' };
      if (mara === 1) return { title: THREADS.mara.title, text: 'Find the old line at the Commonwater pump landing.', site: 'landing' };
      if (mara === 2) return { title: THREADS.mara.title, text: 'Tell Mara what you found.', site: 'assembly' };
    }
    return null;
  }
  return {
    react, augment,
    objective() { const q = goal(); return q ? { title: q.title, text: q.text } : null; },
    marker() { const q = goal(); return q ? { pos: point(q.site), label: q.title } : null; },
    update(dt) {
      const d = delivery(), me = G.api.playerPos?.(), here = d.at >= 2;
      factorHandle.zone = here ? ZONE : ''; dress();
      for (const [g, on] of [[oda, true], [stade, here]]) { g.visible = on && !!me && g.position.distanceToSquared(me) < 140 ** 2; if (g.visible) animatePerson(g, { talk: 0 }, dt); }
    },
    dispose() { disposed = true; unprovide(); for (const k of ['crates', 'pumps', 'buckets']) { cargo[k].removeFromParent(); cargo[k].traverse(o => o.geometry?.dispose()); } for (const h of handles) h.remove(); for (const g of [oda, stade]) { if (g.userData.cloth) g.userData.j?.hips?.children[0]?.geometry?.dispose(); g.removeFromParent(); } },
  };
}
