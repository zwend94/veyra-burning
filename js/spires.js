// The Spires of Dominion: a covert operation through the two accessible Legation towers, and the repeatable tower work it
// opens up. An ordinary side job: steps come from the missions.js factories through tower-ops.js hooks, and everything
// that has happened is a saved fact (spires-state.js), so a drop, a death or a reload never loses a step. The people on
// the floors are placed by tower scenes, which leave the buildings themselves untouched.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { LOOKS } from './people.js';
import './tower-looks.js';
import { spawnTroops, removeEnts } from './combat.js';
import * as Checks from './checks.js';
import { itemCount, takeItem, XP } from './rpg.js';
import { CODEX, unlock as codex, note } from './journal.js';
import { read as crew } from './companions.js';
import { CREW } from './companion-lines.js';
import { addScene, openGate, goFloor, floorRoom } from './tower-scenes.js';
import { createWatch } from './tower-watch.js';
import { createTowerOps, onFloor } from './tower-ops.js';
import { KEYS, fact, setFact, keyHeld, grantKey, shifts, countShift } from './spires-state.js';

const civ = (base, more) => ({ ...LOOKS[base], pack: false, ...more });
Object.assign(LOOKS, {
  spire_marr: civ('spire_civ_b', { coat: 0x2e6a62, coat2: 0xd9a441 }), spire_vale: civ('spire_civ_c', { coat: 0x5a4a6a, hatColor: 0x2a2436 }),
  spire_corvane: civ('spire_civ_e', { coat: 0x6a2a3a, coat2: 0xd9b45a, skin: undefined }), spire_drummond: civ('spire_civ_a', { coat: 0x14141c, coat2: 0x8a5ad0 }),
  spire_pell: civ('spire_civ_d', { coat: 0x7a6a4a, apron: undefined }), spire_officer: { ...LOOKS.spire_guard, coat: 0x2a2440 },
});

Object.assign(CODEX, Object.fromEntries([
  ['people', 'ysolde_marr', 'Ysolde Marr', 'An independent correspondent working under a clerk’s borrowed identity. Her investigation into missing petitioners exposed a second, secret register of witnesses. She needs someone who can recover the evidence without exposing her sources.'],
  ['people', 'ilex_drummond', 'Warden Ilex Drummond', 'The Dominion official directing the city’s civic-security investigation. She regards missing witnesses and ration restrictions as administrative necessities, and fears that authenticated evidence could expose the Directorate’s abuses.'],
  ['people', 'spire_neris_keel', 'Neris Keel', 'A lower-terrace investigator who sheltered frightened witnesses and trained Pell Ambry. He died before he could deliver the authentic Dry Night register to Quellan. His final request was that the living be found before the evidence disappeared.'],
  ['people', 'spire_pell_ambry', 'Pell Ambry', 'A courier and apprentice investigator who survived the detention of his mentor and discovered that his missing parent had helped the witness network. The Directorate holds him because he can authenticate its altered records.'],
  ['places', 'standing_spire', 'The Standing Spire', 'The Office of Civic Standing on Legation Terraces. A public lobby and concourse, then the registry, the security hall and the Prefect. A glass bridge joins it to the Vigil Spire.'],
  ['places', 'vigil_spire', 'The Vigil Spire', 'The Directorate of Vigil, next door to Standing: listening floor, holding floor, the Warden’s vault and a small roof landing.'],
].map(([cat, id, title, text]) => [id, { id, cat, title, text }])));

const HOUSEHOLDS = '1,106';
const save = () => G.api.save?.();
const remember = k => { if (!fact(k)) { setFact(k); save(); } };
const give = k => { if (!keyHeld(k)) { grantKey(k); save(); } };
const box = (who, sub, text, opts) => { document.exitPointerLock?.(); ui.choose({ name: who, sub, text, opts: opts || [{ t: 'Go on' }] }); };
const later = { t: 'Not now' };
const gated = need => ({ note: `[${Checks.tag(need)}]`, off: !Checks.met(need) });
const costs = n => ({ off: G.credits < n });
const pay = n => { G.credits -= n; audio.sfx('buy'); };
const sealed = () => fact('seal_given') || fact('seal_swayed') || fact('seal_taken');
const honest = () => fact('seal_given') || fact('seal_swayed'); // a seal that will not be reported missing
const ending = () => ['warden_exposed', 'warden_traded', 'warden_altered', 'warden_broken'].find(fact) || null;

export function createSpires(H) {
  const { step, converse, toast, sway, stands, npcMark, startJob, running } = H;
  const ops = createTowerOps({ step });
  const onOp = () => running() === 'spire_op';
  const peopled = () => onOp() || running() === 'spire_shift' || fact('done');

  // ------------------------------------------------------------ the people and posts on each floor
  // guards(): the posts for this visit, or null when the floor is at peace
  function floor(id, o) {
    let watch = null, response = [], wait = 0;
    addScene(id, {
      id: 'spires', when: peopled, talk: o.talk,
      build: (B, T) => o.build?.(B, T),
      enter(rm) {
        o.enter?.(rm);
        const posts = onOp() && !fact('done') ? o.guards?.() : null;
        if (posts) watch = createWatch(rm, { guards: posts, wrong: o.wrong, onAlarm: () => { setFact('alarm'); save(); wait = 5; } });
        o.watch?.(watch, rm);
      },
      tick(rm, dt) {
        watch?.tick(dt); o.tick?.(rm, dt, watch);
        if (wait > 0 && (wait -= dt) <= 0) { // one response team off the lift
          const s = rm.spots['lift:standing'] || rm.spots['lift:vigil'];
          response = spawnTroops(['officer', 'trooper'], 'dominion', [0, 1].map(i => ({ x: s.x, y: s.y, z: s.z + i * 1.4 - .7 })), { alert: true });
          for (const e of response) e.angry = true;
          toast('The lift opens behind you. A response team', 'bad');
        }
      },
      leave() { watch?.dispose(); watch = null; if (response.length) removeEnts(response); response = []; wait = 0; o.watch?.(null); },
    });
  }
  const sleeperless = { pause: 2.2 };

  // ---------------- the concourse: the contact and independent public reactions to the saved resolution
  const claim = () => ({ warden_exposed: 'A copy of the order was posted, but our names were not. My neighbours are petitioning together for the first time.', warden_traded: 'The water still runs. Ninety days is enough to move my brother out of this district. It is not long enough to forgive them.', warden_altered: 'My standing is back. The clerk called it a correction. I know a correction does not need to be erased from three ledgers.', warden_broken: 'The schedule is out, but the watch has doubled. Some of us are hiding with relatives until they stop asking questions.' })[ending()] || 'They classified my household after I appealed for a man who disappeared. I want his name put back.';
  floor('standing-concourse', {
    build: B => { if (!fact('done')) B.seat('band', 'spire_marr', 4, 11.8, Math.PI); },
    talk: { concourse_claimant: () => box('Old claimant', 'Waiting since spring', claim()), concourse_agent: () => box('Standing agent', 'Private forms', fact('done') ? 'People bring me copies of the corrected record. I keep them in different places so one file cannot disappear again.' : 'Neris used to meet witnesses here. The watch calls them petitioners. I remember their names, but I will not recite them to a stranger.') },
  });
  function contact() {
    codex('ysolde_marr');
    const rest = () => converse([
      ['Ysolde Marr', `Neris Keel kept witnesses safe in the lower terraces. I was tracing his last case when the Directorate killed him. The Dry Night order lists ${HOUSEHOLDS} households: their water is to be stopped while their records are quietly stripped of standing. The signed original is in Vigil, across the bridge.`],
      ['Ysolde Marr', 'I am not a clerk by trade. I file their papers so I can write down what happens to the people they erase. Read the registry’s own records: the appeals, a personal file, and the index. They link an ordinary ration order to the disappearances. Vale’s seal gets you past security, but proof might persuade him without stealing it.'],
      ['Ysolde Marr', 'And if the desk asks which floor hears a petition, it is the seventeenth. Registry of Standing. They like to catch people on that.'],
      ['Ysolde Marr', 'Pell Ambry was Neris’s apprentice. He knows the people behind the false entries and the missing page about his own family. Vigil has him in custody. We need a living witness as much as a document; if you can bring him out, do.', 'I’ll see what I can do.'],
    ], () => remember('met_contact'));
    box('Ysolde Marr', 'Registry clerk', 'Sit where I can see the lifts. I have one story left to publish. If they find my real name, the people who gave it to me vanish from the record as well.', [
      { t: 'Quellan sent me.', f: () => converse([['Ysolde Marr', 'Quellan still believes a story can bring a government to account. Neris believed it too. I want you to see the evidence yourself before you decide what to do with it.']], rest) },
      { t: 'I hear you have something to sell.', f: () => converse([['Ysolde Marr', 'Not for sale. These are people’s last addresses. I need the truth authenticated, not someone to bid for it.']], rest) },
      { t: 'You look like someone waiting to be caught.', f: () => converse([['Ysolde Marr', 'Every watch officer in this building has a copy of my borrowed credentials. None knows whose they are. That is the only reason I am still here.']], rest) },
    ]);
  }

  // ---------------- reception: the visitor’s standing
  function desk() {
    if (keyHeld('visitor')) return box('Front desk', 'Office of Civic Standing', 'Your visitor’s standing is in order. The lifts know you now.');
    if (!fact('met_contact')) return box('Front desk', 'Office of Civic Standing', 'Public floors are the ground and the concourse. Come back with a reason to go higher.');
    const pass = (how, line) => { remember(how); give('visitor'); box('Front desk', 'Office of Civic Standing', line, [{ t: 'Thank you' }]); toast('Visitor’s standing granted: the Registry and Security Hall lifts will take you', 'good'); };
    const petition = () => box('Front desk', 'Office of Civic Standing', 'A petitioner. Then you know which floor hears petitions.', [
      { t: 'The seventeenth. Registry of Standing.', f: () => pass('cover_service', 'So you do. Wait your turn when you get there. You will not get one.') },
      { t: 'The fifth. The Listening Room.', f: () => box('Front desk', 'Office of Civic Standing', 'There is no fifth floor that hears anything you should be saying out loud. Take a number.') },
      { t: 'Whichever has the shortest queue.', f: () => box('Front desk', 'Office of Civic Standing', 'None of them. Take a number.') },
    ]);
    box('Front desk', 'Office of Civic Standing', 'Standing, reference and business, please.', [
      { t: 'Show clean papers', note: 'Uses your papers as they are', off: !itemCount('clean_papers'), f: () => pass('cover_papers', 'Immaculate. Almost suspiciously immaculate. Here is your visitor’s standing.') },
      { t: 'You have already checked me in.', ...gated({ skill: ['sway', 1] }), f: () => pass('cover_sway', 'I have already checked you in. Of course I have. Up you go.') },
      { t: 'Pay the expediting fee (350 cr)', ...costs(350), f: () => { pay(350); pass('cover_credits', 'Expedited. The fee is not refundable, and nor is the visit.'); } },
      { t: 'I am petitioning for a household’s standing.', f: petition },
      later,
    ]);
  }
  floor('standing-lobby', { talk: { lobby_desk: () => desk() } });

  // ---------------- the registry: files, the assessor, the seal
  const FINDS = [
    ['file_a', 'file1', 'Read the lower-terrace ledger', 'Ledger of the lower terraces', `${HOUSEHOLDS} households reassigned to fourth standing. A second column, absent from public copies, records people who sheltered, corresponded with, or witnessed the detention of other citizens. The alleged arrears have the same forged signature.`],
    ['file_b', 'file2', 'Open the appeals drawer', 'Appeals, this quarter', 'An appeal signed Neris Keel: requests certified dates for missing witnesses and an independent inquiry. Attached is a torn copy of his final message to Pell: recover the signed order; protect the names before deciding who sees it. The appeal was closed on the day Neris died.'],
    ['file_c', 'file3', 'Read the thin file', 'Household 4-117', 'Mirren Vale, fourth standing; signed by her brother Ostin. The same file names a missing witness, Lysa Ambry, who used to shelter people in the lower terraces. Her child Pell was told she had left Veyra voluntarily. This file says otherwise.'],
    ['index_read', 'index', 'Query the standing index', 'Index cross-reference', `The ${HOUSEHOLDS} households cross-reference the same sealed order: Directorate of Vigil, schedule vault, countersigned W. I. Drummond. The appeal and Lysa Ambry’s file are marked for deletion under its authority. A genuine signed copy could prove both the ration closure and the Directorate’s hidden witness register.`],
  ];
  let registryWatch = null;
  function assessor() {
    if (sealed()) return box('Assessor Vale', 'Assessor of Standing', 'You have had what you came for. I was asleep, if anyone asks.');
    box('Assessor Vale', 'Assessor of Standing', 'Vale opens one eye. “Visitors do not stand this close to my desk.”', [
      { t: 'Read him the file on household 4-117.', off: !fact('file_c'), note: fact('file_c') ? undefined : 'You would need something of his own', f: () => converse([
        ['Assessor Vale', 'Mirren. My sister. I signed it under a queue of a hundred files. I thought Neris was making a fuss over missing records. Now my own signature is the reason she cannot leave the district.'],
        ['Assessor Vale', 'The original is in the Warden’s vault. Take my seal and see it for yourself. Do not publish the names without asking the people who will pay for it. Tell them somebody in this office finally read the file.', 'I’ll bring it back.'],
      ], () => { remember('seal_given'); sway(4); toast('Vale lends you the assessor’s seal', 'good'); }) },
      { t: 'The seal is due for cleaning. Give it here.', ...gated({ skill: ['sway', 1] }), f: () => { remember('seal_swayed'); box('Assessor Vale', 'Assessor of Standing', 'Overdue, yes. Long overdue. Mind the handle, it is loose.'); toast('You have the assessor’s seal', 'good'); } },
      { t: 'Six hundred credits for an hour with it.', ...costs(600), f: () => { pay(600); remember('seal_given'); sway(-2); box('Assessor Vale', 'Assessor of Standing', 'An hour. My memory of this conversation will be shorter.'); toast('Vale lends you the assessor’s seal', 'good'); } },
      later,
    ]);
  }
  function lift_seal() {
    if (registryWatch?.level > .15) return box('The seal', 'On the corner of the desk', 'Not while someone is looking.');
    remember('seal_taken'); audio.sfx('pickup'); toast('You slip the assessor’s seal into your coat. It will be missed', 'info');
  }
  floor('standing-registry', {
    build: B => { if (!fact('done')) B.seat('keep', 'spire_vale', 11, -12, 0); },
    talk: { registry_clerk: () => box('Filing clerk', 'Registry of Standing', onOp() && !sealed() ? 'Mister Vale naps between the second bell and the third. I did not say that. File what you like, nobody checks the returns.' : 'Everything is filed. Nothing is found.') },
    guards: () => (sealed() && honest() ? null : [{ path: [[13, -2.6], [2, -2.6], [2, 2.6], [13, 2.6]], ...sleeperless }]),
    wrong: (x, z) => x > 6 && z < -5.2 && !honest(),
    watch: w => { registryWatch = w; },
  });

  // ---------------- the security hall: the arch, the service passage, the private lift
  let hall = null;
  function arch(rm = floorRoom()) {
    if (!sealed()) return box('The arch', 'Security Hall', 'The arch reads nothing from you and stays shut. It wants an assessor’s seal. There may be another way round.');
    openGate(rm, 'arch'); remember('gate_open'); audio.sfx('ui');
    toast(honest() ? 'The arch reads the seal. The watch stands easy' : 'The arch reads the seal, and flags it. Do not let them get a look at you', honest() ? 'good' : 'bad');
  }
  function console_() {
    box('Watch console', 'Security Hall', 'The console is unlocked. A line reads: ARCH INTERLOCK. EYES, HALL.', [
      { t: 'Cut the interlock', f: () => { openGate(floorRoom(), 'arch'); remember('gate_open'); toast('The arch stands open', 'good'); } },
      { t: 'Read the watch roster', f: () => box('Watch roster', 'Tonight', 'Two posts in the hall, one in the meter risers. The riser post “walks it end to end and does not like the smell”.') },
      later,
    ]);
  }
  function distract(rm) {
    const who = crew().who; if (!who || !hall) return;
    hall.lure(9, -12, 24); toast(`${CREW[who].name}: “Leave it to me.” Something crashes at the far end of the hall`, 'good'); audio.sfx('hit', { pitch: .5 });
  }
  function privateLift() {
    if (!sealed() && !hall?.tripped) return box('The Prefect’s lift', 'Private', 'The panel is blank until it is shown an assessor’s seal.');
    give('command'); toast('The private lift takes you up', 'good'); goFloor('standing-command', 'lift:standing');
  }
  floor('standing-check', {
    talk: { prefect_lift: () => privateLift() },
    enter: rm => { if (fact('gate_open') || keyHeld('command')) openGate(rm, 'arch'); },
    guards: () => (keyHeld('command') ? null : [
      { path: [[-4, -10], [-4, 10]], pause: 2.4 }, { path: [[-9, 5], [-9, -6]], pause: 3 },
      { path: [[9, 12.8], [-9, 12.8]], pause: 2.6 }]),
    // the near side is for visitors; past the barrier is not, unless the seal was honestly come by
    wrong: x => x < 0 && !honest(),
    watch: w => { hall = w; },
  });

  // ---------------- the Prefect
  let commandWatch = null;
  function prefect() {
    const who = ['Prefect Corvane', 'Office of Civic Standing'];
    if (keyHeld('span')) return box(...who, 'The bridge is that way. I did not see you.');
    const given = line => { remember('pass_given'); give('span'); box(...who, line, [{ t: 'Take the pass' }]); toast('Bridge pass: the Spires’ skybridge is open to you', 'good'); };
    box(...who, 'She does not get up. “Auditors do not arrive by the private lift unannounced. Who are you, and what do you imagine you are owed?”', [
      { t: 'Vigil audit. How many households on the order?', f: () => box(...who, '“You tell me, auditor. How many?”', [
        { t: `${HOUSEHOLDS}.`, off: !fact('index_read') && !fact('file_a'), note: 'From the registry', f: () => given('“... Yes. Very well. Tell the Warden I countersign at the change of watch, and not one bell before.”') },
        { t: 'Four hundred.', f: () => { box(...who, '“No.” Her hand is already under the desk.'); commandWatch?.alarm(); } },
        { t: 'That is not for this floor.', f: () => box(...who, '“Then neither is my bridge.”') },
      ]) },
      { t: 'You are tired. Give me the bridge pass and go to lunch.', ...gated({ skill: ['sway', 1] }), f: () => given('“I am tired. Take it. Is there still soup?”') },
      { t: `I have read your index. ${HOUSEHOLDS} households.`, off: !fact('index_read'), f: () => converse([
        ['Prefect Corvane', 'My signature certified the names. The Warden added a hidden register after I signed. Neris discovered that. Now she keeps a copy of my authorization as insurance. If you retrieve the original, mine is a signature on the crime as well as hers.'],
        ['You', 'Then help me find the surviving witness and the signed order. You can give testimony, or let your signature speak for you.'],
      ], () => { sway(3); given('She considers the window for a long moment, then the pass, then you. “I was looking at the view.”'); }) },
      later,
    ]);
  }
  function drawer() {
    if (keyHeld('span')) return box('The drawer', 'Empty', 'Nothing else worth taking.');
    if (commandWatch?.level > .15) return box('The drawer', 'A cabinet of passes', 'Not while someone is looking.');
    remember('pass_stolen'); give('span'); audio.sfx('pickup'); toast('You take a bridge pass from the drawer. The post on the bridge will not have been told', 'info');
  }
  floor('standing-command', {
    build: B => { if (!fact('done')) B.seat('keep', 'spire_corvane', -12.4, -8, Math.PI / 2); B.seat('clerk', 'spire_clerk', 6, -12.3, 0); },
    guards: () => (keyHeld('span') ? null : [{ path: [[6.5, 4], [12, 4], [12, -4], [6.5, -4]], pause: 2.4 }]),
    wrong: (x, z) => x > 4 && z > 5,
    watch: w => { commandWatch = w; },
  });

  // ---------------- the skybridge: the Vigil post
  let bridgeWatch = null;
  const through = () => { give('vigil'); remember('gate_open'); openGate(floorRoom(), 'bridge'); };
  function post() {
    if (keyHeld('vigil')) return openGate(floorRoom(), 'bridge');
    const who = ['Post officer', 'Directorate of Vigil'];
    box(...who, 'A voice from behind the bars. “Pass, and the reply to the desk’s word. Standing is…”', [
      { t: '“Assessed, not requested.”', off: !keyHeld('span'), note: keyHeld('span') ? undefined : 'You have no bridge pass', f: () => { through(); box(...who, '“In you come. Wipe your feet, they listen to everything, even mud.”'); } },
      { t: '“…a privilege.”', off: !keyHeld('span'), f: () => { box(...who, '“Wrong.” He reaches for the bell.'); bridgeWatch?.alarm(); } },
      { t: 'Your relief is here. Open up and go home.', ...gated({ skill: ['sway', 1] }), f: () => { through(); box(...who, '“About time.” The bars go up.'); } },
      later,
    ]);
  }
  function splice() {
    if (keyHeld('vigil')) return;
    if (bridgeWatch?.level > .1) return box('Gate panel', 'Vigil side of the bridge', 'Not while someone is looking.');
    through(); audio.sfx('ui'); toast('You cross two wires the builders left uncovered. The bars lift without a sound', 'good');
  }
  floor('span', {
    build: B => { if (!fact('done')) B.seat('guard', 'spire_officer', -34.5, 2.2, Math.PI / 2, { sit: false }); },
    enter: rm => { if (keyHeld('vigil')) openGate(rm, 'bridge'); },
    guards: () => (keyHeld('vigil') ? null : [{ path: [[18, -1.4], [-21, -1.4], [-21, 1.4], [18, 1.4]], pause: 1.8 }]),
    wrong: x => (fact('pass_given') ? false : x < -6 || !keyHeld('span')),
    watch: w => { bridgeWatch = w; },
    tick: (rm, dt, w) => { if (w?.tripped && !keyHeld('vigil') && !w.up) { through(); toast('The post’s own key opens the bars', 'good'); } },
  });

  // ---------------- the Vigil floors
  const SPOOLS = [
    ['spool_a', 'spool1', 'Play the Warden’s memo', 'Spool 8-12 · the Warden', 'Warden’s memo: Keel’s inquiry has been suppressed. Corvane is to certify the Dry Night register at the next watch. Keep the witness index separate from the public ration schedule.'],
    ['spool_b', 'spool2', 'Play the questioning', 'Spool 8-19 · holding floor', 'Interrogation of Pell Ambry: ’Neris taught me to check a document against the people it describes. My mother was a witness, not an exile. If you want his copy, ask where you put his appeal.’ The officer orders him held in cell three.'],
    ['spool_c', 'spool3', 'Play the dictation', 'Spool 8-23 · the Warden', 'Final dictation: Vault access word Cistern. The Warden will certify the witness index with the Dry Night schedule at next watch. Keel’s original appeal is attached as excluded evidence. The recording proves the pending deletion was intentional.'],
  ];
  floor('vigil-atrium', { talk: { night_desk: () => box('Night desk', 'Directorate of Vigil', fact('done') ? 'The Warden’s office is closed to enquiries. So is the question.' : 'State your name clearly. It will be kept.') } });
  floor('vigil-listening', {
    guards: () => (keyHeld('vault') ? null : [{ path: [[6, -9], [6, 9]], pause: 2 }, { path: [[2, -2.6], [8, -2.6]], pause: 3 }]),
    tick: () => { if (onOp() && fact('spool_c') && !keyHeld('vault')) { give('vault'); toast('The vault lift asks for a word. You have it: Cistern', 'good'); } },
  });
  let cellPell = null;
  function freePell(all) {
    const rm = floorRoom(); if (!rm) return;
    for (let i = 1; i <= 5; i++) if (all || i === 3) openGate(rm, 'cell' + i);
    codex('spire_pell_ambry'); remember('informant_freed'); remember('informant_met'); audio.sfx('ui');
    converse([['Pell Ambry', 'Marr found my mother’s file, didn’t she? Neris said I deserved to know what happened to her, but not at the cost of the people she protected. I can authenticate the register and take my copy to Quellan. You get the signed order; I’ll find my way out through the service shaft.', 'Go.']],
      () => { if (cellPell) { cellPell.userData.gone = true; cellPell.visible = false; } toast('Pell is gone into the service shaft', 'good'); });
    sway(all ? 2 : 4); stands([['kindling', all ? 6 : 3]]);
  }
  function board() {
    if (fact('informant_freed')) return box('Officer’s board', 'Holding floor', 'Cell three reads EMPTY.');
    box('Officer’s board', 'Holding floor', 'Five lamps, five latches. Under lamp three, in grease pencil: AMBRY, P. TEA.', [
      { t: 'Open cell three', f: () => freePell(false) },
      { t: 'Open every cell', note: 'The whole floor will hear', f: () => { freePell(true); cellWatch?.alarm(); } },
      { t: 'Leave the latches as they are', f: () => { codex('spire_pell_ambry'); remember('informant_met'); box('Pell Ambry', 'Through the bars of cell three', 'I understand. Take the signed register to Quellan. Tell him my testimony is still here, and that my mother’s name is not a reason to turn her neighbours into targets.'); } },
    ]);
  }
  let cellWatch = null;
  floor('vigil-cells', {
    build: B => { if (!fact('informant_freed')) B.seat('regular', 'spire_pell', -.0, -13.4, 0); },
    enter: rm => { cellPell = rm.rigs?.find(r => r.s.look === 'spire_pell')?.g || null; if (fact('informant_freed')) openGate(rm, 'cell3'); },
    guards: () => (fact('informant_met') ? null : [{ path: [[-9, -4], [9, -4]], pause: 2.6 }, { path: [[8.5, 8], [1, 8]], pause: 3 }]),
    watch: w => { cellWatch = w; },
  });

  // ---------------- the vault: the Warden and the schedule
  const taken = (how, line) => { remember(how); remember('ledger'); if (!fact('alarm')) remember('quiet_in'); audio.sfx('pickup'); if (line) box('Warden Drummond', 'Directorate of Vigil', line); toast('You have the Dry Night schedule', 'good'); };
  function warden(fight) {
    const who = ['Warden Drummond', 'Directorate of Vigil'];
    if (fact('ledger')) return box(...who, 'You have it. Go, while I decide what I saw.');
    const choice = () => box(...who, 'The schedule and witness register are joined by the Warden’s signature. The order can be challenged without exposing every witness, but only if the other side accepts the evidence as genuine.', [
      { t: 'Warn every household and publish the authenticated order, not the witness list.', note: 'Public evidence; witness identities protected', f: () => { sway(5); taken('warden_exposed', '“You will be hunted for this. So will they, for knowing.”'); } },
      { t: 'Demand a ninety-day stay in writing, and 1,800 cr for relocation.', note: 'Temporary safety; the Directorate retains power', f: () => { sway(-4); G.credits += 1800; taken('warden_traded', '“Ninety days. In writing, under my name. You have learned to price things; this office may want you again.”'); } },
      { t: 'Rewrite the register under the assessor’s seal: restore every household’s standing.', off: !sealed(), note: sealed() ? 'Quiet legal protection, no public accountability' : 'You need the seal', f: () => { sway(2); taken('warden_altered', 'She reads your work twice. “This is correctly sealed. I shall have to obey it.”'); } },
      { t: 'Countersign the exemption yourself, Warden.', ...gated({ skill: ['sway', 2] }), f: () => { sway(3); taken('warden_altered', '“I shall countersign the exemption. How sensible of me.”'); } },
      { t: 'Seize the authenticated original and evacuate with it.', note: 'She will call her own', f: () => { sway(-6); box(...who, '“Guards.”'); fight(); } },
    ]);
    converse([
      ['Warden Drummond', 'Cistern. That word belonged to an investigation that was declared closed when its investigator died. I see you have reopened it. The only question is whether you intend to leave this building as a witness or as a fugitive.'],
      ['Warden Drummond', 'The public will see a ration adjustment. The Directorate will see an index of everyone who hid its wanted petitioners. My superiors call that security. If you publish the whole index, you will supply them with witnesses they could not find themselves.'],
      ['Warden Drummond', `${HOUSEHOLDS} households. Keel thought the truth was indivisible. His apprentice thinks people have a right to decide how their names are used. You have the authentic schedule in front of you. Decide which truth you want to carry out.`],
    ], choice);
  }
  let guardians = [];
  addScene('vigil-vault', {
    id: 'spires', when: peopled,
    build: (B, T) => {
      if (fact('warden_exposed') || fact('warden_broken')) return;
      B.seat('keep', 'spire_drummond', 8, 2, -Math.PI / 2);
    },
    tick(rm) {
      if (guardians.length && guardians.every(e => !e.alive)) { guardians = []; taken('warden_broken'); toast('The schedule was in her desk after all'); }
    },
    leave() { if (guardians.length) removeEnts(guardians); guardians = []; },
  });
  const fightWarden = () => {
    const rm = floorRoom(); if (!rm || guardians.length) return; setFact('alarm');
    guardians = spawnTroops(['officer', 'bulwark', 'trooper', 'trooper'], 'dominion', [[-9, -4], [-9, 4], [-3, 10], [-3, -5]].map(([x, z]) => ({ x: rm.x + x, y: rm.y, z: rm.z + z })), { alert: true });
    for (const e of guardians) e.angry = true;
  };

  // ------------------------------------------------------------ the operation
  const quellanSays = () => ({
    warden_exposed: ['Envoy Quellan', `Marr printed the authenticated order without publishing the witness index. ${HOUSEHOLDS} households know when to petition together. The Assembly can see the signature now; the Directorate cannot explain the missing records away.`, 'They should have it.'],
    warden_traded: ['Envoy Quellan', 'Ninety days under the Warden’s own signature, and some money to move the most vulnerable witnesses. It protects them for a season, not forever. We still have to find a way to make the evidence public without exposing them.', 'Use it well.'],
    warden_altered: ['Envoy Quellan', 'The corrected record restores their standing. They can work, travel and petition again. The Directorate will take credit for the correction, but we have kept the original evidence for a later inquiry.', 'Let them.'],
    warden_broken: ['Envoy Quellan', 'The signed original survives. We can dispute the order, and the witness names are still ours to protect. The watch knows someone broke into the vault. Marr will have to move her sources before she publishes.', 'Let’s get the witnesses clear.'],
  })[ending() || 'warden_altered'];

  const steps = () => [
    ops.parley('Find Ysolde Marr on the Standing Spire concourse', 'standing-concourse', 'contact', { cp: true, label: 'Sit with the woman at the quiet table', open: () => contact(), done: () => fact('met_contact') }),
    ops.parley('Get a visitor’s standing from the desk in reception', 'standing-lobby', 'desk', { cp: true, label: 'Give your business', open: () => desk(), done: () => keyHeld('visitor') }),
    ops.investigate('Search the Registry of Standing', 'standing-registry', FINDS.map(([, spot, label, title, text]) => ({ spot, label, f: () => box(title, 'Registry of Standing', text, [{ t: 'Put it back' }]) })),
      { cp: true, got: i => fact(FINDS[i][0]), keep: i => remember(FINDS[i][0]) }),
    ops.at('Get the assessor’s seal', 'standing-registry', [
      { spot: 'assessor', label: 'Wake Assessor Vale', f: assessor },
      { spot: 'seal', label: 'Lift the seal off the desk', show: () => !sealed(), f: lift_seal },
    ], () => sealed(), { cp: true }),
    ops.at('Get past the security hall to the Prefect’s lift', 'standing-check', [
      { spot: 'arch', label: 'Present the seal at the arch', show: () => !fact('gate_open'), f: () => arch() },
      { spot: 'console', label: 'Use the watch console', show: () => !fact('gate_open'), f: console_ },
      { spot: 'decoy', label: 'Ask your companion to draw the watch off', show: () => !!crew().who && !!hall && !hall.tripped, f: distract },
    ], () => keyHeld('command'), { cp: true, aim: () => (fact('gate_open') ? 'prefect_lift' : 'arch') }),
    ops.at('Get a bridge pass on the Prefect’s floor', 'standing-command', [
      { spot: 'prefect', label: 'Speak to the Prefect', f: prefect },
      { spot: 'drawer', label: 'Search the pass drawer', show: () => !keyHeld('span'), f: drawer },
    ], () => keyHeld('span'), { cp: true }),
    ops.at('Cross the skybridge into the Vigil Spire', 'span', [
      { spot: 'gate', label: 'Answer the post', show: () => !keyHeld('vigil'), f: post },
      { spot: 'panel', label: 'Splice the gate panel', show: () => !keyHeld('vigil'), f: splice },
    ], () => keyHeld('vigil'), { cp: true }),
    ops.investigate('Find out how the vault is opened on the listening floor', 'vigil-listening', SPOOLS.map(([, spot, label, title, text]) => ({ spot, label, f: () => box(title, 'The listening floor', text, [{ t: 'Stop the spool' }]) })),
      { cp: true, got: i => fact(SPOOLS[i][0]), keep: i => remember(SPOOLS[i][0]) }),
    ops.rescue('Holding floor: find Pell Ambry', 'vigil-cells', 'board', { cp: true, label: 'Use the officer’s board', open: () => board(), done: () => fact('informant_met') }),
    ops.parley('Confront the Warden and take the schedule', 'vigil-vault', 'warden_front', { cp: true, label: 'Face the Warden', open: () => warden(fightWarden), done: () => fact('ledger') }),
    ops.board('Take the lift to the Vigil roof and hold it for your ship', 'vigil', { troops: ['trooper', 'trooper'] }),
    ops.clearAway('Get clear of the Spires', 'vigil'),
    step('Take the schedule to Envoy Quellan', { cp: true, talk: 'quellan', marker: () => npcMark('quellan'), onTalk: s => converse([quellanSays(), ['Envoy Quellan', fact('informant_freed') ? 'Pell arrived before you did. His testimony and your original agree. Marr can now write about the order without printing a witness list.' : 'We have the signature but Pell remains in custody. Marr will not publish his identity. The evidence is real, but a living witness is still missing.'],
      ['Envoy Quellan', 'Keel’s final request is fulfilled. We can keep the witnesses’ names out of the public record and still make the order known. The Directorate will remember who came looking; our work is not finished.', 'I’ll be around.']], () => { s.done = true; }) }),
  ];

  const operation = () => ({
    title: 'The Spires of Dominion', reward: 2600, xp: XP.chapter,
    desc: 'A slain lower-terrace investigator’s final request draws you into two Dominion towers. Find a correspondent and the missing courier, establish what happened to a witness network, recover its signed register, and decide whether to expose, bargain, change or seize the order. Leave the city district with the evidence and return to Quellan.',
    bonus: () => (fact('quiet_in') ? 600 : 0),
    steps,
    win() {
      remember('extracted'); setFact('done'); for (const k of KEYS) grantKey(k);
      codex('standing_spire'); codex('vigil_spire'); codex('ilex_drummond');
      const by = { warden_exposed: [['kindling', 10], ['traders', 6], ['dominion', -8]], warden_traded: [['dominion', 8], ['traders', 2], ['kindling', -5]], warden_altered: [['traders', 6], ['syndicate', 3], ['kindling', 4]], warden_broken: [['kindling', 8], ['dominion', -12]] };
      stands(by[ending()] || by.warden_altered);
      note(`The Spires of Dominion: ${{ warden_exposed: 'the authenticated Dry Night order was published with witness names withheld', warden_traded: 'a signed ninety-day stay was secured while witnesses relocated', warden_altered: 'the order was quietly rewritten to restore civic standing', warden_broken: 'the authenticated register was seized and a witness-protection response followed' }[ending()] || 'the schedule was recovered'}.`);
      save();
    },
  });

  // ------------------------------------------------------------ later work in the same two buildings, from the same hooks
  const WORK = [
    ['A household file', 'Quellan needs one household’s file copied out of the Registry before it is reassessed.', () => [
      ops.investigate('Copy the household file in the Registry', 'standing-registry', [{ spot: 'file2', label: 'Copy the file', f: () => toast('Copied, every page', 'good') }], { cp: true })]],
    ['Trouble on the concourse', 'A Directorate squad means to clear the concourse of petitioners. Somebody should be in the way.', () => [
      ops.defend('Hold the Standing Spire concourse', 'standing-concourse', ['lift:standing', 'booth'], ['trooper', 'baton', 'trooper'], { cp: true, waves: 2 })]],
    ['A collector in the vault', 'The Directorate has a new collector of arrears. He works late, in the old Warden’s room.', () => [
      ops.eliminate('Deal with the collector in the Vigil vault', 'vigil-vault', ['warden_front', 'safe'], ['officer', 'bulwark'], { cp: true })]],
    ['Tea for the Prefect', 'Bring culvert tea from the concourse, or use a portion already in your pack, and leave it where the Prefect will know who sent it.', () => [
      ops.trade('Acquire culvert tea', 'standing-concourse', 'counter', { cp: true, label: 'Buy tea at the Grey Cup', merchant: 's_nine_bells', item: 'culvert_tea' }),
      ops.at('Leave the tea on the Prefect’s table', 'standing-command', [{ spot: 'holo', label: 'Leave the tea', f: s => { if (s.done) return; if (!takeItem('culvert_tea',1)) return toast('Bring culvert tea from the Grey Cup first.'); s.done = true; } }], s => s.done, { cp: true })]],
    ['An ear on the listeners', 'Quellan would like to know the listening floor is still listening to the wrong things.', () => [
      ops.infiltrate('Stand where the duty officer sits', 'vigil-listening', 'duty', { cp: true, r: 2 })]],
  ];
  const shift = r => {
    const [title, desc, work] = WORK[Math.floor(r() * WORK.length)];
    return { title: `Spire work: ${title}`, reward: 700, desc, steps: () => [...work(), step('Report to Envoy Quellan', { cp: true, talk: 'quellan', marker: () => npcMark('quellan'), onTalk: s => converse([['Envoy Quellan', 'Done, and nobody the wiser. Or somebody, and nobody saying.', 'Until next time.']], () => { s.done = true; }) })], win: () => { countShift(); save(); } };
  };

  function offer() {
    converse([
      ['Envoy Quellan', 'Neris Keel investigated missing witnesses in the lower terraces. The Directorate closed his file last night. A courier brought his final message to my office before the watch found him. He wanted the investigation finished, not avenged.'],
      ['Envoy Quellan', 'Keel believed the ration order called Dry Night hid a second operation: the seizure of records belonging to people who had concealed witnesses. If the authentic order disappears, those people cease to have a legal voice. An undercover correspondent traced it to these two towers.'],
      ['Envoy Quellan', 'She was supposed to meet Keel’s apprentice, Pell Ambry. Neither Keel nor Pell made it to the meeting. I can get a warning into the lower terraces, but not a credible one without evidence and a witness. Your name is not in Keel’s file. Will you finish his last assignment?'],
    ], () => box('Envoy Quellan', 'Legation of the dry worlds', 'Find Ysolde Marr at the quiet table by the south glass of the Standing Spire. She knows the trail through the records. Recover what is real, free Pell if you can, and bring the evidence back. You will choose what we do with it.', [
      { t: 'I’ll find her.', f: () => { codex('spire_neris_keel'); setFact('offered'); startJob('spire_op'); } }, { t: 'Not today.' },
    ]));
  }
  const DONE = { warden_exposed: 'Jars on every sill in the lower terraces. I count them on my way to be kept waiting.', warden_traded: 'Ninety days, and I have spent nine of them.', warden_altered: 'The households drink. The Directorate takes credit. I take tea.', warden_broken: 'There are rumours of more inspections in the Spires. Marr is looking for safer places to meet her sources.' };

  return {
    jobs: { spire_op: operation, spire_shift: shift },
    deeds: { spire_op: [4], spire_shift: [0, ['traders', 2]] },
    greet: id => (id !== 'quellan' ? null : onOp() ? 'Tall building, thin walls. Say nothing there you would not say to Vigil.' : fact('done') ? DONE[ending()] || null : null),
    services(id, busy) {
      if (id !== 'quellan' || G.story < 1) return []; // a ship is needed to get off that roof
      const why = busy ? { off: true, note: 'Finish your current job first' } : {};
      if (!fact('done')) return [{ t: 'The Spires: what keeps you awake at night?', ...why, f: offer }];
      return [{ t: 'Spire work', note: shifts() ? `${shifts()} done` : 'Work in the two towers', ...why, f: () => startJob('spire_shift') }];
    },
  };
}
