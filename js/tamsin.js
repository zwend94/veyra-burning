// Tamsin Ruddock as a person: what moves her opinion of the player, what she says once she has one, and
// "Three Names" (docs/LIVING_RPG.md), which opens when she is a friend and resolves without the player if
// left. The names are proposed canon. State: G.flags.rel (relations.js) and G.flags.arc.names.
import { G } from './core.js';
import * as F from './factions.js';
import * as Rel from './relations.js';
import { CODEX, unlock, note } from './journal.js';
import { spots } from './factionlife.js';

const PATIENCE = 8; // jobs finished elsewhere before she goes and does it herself

CODEX.rel_names = { id: 'rel_names', cat: 'people', title: 'Three names', text: 'Tamsin logged a berth once and found people hiding in it. She has carried three of their names since: Nadia Korr, who files for the Court; Dov Anse, who did not live; and Rusk Oyelaran, named on a Dominion stores roster.' };

// Closing testimony is a private account of what was actually reported,
// not a new fact about the witnesses, a faction reward or another ending.
const report = n => {
  if (n.told === 'all') return n.end === 'stepped'
    ? ['You told me everything. Nadia asked me not to come, so I won’t. Knowing the names does not change who speaks for the Kindling now. I am taking my mornings back.', 'Three Names: reported the full findings and Nadia’s no-visit request; Tamsin stepped back under the existing command arrangement.']
    : ['Nadia asked me not to come. I heard her. Dov’s winter is not an empty line anymore, and a roster tells me where Rusk worked, not why. I will be at the booth.', 'Three Names: reported the full findings and Nadia’s no-visit request; Tamsin remained at the booth.'];
  if (n.told === 'part') return ['You told me enough to know where the three names stand. There is something folded under that account. I will be at the booth, but I decide what I can carry.', 'Three Names: shared the basic findings and Nadia’s boundary; withheld the details of the winter and roster margin. Tamsin remained at the booth.'];
  if (n.told === 'none') return ['You said the trail went cold. I know when somebody has left the second page out. I am going to stop counting for a while. Somebody else can have the booth mornings.', 'Three Names: told Tamsin the trail went cold rather than giving her the findings. She stepped back.'];
  return ['I am taking a little time for myself. The account is as I left it.', null];
};

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const names = () => { const n = plain(G.flags.arc?.names) ? G.flags.arc.names : {}; return { heard: n.heard === true, since: n.since | 0, end: ['stayed', 'stepped'].includes(n.end) ? n.end : null, told: n.told }; };
const write = () => { if (!plain(G.flags.arc)) G.flags.arc = {}; if (!plain(G.flags.arc.names)) G.flags.arc.names = {}; return G.flags.arc.names; };

export function createTamsin(H) {
  const { step, landAt, converse, choose, toast, later, worth, posOf, off, npcMark, makeJob, offerJob, running } = H;
  const rel = (who, n, key) => { const now = Rel.nudge(who, n, key); if (now) toast(`${who[0].toUpperCase() + who.slice(1)}: ${Rel.STAGE_NAME[now].toLowerCase()}`, now === 'estranged' ? 'bad' : 'good'); return now; };
  const open = () => Rel.atLeast('tamsin', 'friend') && !names().end;
  const jobsDone = () => G.journal?.stats?.jobs | 0;

  // somebody to find on foot, who talks when found
  const find = (text, at, label, prompt, pages) => step(text, {
    cp: true, marker: () => ({ zone: 'city', pos: at, label }),
    start: (s, b) => { const h = b.interact({ zone: 'city', pos: at, label: prompt, r: 3, f: () => converse(pages(), () => { h.remove(); s.done = true; }) }); },
  });
  const dead = () => !!G.flags.won;

  const jobs = {
    fac_names(r) {
      const desk = spots('court', r, 1)[0], locker = spots('sump', r, 1)[0], files = spots('court', () => .5, 1)[0];
      const roster = () => [['Staff roster', 'Oyelaran, Rusk. Deck four, stores. Commended twice for accurate counting. The entry records where he served, not why.', 'So that is where the counting went.'],
        ['Staff roster', 'Next of kin: none declared. In the margin, a berth number, written by hand. There is no account of what it means.', 'Copied.']];
      return { title: 'Three Names', reward: worth(150, 600), xp: 200, desc: 'Three people came in on one berth. Tamsin has their names and nothing since. Ask two living record keepers and compare the staff roster; bring back only what they can establish.', steps: () => [
        landAt('court', 'Set down at Sovereign Court', { cp: true }),
        find('Find Nadia Korr at Sovereign Court; ask what she wants carried back', desk, 'Nadia Korr', 'Speak to Nadia Korr', () => [
          ['Nadia Korr', 'Who gave you that name? No. There is only one person who still says all of it.', 'She asks after you.'],
          ['Nadia Korr', 'Tell her I am well. I file other people and nobody files me. You may carry that message, not an invitation. Tell her not to come here.', 'I will.']]),
        landAt('sump', 'Set down in the Sump', { cp: true }),
        find('Ask the Sump locker keeper what the slip records about Dov Anse', locker, 'Locker', 'Speak to the locker keeper', () => [
          ['Locker keeper', 'Anse. Rent ran out a long while back. I kept the slip because it was folded so neatly. There is a final line, and only one.', 'May I?'],
          ['Locker keeper', 'Take it. Coughing sickness, the second winter. Dov did not live. Somebody sat with them. I do not know who, and I will not give you a name I never had.', 'Thank you.']]),
        dead()
          ? find('The Meridian is down: find its staff roster in the Court files', files, 'Files', 'Open the files', roster)
          : step('Get within 2,500 metres of the Meridian and record its staff band', {
            cp: true, marker: () => ({ zone: 'space', pos: posOf('meridian'), label: 'Staff band' }), sub: s => (s.d.hold ? `${Math.round(s.d.hold / 4 * 100)}%` : ''),
            tick: (s, b, dt) => {
              if (G.zone === 'space' && G.api.playerPos().distanceTo(posOf('meridian')) < 2500) s.d.hold = (s.d.hold || 0) + dt; else s.d.hold = 0;
              if (s.d.hold < 4) return false;
              G.api.radio('Staff band', 'Oyelaran, Rusk. Deck four, stores. Commended twice for accurate counting. Next of kin: none declared. A berth number is handwritten in the margin.'); return true;
            },
          }),
        step('Bring the three findings back to Tamsin at Halden', {
          cp: true, talk: 'tamsin', marker: () => npcMark('tamsin'),
          onTalk: s => converse([
            ['Tamsin', 'You have the face. I asked for three names, not a report for Varro. Tell me what people allowed you to carry. I can decide which of the rest I can live with.', 'Sit down first.']], () => choose('Tamsin', 'Three names', 'Nadia says she is well and asks Tamsin not to visit. Dov did not survive the second winter; the keeper knows no more about the person who stayed with them. Rusk appears on the stores roster, with a berth number in its margin, not an account of why he serves there. What do you tell her?', [
            { t: 'All of it: the desk, the winter, the roster', note: 'All recorded facts; keep Nadia’s no-visit request', f: later(() => { write().told = 'all'; s.done = true; }) },
            { t: 'What she can carry', note: 'Basic findings and Nadia’s boundary; withhold Dov’s cause and the roster margin', f: later(() => { write().told = 'part'; s.done = true; }) },
            { t: 'Say the trail went cold', note: 'Withhold the findings; she will not believe it', f: later(() => { write().told = 'none'; s.done = true; }) },
            { t: 'Not yet', f: later() }])),
        }),
      ], win: () => {
        const n = write(); if (n.end) return;
        // all of it keeps her, unless she has already handed the Kindling to somebody else's voice
        n.end = n.told === 'none' || (n.told === 'all' && G.flags.arc?.kin?.end === 'command') ? 'stepped' : 'stayed';
        rel('tamsin', { all: 15, part: 6, none: -8 }[n.told] ?? 0, 'names');
        unlock('rel_names');
        const [reply, entry] = report(n); if (entry) note(entry);
        G.api.radio('Tamsin', reply);
        G.api.save();
      } };
    },
  };
  const deeds = { fac_names: [2] };

  function services(id, busy) {
    if (id !== 'tamsin') return [];
    const out = [];
    if (Rel.stage('tamsin') === 'estranged' && !F.rankOf('dominion') && !Rel.seen('tamsin', 'sorry')) out.push({ t: 'Apologise', note: 'Once, and mean it', f: later(() => converse([['Tamsin', 'You signed for the people who keep the list. And now you want tea.', 'I was wrong.'], ['Tamsin', 'Yes. Sit down. That is not forgiveness, it is a chair.', 'I will take it.']], () => { rel('tamsin', 45, 'sorry'); G.api.save(); })) });
    if (open() && G.flags.arc?.names?.heard) out.push({ t: 'Three Names', note: 'Something of hers', off: busy, f: later(() => offerJob('Tamsin', 'Three names', 'Not Kindling business. Mine. I do not need another list of names; I want to know what became of three people who shared a berth.', makeJob('fac_names'))) });
    // A completed personal quest should be a relationship, not a vanished job.
    // This is a conversation about the saved ending, not a new job or reward.
    if (names().end && !F.rankOf('dominion')) {
      const flags = G.flags;
      out.push({ t: 'Ask about the three names', note: 'Personal conversation', f: later(() => { if (G.flags === flags) followup(); }) });
    }
    return out;
  }

  const FOLLOWUP = 'names_followup';
  const withheld = n => ['part', 'none'].includes(n.told);
  // Only the real expired invitation, not an arbitrary unfinished legacy record.
  const missed = n => n.heard && n.end === 'stepped' && n.told == null;
  const canAcknowledge = n => !!n.end && (withheld(n) || missed(n)) && !F.rankOf('dominion') && !Rel.seen('tamsin', FOLLOWUP);
  function followup() {
    const n = names(), flags = G.flags; if (!n.end || F.rankOf('dominion')) return;
    const line = n.end === 'stayed' ? 'The booth still opens. There is more room at the table when names are not a job to finish.'
      : n.told === 'all' ? 'You gave me the whole account. I am not stepping back because you told me; I have handed the Kindling to another voice. Half days for now.'
      : n.told ? 'A half day at a time. I have not changed my mind about that.' : 'I went and asked for myself. It took longer than I thought. Half days for now.';
    if (!canAcknowledge(n)) return converse([['Tamsin', line, 'Mind how you go.']]);
    choose('Tamsin', 'Three names, afterwards', missed(n)
      ? 'I waited for you. Then I went myself. I am not asking where you were. I want to know why you came back now.'
      : n.told === 'none'
      ? 'You said the trail went cold. I did not believe you then. I will listen if there is something you could not say.'
      : 'You gave me what you thought I could carry. Did you ever think about asking me?', [
      { t: missed(n) ? 'I left you waiting' : 'Tell her what you left out', note: 'Acknowledge the old decision', f: later(() => {
        const here = names(); if (G.flags !== flags || !canAcknowledge(here) || here.end !== n.end || here.told !== n.told) return;
        const pages = missed(n) ? [
          ['You', 'I left you waiting. I kept making room for other people’s problems and never came back for yours.', 'I am sorry.'],
          ['Tamsin', 'You could have said you did not have time. I would have understood that. I have half my mornings to myself now, and I am keeping them.', 'They are yours.'],
          ['Tamsin', 'Good. Sit awhile, then. Not because there is a list to finish.', 'I can do that.'],
        ] : n.told === 'none' ? [
          ['You', 'Nadia is well. Dov did not live. Rusk was on the stores roster. I was wrong to say the trail went cold.', 'That is what I found.'],
          ['Tamsin', 'You took the choice of knowing away from me. You came back to say it. I can make room for that much.', 'I understand.'],
        ] : [
          ['You', 'The locker slip said coughing sickness. The roster had a berth number in the margin. I should have let you decide what to carry.', 'I am sorry.'],
          ['Tamsin', 'Yes. Let me carry what is mine. We can speak again, if we speak plainly.', 'We will.'],
        ];
        // Recheck after the last page. Leaving early or an old callback from a
        // previous save cannot change standing, duplicate the event or reopen
        // the original quest. The original end and told remain historical.
        converse(pages, () => {
          const current = names();
          if (G.flags !== flags || !canAcknowledge(current) || current.end !== n.end || current.told !== n.told) return;
          rel('tamsin', 4, FOLLOWUP); G.api.save();
        });
      }) },
      { t: 'Leave the matter alone', f: later() },
    ]);
  }

  let tick = 0, hush = 0;
  function update(dt, quiet) {
    hush -= dt;
    if ((tick += dt) < 1) return; tick = 0;
    const k = F.rankOf('kindling');
    if (k) rel('tamsin', 4, 'joined');
    if (k >= 2) rel('tamsin', 4, 'rank2');
    if (k >= 3) rel('tamsin', 6, 'rank3');
    if (F.serviceOf('kindling') >= 2) rel('tamsin', 4, 'service');
    // however close she was, signing with the people who keep the list ends it
    // signing again after an apology ends it again
    if (F.rankOf('dominion')) rel('tamsin', -Math.max(40, Rel.value('tamsin') + 30), Rel.seen('tamsin', 'sorry') ? 'dominion2' : 'dominion');
    if (F.rankOf('syndicate')) rel('moth', 10, 'joined');
    if (F.rankOf('syndicate') >= 2) rel('moth', 8, 'rank2');
    const end = ['council', 'command', 'accord'].includes(G.flags.arc?.kin?.end) && G.flags.arc.kin.end; // kindling.js ENDS
    if (end) rel('deke', end === 'council' ? -4 : 10, 'kin4');
    if (quiet) return;
    const n = names();
    if (open()) {
      if (!n.heard) { Object.assign(write(), { heard: true, since: jobsDone() }); G.api.radio('Tamsin', 'When you are by the booth. It is not work. I have three names and no nerve.'); G.api.save(); }
      else if (running() !== 'fac_names' && jobsDone() - n.since >= PATIENCE) { write().end = 'stepped'; G.api.radio('Tamsin', 'I went and asked after them myself. I am stepping back for a while. No, you did nothing. That was rather the point.'); G.api.save(); }
    }
    // while she is close, she keeps half an eye out
    if (hush <= 0 && G.heat >= 3 && Rel.atLeast('tamsin', 'friend')) { hush = 600; G.api.radio('Tamsin', 'Half of Halden can see you from here. Be somewhere else, please.'); }
  }
  const greet = npc => {
    if (npc !== 'tamsin') return null;
    const n = names(), estranged = Rel.stage('tamsin') === 'estranged';
    if (estranged && F.rankOf('dominion')) return 'I have nothing for somebody who carries their licence.';
    if (missed(n) && Rel.seen('tamsin', FOLLOWUP)) return estranged
      ? 'You came back, and I heard you. Half days still. The rest will take time.'
      : 'Half days still. It is good that you came back when it was not a job.';
    if (n.end && Rel.seen('tamsin', FOLLOWUP)) return estranged
      ? 'You spoke plainly at last. I heard you. I am not ready to make a place at the table yet.'
      : 'You came back to speak plainly. We cannot do the first conversation over, but there is room for the next.';
    if (estranged) return 'I have very little to say just now. You know why.';
    if (n.end === 'stayed') return n.told === 'part'
      ? 'Sit. Some things came folded under the paper. I have not unfolded them with you yet.'
      : 'Sit. Nadia asked me not to come. I can respect that. She sent a slip with nothing on it. It was folded properly.';
    if (n.end === 'stepped') return n.told === 'none'
      ? 'You told me very little. Half days now. Do not make a face.'
      : n.told === 'all' ? 'I have the whole account. I handed the Kindling to another voice, not the names. Half days now.' : n.told ? 'Half days now. Do not make a face.' : 'I asked after them myself. Half days now.';
    return null;
  };
  const talk = place => (place === 'halden' && names().end === 'stepped' ? ['Tamsin is not taking meetings mornings. The soup still turns up.'] : []);
  return { jobs, deeds, services, update, greet, talk };
}
