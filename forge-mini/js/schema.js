// Forge Mini character definition, version 1.
// A definition is plain JSON. toLook() turns it into the look object that the
// game's own people.js builds, and wardrobe ids are the game's own ITEMS ids, so
// nothing here adds a second character system. Shared-contract owners may
// replace this file with the published character schema; keep the shape below.
export const FORMAT = 'veyra-forge-character', VERSION = 1;
export const SPECIES = ['human', 'horned', 'crested', 'finned', 'automaton'];
export const HATS = ['none', 'hood', 'cap', 'goggles', 'band', 'brim'];
export const ACCENTS = ['none', 'scarf', 'sash', 'vest', 'apron', 'poncho'];
export const DETAIL = ['named', 'crowd'];
// Apparel only: weapons and blade parts stay with the player's own systems.
export const APPAREL = ['head', 'visor', 'neck', 'coat', 'hands', 'legs', 'boots', 'back'];
export const FACTIONS = ['veyra', 'kharuun', 'elyndra', 'chandra', 'habes', 'dominion', 'hush', 'frontier'];
const RANGE = { height: [1.45, 2.05], build: [0.85, 1.25], hairStyle: [-1, 4] };
const FLAGS = ['robe', 'tails', 'pouches', 'beard', 'stern'];
const COLOR = /^#[0-9a-fA-F]{6}$/, ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
// Names from established franchises. Generated people must be original.
const PROTECTED = /\b(skywalker|vader|solo|organa|kenobi|antilles|horn|celchu|darklighter|loor|thrawn|pellaeon|isard|zsinj|palpatine|sidious|yoda|chewbacca|lando|calrissian|fett|jade|piett|tarkin|ackbar|mothma|wedge|corran|tycho|kell|tainer|janson|hobbie|klivian|wraith|rogue)\b/i;

export const hexColor = n => '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
const int = s => parseInt(s.slice(1), 16);

// JSON schema for one definition. `items` maps each apparel slot to its ids, so
// constrained decoding can only pick wardrobe the game has.
export function definitionSchema(items = {}) {
  const color = { type: 'string', pattern: COLOR.source };
  const wardrobe = Object.fromEntries(APPAREL.map(s => [s, { type: 'string', enum: ['none', ...(items[s] || [])] }]));
  return {
    type: 'object', additionalProperties: false,
    required: ['id', 'name', 'role', 'faction', 'look', 'wardrobe', 'lines'],
    properties: {
      id: { type: 'string', pattern: ID.source, maxLength: 40 },
      name: { type: 'string', minLength: 2, maxLength: 40 },
      role: { type: 'string', minLength: 2, maxLength: 40 },
      faction: { type: 'string', enum: FACTIONS },
      detail: { type: 'string', enum: DETAIL },
      look: {
        type: 'object', additionalProperties: false,
        required: ['species', 'skin', 'hair', 'hairStyle', 'coat', 'coat2', 'trousers', 'hat', 'accent', 'height', 'build'],
        properties: {
          species: { type: 'string', enum: SPECIES }, skin: color, hair: color, hairStyle: { type: 'integer', minimum: -1, maximum: 4 },
          coat: color, coat2: color, trousers: color, hat: { type: 'string', enum: HATS }, hatColor: color,
          accent: { type: 'string', enum: ACCENTS }, accentColor: color,
          height: { type: 'number', minimum: RANGE.height[0], maximum: RANGE.height[1] },
          build: { type: 'number', minimum: RANGE.build[0], maximum: RANGE.build[1] },
          ...Object.fromEntries(FLAGS.map(f => [f, { type: 'boolean' }])),
        },
      },
      wardrobe: { type: 'object', additionalProperties: false, required: APPAREL, properties: wardrobe },
      lines: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string', minLength: 2, maxLength: 120 } },
    },
  };
}

// Game look object for people.js makePerson().
export function toLook(def) {
  const l = def.look, look = { species: l.species, skin: int(l.skin), hair: int(l.hair), hairStyle: l.hairStyle, coat: int(l.coat), coat2: int(l.coat2), trousers: int(l.trousers), height: l.height, build: l.build };
  if (l.hat && l.hat !== 'none') { look.hat = l.hat; if (l.hatColor) look.hatColor = int(l.hatColor); }
  if (l.accent && l.accent !== 'none') look[l.accent] = int(l.accentColor || l.coat2);
  for (const f of FLAGS) if (l[f]) look[f] = true;
  if (look.species !== 'human' && !(look.species === 'finned' && look.hairStyle >= 2)) look.hairStyle = -1;
  if (def.detail === 'crowd') look.grunt = true;
  return look;
}

// The reverse, so existing cast looks can seed or be compared with new people.
export function fromLook(id, look, extra = {}) {
  const accent = ACCENTS.find(a => a !== 'none' && look[a] !== undefined) || 'none';
  const c = k => hexColor(look[k] ?? 0x555555);
  const l = { species: look.species || 'human', skin: c('skin'), hair: c('hair'), hairStyle: look.hairStyle ?? 0, coat: c('coat'), coat2: c('coat2'), trousers: c('trousers'),
    hat: HATS.includes(look.hat) ? look.hat : 'none', accent, height: +(look.height ?? 1.8), build: +(look.build ?? 1) };
  if (l.hat !== 'none' && look.hatColor !== undefined) l.hatColor = c('hatColor');
  if (accent !== 'none') l.accentColor = c(accent);
  for (const f of FLAGS) if (look[f]) l[f] = true;
  return { id, name: extra.name || id, role: extra.role || 'resident', faction: extra.faction || 'veyra', detail: look.grunt ? 'crowd' : 'named', look: l,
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
  if (!FACTIONS.includes(def.faction)) err('faction', 'one of ' + FACTIONS.join(', '));
  if (def.detail !== undefined && !DETAIL.includes(def.detail)) err('detail', 'named or crowd');
  const l = def.look;
  if (!l || typeof l !== 'object') err('look', 'missing');
  else {
    if (!SPECIES.includes(l.species)) err('look.species', 'one of ' + SPECIES.join(', '));
    for (const k of ['skin', 'hair', 'coat', 'coat2', 'trousers']) if (!COLOR.test(l[k] ?? '')) err('look.' + k, 'colour as #rrggbb');
    for (const k of ['hatColor', 'accentColor']) if (l[k] !== undefined && !COLOR.test(l[k])) err('look.' + k, 'colour as #rrggbb');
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
  if (!Array.isArray(def.lines) || def.lines.length < 1 || def.lines.length > 3) err('lines', 'one to three lines');
  else def.lines.forEach((t, i) => { if (typeof t !== 'string' || t.length < 2 || t.length > 120) err(`lines.${i}`, 'line of 2 to 120 characters'); else if (/https?:|www\./i.test(t)) err(`lines.${i}`, 'no links'); });
  for (const k of Object.keys(def)) if (!['id', 'name', 'role', 'faction', 'detail', 'look', 'wardrobe', 'lines'].includes(k)) err(k, 'unknown field');
  return { ok: !errors.length, errors };
}

// Set-level checks: ids and names unique, and no two people who would read as the same figure.
export function validateSet(defs) {
  const errors = [], seen = new Map(), names = new Map();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
  defs.forEach((d, i) => {
    if (seen.has(d.id)) errors.push({ path: `[${i}].id`, msg: `same id as #${seen.get(d.id) + 1}` }); else seen.set(d.id, i);
    const n = String(d.name).trim().toLowerCase(); if (names.has(n)) errors.push({ path: `[${i}].name`, msg: `same name as #${names.get(n) + 1}` }); else names.set(n, i);
    for (let j = 0; j < i; j++) {
      const a = d.look, b = defs[j].look; if (!a || !b) continue;
      if (a.species === b.species && a.hat === b.hat && a.accent === b.accent && dist(a.coat, b.coat) < 40 && dist(a.coat2, b.coat2) < 40) errors.push({ path: `[${i}].look`, msg: `reads as the same figure as #${j + 1}` });
    }
  });
  return { ok: !errors.length, errors };
}
