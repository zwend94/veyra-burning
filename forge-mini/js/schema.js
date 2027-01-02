// Forge Mini draft: the flat shape a small model writes. toCharacter() turns a
// draft into the shared character definition (js/content-character.js), and
// toLook() runs that through the shared characterToLook, so the game's people.js
// draws it. Wardrobe ids are the game's own ITEMS ids. No second character system.
import { validateCharacter, characterToLook } from '../../js/content-character.js';
export const FORMAT = 'veyra-forge-draft', VERSION = 2;
export const SPECIES = ['human', 'horned', 'crested', 'finned', 'automaton'];
export const HATS = ['none', 'hood', 'cap', 'goggles', 'band', 'brim'];
export const ACCENTS = ['none', 'scarf', 'sash', 'vest', 'apron', 'poncho'];
// Apparel only: weapons and blade parts stay with the player's own systems.
export const APPAREL = ['head', 'visor', 'neck', 'coat', 'hands', 'legs', 'boots', 'back'];
export const MAX_WORN = 3;
// Factions from the shared base content; the catalog passes the live list.
export const BASE_FACTIONS = ['kindling', 'dominion', 'syndicate', 'traders'];
// Named colours, taken from the cast in js/people.js, so a small model picks
// from the game's own palette instead of inventing hex codes. Hex still works.
const CAST_SKIN = { human: [0xe2bfa4, 0xd8a47c, 0xc48a64, 0xa9714f, 0x875a3c, 0x6b4030], horned: [0xc08a58, 0xb8785a, 0x9c5a44, 0x8a5a48, 0x7d5648, 0x7d5648],
  crested: [0x8fb0a0, 0xa59a86, 0x8fa494, 0x8d9478, 0x7e8f86, 0x9c8468], finned: [0x8a9ab8, 0x9a8fb0, 0x6f98a0, 0x5f8f86, 0x5b7fa0, 0x5b7fa0], automaton: [0xc8bfa4, 0xc8bfa4, 0xb3aa96, 0xb3aa96, 0xb3aa96, 0xb3aa96] };
export const SKIN_TONES = ['pale', 'light', 'tan', 'brown', 'deep', 'dark'];
export const HAIR_COLORS = { black: 0x14131a, 'dark-brown': 0x2a1c12, brown: 0x6a4426, auburn: 0x9a3f22, grey: 0x8d8882, silver: 0xc9c6c0 };
export const CLOTH = { charcoal: 0x2b2b35, black: 0x1f2028, slate: 0x3a4a5a, 'steel-blue': 0x44606a, teal: 0x2b6e73, 'sea-green': 0x3f8a7a, sage: 0x4a6e68, olive: 0x6f7a46, khaki: 0x7a6a52, sand: 0xb7a58a, bone: 0xe8dcc0, ochre: 0xd9a441,
  amber: 0xc98a3a, 'burnt-orange': 0xc4562a, rust: 0x8a4a32, oxblood: 0x6b1f24, plum: 0x6a3a48, violet: 0x45217a, 'lavender-grey': 0x8f8aa0, brown: 0x5c4a36, mist: 0xd8d2c4 };
const named = (k, v) => k === 'skin' ? SKIN_TONES.includes(v) : k === 'hair' ? Object.hasOwn(HAIR_COLORS, v) : Object.hasOwn(CLOTH, v);
const okColor = (k, v) => typeof v === 'string' && (COLOR.test(v) || named(k, v));
// #rrggbb for a colour field, whichever way it was written.
export function colorOf(k, v, species = 'human') {
  if (typeof v !== 'string') return undefined;
  if (COLOR.test(v)) return v.toLowerCase();
  if (k === 'skin') return SKIN_TONES.includes(v) ? hexColor(CAST_SKIN[species]?.[SKIN_TONES.indexOf(v)] ?? CAST_SKIN.human[2]) : undefined;
  if (k === 'hair') return Object.hasOwn(HAIR_COLORS, v) ? hexColor(HAIR_COLORS[v]) : undefined;
  return Object.hasOwn(CLOTH, v) ? hexColor(CLOTH[v]) : undefined;
}
const RANGE = { height: [1.45, 2.05], build: [0.85, 1.25], hairStyle: [-1, 4] };
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => +(a + i * d).toFixed(2));
const FLAGS = ['robe', 'tails', 'pouches', 'beard', 'stern'];
const COLOR = /^#[0-9a-fA-F]{6}$/, ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
// Names from established franchises. Generated people must be original.
const PROTECTED = /\b(skywalker|vader|solo|organa|kenobi|antilles|horn|celchu|darklighter|loor|thrawn|pellaeon|isard|zsinj|palpatine|sidious|yoda|chewbacca|lando|calrissian|fett|jade|piett|tarkin|ackbar|mothma|wedge|corran|tycho|kell|tainer|janson|hobbie|klivian|wraith|rogue)\b/i;

export const hexColor = n => '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
const int = s => parseInt(s.slice(1), 16);

// JSON schema for one definition. `items` maps each apparel slot to its ids, so
// constrained decoding can only pick wardrobe the game has.
export function definitionSchema(items = {}, factions = BASE_FACTIONS) {
  const cloth = { type: 'string', enum: Object.keys(CLOTH) };
  const wardrobe = Object.fromEntries(APPAREL.map(s => [s, { type: 'string', enum: ['none', ...(items[s] || [])] }]));
  return {
    type: 'object', additionalProperties: false,
    required: ['id', 'name', 'role', 'faction', 'look', 'wardrobe', 'lines'],
    properties: {
      id: { type: 'string', pattern: '^[a-z][a-z0-9]*(-[a-z0-9]+)*$', maxLength: 40 }, // plain group: grammar converters reject (?:
      name: { type: 'string', minLength: 2, maxLength: 40 },
      role: { type: 'string', minLength: 2, maxLength: 40 },
      faction: { type: 'string', enum: ['none', ...factions] },
      look: {
        type: 'object', additionalProperties: false,
        required: ['species', 'skin', 'hair', 'hairStyle', 'coat', 'coat2', 'trousers', 'hat', 'accent', 'height', 'build'],
        properties: {
          species: { type: 'string', enum: SPECIES }, skin: { type: 'string', enum: SKIN_TONES }, hair: { type: 'string', enum: Object.keys(HAIR_COLORS) }, hairStyle: { type: 'integer', minimum: -1, maximum: 4 },
          coat: cloth, coat2: cloth, trousers: cloth, hat: { type: 'string', enum: HATS }, hatColor: cloth,
          accent: { type: 'string', enum: ACCENTS }, accentColor: cloth,
          // Listed steps, not min and max: grammar-constrained decoders hold a model to a list but not to a range.
          height: { type: 'number', enum: steps(...RANGE.height, 0.05) },
          build: { type: 'number', enum: steps(...RANGE.build, 0.05) },
          ...Object.fromEntries(FLAGS.map(f => [f, { type: 'boolean' }])),
        },
      },
      wardrobe: { type: 'object', additionalProperties: false, required: APPAREL, properties: wardrobe },
      lines: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string', minLength: 2, maxLength: 120 } },
    },
  };
}

// The shared character definition for a draft.
export function toCharacter(d) {
  const l = d.look, c = k => colorOf(k, l[k], l.species), colors = { coat: c('coat'), coat2: c('coat2'), trousers: c('trousers') };
  if (l.accent && l.accent !== 'none') colors[l.accent] = c('accentColor') || colors.coat2;
  if (l.hat && l.hat !== 'none' && l.hatColor) colors.hatColor = c('hatColor');
  const parts = Object.fromEntries(['robe', 'tails', 'pouches'].filter(f => l[f]).map(f => [f, true]));
  const face = { skin: c('skin'), hair: c('hair'), hairStyle: l.hairStyle };
  for (const f of ['beard', 'stern']) if (l[f]) face[f] = true;
  const identity = { name: d.name, role: d.role };
  if (d.faction && d.faction !== 'none') identity.faction = 'faction:' + d.faction;
  return { identity, body: { species: l.species, height: l.height, build: l.build }, face, wardrobe: { colors, ...(Object.keys(parts).length && { parts }), ...(l.hat && l.hat !== 'none' && { hat: l.hat }) } };
}

// Game look object for people.js makePerson(), through the shared converter.
export const toLook = d => characterToLook(toCharacter(d));

// The reverse, so existing cast looks can seed or be compared with new people.
export function fromLook(id, look, extra = {}) {
  const accent = ACCENTS.find(a => a !== 'none' && look[a] !== undefined) || 'none';
  const c = k => hexColor(look[k] ?? 0x555555);
  const l = { species: look.species || 'human', skin: c('skin'), hair: c('hair'), hairStyle: look.hairStyle ?? 0, coat: c('coat'), coat2: c('coat2'), trousers: c('trousers'),
    hat: HATS.includes(look.hat) ? look.hat : 'none', accent, height: +(look.height ?? 1.8), build: +(look.build ?? 1) };
  if (l.hat !== 'none' && look.hatColor !== undefined) l.hatColor = c('hatColor');
  if (accent !== 'none') l.accentColor = c(accent);
  for (const f of FLAGS) if (look[f]) l[f] = true;
  return { id, name: extra.name || id, role: extra.role || 'resident', faction: extra.faction || 'none', look: l,
    wardrobe: Object.fromEntries(APPAREL.map(s => [s, 'none'])), lines: extra.lines || ['...'] };
}

// Field checks against the schema plus game rules. ctx.items: id -> item; ctx.taken: names already in the game.
export function validateDefinition(def, ctx = {}) {
  const errors = [], err = (path, msg) => errors.push({ path, msg });
  if (!def || typeof def !== 'object') return { ok: false, errors: [{ path: '', msg: 'not an object' }] };
  const str = (p, v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max || err(p, `text of ${min} to ${max} characters`);
  if (!(typeof def.id === 'string' && ID.test(def.id) && def.id.length <= 40)) err('id', 'lower-case words joined by dashes');
  str('name', def.name, 2, 40); str('role', def.role, 2, 40);
  if (typeof def.name === 'string' && PROTECTED.test(def.name)) err('name', 'uses a name from an existing franchise; invent an original one');
  if (typeof def.name === 'string' && ctx.taken?.has(def.name.trim().toLowerCase())) err('name', 'already belongs to a game character');
  const factions = ctx.factions || BASE_FACTIONS;
  if (def.faction !== 'none' && !factions.includes(def.faction)) err('faction', 'none or one of ' + factions.join(', '));
  const l = def.look;
  if (!l || typeof l !== 'object') err('look', 'missing');
  else {
    if (!SPECIES.includes(l.species)) err('look.species', 'one of ' + SPECIES.join(', '));
    const say = k => k === 'skin' ? SKIN_TONES.join(', ') : k === 'hair' ? Object.keys(HAIR_COLORS).join(', ') : 'a cloth colour name';
    for (const k of ['skin', 'hair', 'coat', 'coat2', 'trousers']) if (!okColor(k, l[k])) err('look.' + k, `#rrggbb or ${say(k)}`);
    for (const k of ['hatColor', 'accentColor']) if (l[k] !== undefined && !okColor(k, l[k])) err('look.' + k, `#rrggbb or ${say(k)}`);
    if (!Number.isInteger(l.hairStyle) || l.hairStyle < -1 || l.hairStyle > 4) err('look.hairStyle', 'whole number from -1 to 4');
    if (!HATS.includes(l.hat)) err('look.hat', 'one of ' + HATS.join(', '));
    if (!ACCENTS.includes(l.accent)) err('look.accent', 'one of ' + ACCENTS.join(', '));
    for (const k of ['height', 'build']) { const [a, b] = RANGE[k]; if (typeof l[k] !== 'number' || !(l[k] >= a && l[k] <= b)) err('look.' + k, `number from ${a} to ${b}`); }
    for (const f of FLAGS) if (l[f] !== undefined && typeof l[f] !== 'boolean') err('look.' + f, 'true or false');
    for (const k of Object.keys(l)) if (!['species', 'skin', 'hair', 'hairStyle', 'coat', 'coat2', 'trousers', 'hat', 'hatColor', 'accent', 'accentColor', 'height', 'build', ...FLAGS].includes(k)) err('look.' + k, 'unknown field');
  }
  const w = def.wardrobe;
  if (!w || typeof w !== 'object') err('wardrobe', 'missing');
  else for (const [slot, id] of Object.entries(w)) {
    if (!APPAREL.includes(slot)) { err('wardrobe.' + slot, 'not an apparel slot'); continue; }
    if (id === 'none' || id === null) continue;
    const item = ctx.items?.[id];
    if (!item) err('wardrobe.' + slot, `no game item "${id}"`);
    else if (item.slot !== slot) err('wardrobe.' + slot, `"${id}" is worn on ${item.slot}`);
  }
  // Worn items sit over the body; past three they hide the person's own clothes, and everyone reads alike.
  if (w && typeof w === 'object' && Object.values(w).filter(v => v && v !== 'none').length > MAX_WORN) err('wardrobe', `at most ${MAX_WORN} worn items; set the rest to none`);
  if (!Array.isArray(def.lines) || def.lines.length < 1 || def.lines.length > 3) err('lines', 'one to three lines');
  else def.lines.forEach((t, i) => { if (typeof t !== 'string' || t.length < 2 || t.length > 120) err(`lines.${i}`, 'line of 2 to 120 characters'); else if (/https?:|www\./i.test(t)) err(`lines.${i}`, 'no links'); });
  for (const k of Object.keys(def)) if (!['id', 'name', 'role', 'faction', 'look', 'wardrobe', 'lines'].includes(k)) err(k, 'unknown field');
  // The shared contract has the last word on the converted definition.
  if (!errors.length) for (const p of validateCharacter(toCharacter(def))) err('shared', p);
  return { ok: !errors.length, errors };
}

// Set-level checks: ids and names unique, and no two people who would read as the same figure.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Distance between two #rrggbb colours; under 40 reads as the same cloth.
export const colorDistance = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
const dist = colorDistance;
export function validateSet(defs) {
  const errors = [], seen = new Map(), names = new Map();

  defs.forEach((d, i) => {
    if (seen.has(d.id)) errors.push({ path: `[${i}].id`, msg: `same id as #${seen.get(d.id) + 1}` }); else seen.set(d.id, i);
    const n = String(d.name).trim().toLowerCase(); if (names.has(n)) errors.push({ path: `[${i}].name`, msg: `same name as #${names.get(n) + 1}` }); else names.set(n, i);
    for (let j = 0; j < i; j++) {
      const a = d.look, b = defs[j].look; if (!a || !b) continue;
      const h = (l, k) => colorOf(k, l[k], l.species) || '#000000';
      if (a.species === b.species && a.hat === b.hat && a.accent === b.accent && dist(h(a, 'coat'), h(b, 'coat')) < 40 && dist(h(a, 'coat2'), h(b, 'coat2')) < 40) errors.push({ path: `[${i}].look`, msg: `reads as the same figure as ${defs[j].name}`, clash: defs[j].id });
    }
  });
  return { ok: !errors.length, errors };
}
