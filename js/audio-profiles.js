import { orbitFor, surfaceFor } from './universe.js';

// Level, tonal partials [Hz, gain], filtered noise [Hz, Q, gain, LFO Hz, depth],
// and occasional procedural detail. These are mix targets, independent of player settings.
export const SOUND_PROFILES = {
  city: { level: .49, tones: [[52,.18],[78.5,.06]], noise: [[650,.65,.12,.09,.065]], accents: ['transitPass','streetSignal'], every: [9,19] },
  market: { level: .46, tones: [[75,.07]], noise: [[810,.5,.18,.21,.065],[1830,.8,.045,.34,.03]], accents: ['streetSignal','servoShift'], every: [8,17] },
  foundry: { level: .48, tones: [[44,.26],[87,.11]], noise: [[240,1.4,.12,.14,.065]], accents: ['servoShift','yardStrike'], every: [9,21] },
  underworld: { level: .49, tones: [[41,.27],[61.7,.11],[82.4,.05]], noise: [[1900,1.6,.09,.11,.045],[310,8,.012,.07,.01]], accents: ['drip','yardStrike'], every: [9,20] },
  kharuun: { level: .45, tones: [], noise: [[415,.58,.23,.045,.13],[2450,.55,.032,.15,.022]], accents: ['dustGust'], every: [13,26] },
  extraction: { level: .44, tones: [[46,.15],[67,.075]], noise: [[430,.64,.19,.052,.11]], accents: ['yardStrike','dustGust'], every: [8,21] },
  elyndra: { level: .48, tones: [], noise: [[205,.6,.27,.14,.14],[1580,.75,.08,.14,.06]], accents: ['shoreBreak','beaconPing'], every: [10,24] },
  volcanic: { level: .42, tones: [[37,.15]], noise: [[175,.8,.24,.088,.14],[760,1.3,.055,.17,.04]], accents: ['shoreBreak','rockThermal'], every: [13,26] },
  observatory: { level: .4, tones: [[102,.042]], noise: [[450,.78,.13,.1,.085],[1310,1.5,.028,.05,.02]], accents: ['beaconPing','fieldCall'], every: [12,27] },
  chandra: { level: .46, tones: [], noise: [[870,.55,.14,.07,.085],[2300,.63,.041,.17,.03]], accents: ['fieldCall','civicWater'], every: [10,23] },
  academy: { level: .40, tones: [[98,.055]], noise: [[960,.8,.10,.11,.065]], accents: ['civicWater','ceremonyBell'], every: [11,24] },
  habes: { level: .43, tones: [[57,.10],[114,.038]], noise: [[1250,.95,.075,.085,.05],[450,.58,.11,.15,.08]], accents: ['civicWater','ceremonyBell'], every: [12,25] },
  palace: { level: .4, tones: [[71,.14],[139,.047]], noise: [[740,1.2,.067,.06,.035]], accents: ['ceremonyBell','streetSignal'], every: [13,26] },
  waterfall: { level: .41, tones: [], noise: [[340,.57,.25,.13,.07],[1370,.65,.13,.21,.075]], accents: ['civicWater','fieldCall'], every: [13,24] },
  space: { level: .38, tones: [[36,.24],[54,.11],[72,.04]], noise: [[480,.65,.04,.1,.025]], accents: ['beaconPing'], every: [16,32] },
  capital: { level: .49, tones: [[39,.27],[58.4,.12],[82,.052]], noise: [[222,1.3,.12,.085,.052]], accents: ['servoShift','drivePass'], every: [12,28] },
  freighter: { level: .45, tones: [[48,.28],[95,.10]], noise: [[310,.95,.14,.19,.063]], accents: ['servoShift','yardStrike'], every: [9,23] },
  small: { level: .42, tones: [[72,.16],[143,.055]], noise: [[670,.85,.10,.18,.051]], accents: ['beaconPing'], every: [17,32] },
  interior: { level: .41, tones: [[110,.15],[220.5,.05]], noise: [[320,2,.12,.15,.06]], accents: ['servoShift'], every: [12,24] },
  command: { level: .41, tones: [[56,.14],[107,.045]], noise: [[480,1.6,.10,.12,.05]], accents: ['deckChime','beaconPing'], every: [10,26] },
  hangar: { level: .46, tones: [[48,.17],[103,.04]], noise: [[350,.72,.13,.19,.07],[1750,1.4,.024,.13,.019]], accents: ['servoShift','deckChime'], every: [7,19] },
  engineering: { level: .48, tones: [[62,.26],[95,.15],[125,.055]], noise: [[370,1.5,.14,.115,.08]], accents: ['servoShift','yardStrike'], every: [8,17] },
  quarters: { level: .34, tones: [[64,.12]], noise: [[310,.85,.07,.05,.04]], accents: [], every: [20,30] },
  station: { level: .42, tones: [[60,.15],[120,.052]], noise: [[910,.9,.11,.15,.065]], accents: ['deckChime','streetSignal'], every: [11,25] },
  docking: { level: .42, tones: [[52,.19],[118,.055]], noise: [[340,.85,.13,.12,.076]], accents: ['dock','servoShift'], every: [10,24] },
  descent: { level: .40, tones: [[38,.16]], noise: [[220,.6,.28,.17,.12],[1200,.76,.12,.3,.055]], accents: [], every: [15,30] },
};

// The shipped worlds. A new planet declares its own: sound: { bed, places: { placeId: bed } }.
const ZONES = {
  city: 'city', kharuun: 'kharuun', elyndra: 'elyndra', chandra: 'chandra', habes: 'habes',
  space: 'space', 'kharuun-orbit': 'space', 'elyndra-orbit': 'space', 'chandra-orbit': 'space', 'habes-orbit': 'space',
};
const PLACES = {
  city: { glass: 'market', foundry: 'foundry', anchorage: 'docking' },
  kharuun: { irongrave: 'extraction', ashwater: 'docking' },
  elyndra: { crownwater: 'elyndra', 'skyroot-highlands': 'observatory', 'silent-basin': 'volcanic' },
  chandra: { 'chandra-votive': 'academy', 'chandra-lakecrest': 'chandra' },
  habes: { glassmere: 'palace', silverfall: 'waterfall', 'tessivar-quay': 'market' },
};
const ORBITAL_PLACES = {
  zenith: 'station', spindle: 'station', cinder: 'station',
  meridian: 'capital', patience: 'capital', vigil: 'capital', censure: 'capital',
};
const ROOMS = new Set(['command','hangar','engineering','quarters','station','docking','interior']);
const VESSELS = new Set(['capital','freighter','small']);
const own = (obj, id) => obj && Object.hasOwn(obj, id) ? obj[id] : undefined;
const zoneBed = zone => own(ZONES,zone) ?? surfaceFor(zone)?.sound?.bed ?? (orbitFor(zone) ? 'space' : undefined);

export function environmentProfile({ zone, place, mode, room, vessel, phase, underground } = {}) {
  if (ROOMS.has(room)) return room;
  if (phase === 'descent' || phase === 'launch') return 'descent';
  if (underground) return 'underworld';
  const base = zoneBed(zone);
  if (base === 'space') {
    if (mode === 'foot') return own(ORBITAL_PLACES, place) ?? (VESSELS.has(vessel) ? vessel : 'space');
    return VESSELS.has(vessel) ? vessel : 'space';
  }
  if (mode === 'fly' && VESSELS.has(vessel)) return vessel;
  return own(own(PLACES, zone) ?? surfaceFor(zone)?.sound?.places, place) ?? base ?? 'off';
}

export function ambienceProfile(kind) {
  return zoneBed(kind) ?? (Object.hasOwn(SOUND_PROFILES, kind) ? kind : 'off');
}
