// The shared character definition: identity, body, face, wardrobe, equipment, incarnations and ties,
// as JSON. `characterToLook` turns one into the look object js/people.js already draws, so a new
// person needs no engine change. Data only: nothing here imports three.js or the DOM.
// Forge Mini's Character Designer writes these; content modules hold them as `npc` records.

export const SPECIES = Object.freeze(['human', 'horned', 'crested', 'finned', 'automaton']);
export const AGES = Object.freeze(['young', 'adult', 'older', 'elder']);
export const HATS = Object.freeze(['goggles', 'band', 'cap', 'brim', 'hood']);
export const HAIR_STYLES = Object.freeze([-1, 0, 1, 2, 3, 4]); // -1 is none
// Colour slots on a figure, in people.js look keys
export const COLOR_SLOTS = Object.freeze(['coat', 'coat2', 'trousers', 'boot', 'glove', 'scarf', 'sash', 'vest', 'apron', 'poncho',
  'collar', 'pad', 'patch', 'sleeve', 'hatColor']);
export const FACE_COLORS = Object.freeze(['skin', 'hair', 'bone', 'fin', 'glow', 'lens']);
export const WARDROBE_PARTS = Object.freeze({ robe: 'boolean', tails: 'boolean', bare: 'boolean', pouches: 'boolean', pack: 'boolean' });
// Apparel slots of the player's own wardrobe (rpg.js ITEMS); a character may wear those items by id
export const APPAREL_SLOTS = Object.freeze(['head', 'visor', 'neck', 'coat', 'hands', 'legs', 'boots', 'back']);
export const DETAIL = Object.freeze(['named', 'crowd']);
export const RELATIONSHIPS = Object.freeze(['family', 'friend', 'mentor', 'apprentice', 'rival', 'commander', 'subordinate', 'contact', 'enemy']);
// The same defaults as `base` in people.js, so a definition that leaves a field out looks the same as a LOOKS entry that does
export const LOOK_DEFAULTS = Object.freeze({ species: 'human', skin: 0xc48a64, hair: 0x231a16, hairStyle: 0, coat: 0x6a6258, coat2: 0xb59a78,
  trousers: 0x34343c, armor: 0, pack: false, gun: false, height: 1.8 });
export const CHARACTER_KEYS = Object.freeze(['identity', 'look', 'model', 'body', 'face', 'wardrobe', 'equipment', 'animation',
  'incarnations', 'relationships', 'missions', 'preset', 'lines']);

const isRecord = v => v != null && Object.getPrototypeOf(v) === Object.prototype;
const isColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const isText = (s, max = 120) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
const isId = v => typeof v === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(v) && v.length <= 80;
const isRefTo = (v, kinds) => typeof v === 'string' && kinds.some(k => v.startsWith(`${k}:`) && isId(v.slice(k.length + 1)));
const inRange = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const hex = c => Number.parseInt(c.slice(1), 16);

function wardrobeProblems(w, path, out) {
  if (!isRecord(w)) return out.push(`${path} must be an object`);
  for (const k of Object.keys(w)) if (!['outfit', 'colors', 'parts', 'hat', 'armor', 'padSide', 'items', 'palette'].includes(k)) out.push(`${path}.${k} is not a wardrobe field`);
  // items are rpg.js ITEMS ids by apparel slot; whether each id exists is checked by the caller, which has the catalogue
  if (w.items != null) {
    if (!isRecord(w.items)) out.push(`${path}.items must be an object`);
    else for (const [k, v] of Object.entries(w.items)) {
      if (!APPAREL_SLOTS.includes(k)) out.push(`${path}.items.${k} is not an apparel slot`);
      else if (!(typeof v === 'string' && /^[a-z][a-z0-9_-]{0,60}$/.test(v))) out.push(`${path}.items.${k} must be an item id`);
    }
  }
  if (w.palette != null && !isId(w.palette)) out.push(`${path}.palette must be an equipment palette id`);
  if (w.outfit != null && !isRefTo(w.outfit, ['wardrobe'])) out.push(`${path}.outfit must be a wardrobe ref`);
  if (w.colors != null) {
    if (!isRecord(w.colors)) out.push(`${path}.colors must be an object`);
    else for (const [k, v] of Object.entries(w.colors)) {
      if (!COLOR_SLOTS.includes(k)) out.push(`${path}.colors.${k} is not a colour slot`);
      else if (!isColor(v)) out.push(`${path}.colors.${k} must be #rrggbb`);
    }
  }
  if (w.parts != null) {
    if (!isRecord(w.parts)) out.push(`${path}.parts must be an object`);
    else for (const [k, v] of Object.entries(w.parts)) if (WARDROBE_PARTS[k] !== typeof v) out.push(`${path}.parts.${k} is not a wardrobe part`);
  }
  if (w.hat != null && !HATS.includes(w.hat)) out.push(`${path}.hat must be one of ${HATS.join(', ')}`);
  if (w.armor != null && ![0, 1, 2].includes(w.armor)) out.push(`${path}.armor must be 0, 1 or 2`);
  if (w.padSide != null && !['L', 'R'].includes(w.padSide)) out.push(`${path}.padSide must be L or R`);
}

// Every problem with a definition, as readable strings; an empty list means it is valid
export function validateCharacter(def) {
  const out = [];
  if (!isRecord(def)) return ['character must be an object'];
  for (const k of Object.keys(def)) if (!CHARACTER_KEYS.includes(k)) out.push(`${k} is not a character field`);
  const { identity, body, face, wardrobe, equipment, animation, incarnations, relationships, missions } = def;
  if (!isRecord(identity) || !isText(identity.name)) out.push('identity.name is required');
  else {
    for (const k of ['role', 'occupation']) if (identity[k] != null && !isText(identity[k])) out.push(`identity.${k} must be short text`);
    if (identity.faction != null && !isRefTo(identity.faction, ['faction'])) out.push('identity.faction must be a faction ref');
    if (identity.rank != null && !isRefTo(identity.rank, ['rank'])) out.push('identity.rank must be a rank ref');
    if (identity.detail != null && !DETAIL.includes(identity.detail)) out.push('identity.detail must be named or crowd');
    if (identity.home != null && !isRefTo(identity.home, ['planet', 'orbit', 'district', 'building', 'room', 'station', 'site', 'ship'])) out.push('identity.home must be a place ref');
  }
  if (def.look != null && !isText(def.look, 40)) out.push('look must name an existing look');
  if (def.model != null && !isId(def.model)) out.push('model must be a figure id');
  if (def.preset != null && !isId(def.preset)) out.push('preset must be an id');
  if (body != null) {
    if (!isRecord(body)) out.push('body must be an object');
    else {
      if (body.species != null && !SPECIES.includes(body.species)) out.push(`body.species must be one of ${SPECIES.join(', ')}`);
      if (body.height != null && !inRange(body.height, 1.3, 2.3)) out.push('body.height must be 1.3 to 2.3 metres');
      if (body.build != null && !inRange(body.build, 0.8, 1.3)) out.push('body.build must be 0.8 to 1.3');
      if (body.jaw != null && !inRange(body.jaw, 0.8, 1.3)) out.push('body.jaw must be 0.8 to 1.3');
      if (body.age != null && !AGES.includes(body.age)) out.push(`body.age must be one of ${AGES.join(', ')}`);
    }
  }
  if (face != null) {
    if (!isRecord(face)) out.push('face must be an object');
    else for (const [k, v] of Object.entries(face)) {
      if (FACE_COLORS.includes(k)) { if (!isColor(v)) out.push(`face.${k} must be #rrggbb`); }
      else if (k === 'hairStyle') { if (!HAIR_STYLES.includes(v)) out.push('face.hairStyle must be -1 to 4'); }
      else if (k === 'beard' || k === 'stern') { if (typeof v !== 'boolean') out.push(`face.${k} must be true or false`); }
      else out.push(`face.${k} is not a face field`);
    }
  }
  if (wardrobe != null) wardrobeProblems(wardrobe, 'wardrobe', out);
  if (equipment != null) {
    if (!isRecord(equipment)) out.push('equipment must be an object');
    else {
      if (equipment.weapon != null && !isRefTo(equipment.weapon, ['weapon'])) out.push('equipment.weapon must be a weapon ref');
      if (equipment.gun != null && ![true, false, 'carbine'].includes(equipment.gun)) out.push('equipment.gun must be true, false or carbine');
      for (const k of Object.keys(equipment)) if (!['weapon', 'gun'].includes(k)) out.push(`equipment.${k} is not an equipment field`);
    }
  }
  if (animation != null && !(isRecord(animation) && (animation.set == null || isId(animation.set)))) out.push('animation.set must be an id');
  if (incarnations != null) {
    if (!Array.isArray(incarnations)) out.push('incarnations must be a list');
    else {
      const ids = new Set();
      incarnations.forEach((inc, i) => {
        const p = `incarnations[${i}]`;
        if (!isRecord(inc) || !isId(inc.id) || ids.has(inc.id)) return out.push(`${p} needs a unique id`);
        ids.add(inc.id);
        if (inc.name != null && !isText(inc.name)) out.push(`${p}.name must be short text`);
        if (inc.era != null && !isRefTo(inc.era, ['era'])) out.push(`${p}.era must be an era ref`);
        if (inc.wardrobe != null) wardrobeProblems(inc.wardrobe, `${p}.wardrobe`, out);
        for (const k of Object.keys(inc)) if (!['id', 'name', 'era', 'wardrobe'].includes(k)) out.push(`${p}.${k} is not an incarnation field`);
      });
    }
  }
  if (relationships != null) {
    if (!Array.isArray(relationships)) out.push('relationships must be a list');
    else relationships.forEach((t, i) => {
      if (!isRecord(t) || !isRefTo(t.to, ['npc']) || !RELATIONSHIPS.includes(t.kind)) out.push(`relationships[${i}] needs to: npc ref and kind (${RELATIONSHIPS.join(', ')})`);
    });
  }
  if (def.lines != null && !(Array.isArray(def.lines) && def.lines.length <= 3 && def.lines.every(l => isText(l, 120)))) out.push('lines must be up to three short lines');
  if (missions != null && !(Array.isArray(missions) && missions.every(m => isRefTo(m, ['mission', 'chapter', 'campaign'])))) out.push('missions must be mission, chapter or campaign refs');
  return out;
}

function applyWardrobe(look, w) {
  if (!w) return;
  for (const [k, v] of Object.entries(w.colors ?? {})) look[k] = hex(v);
  for (const [k, v] of Object.entries(w.parts ?? {})) look[k] = v;
  if (w.hat != null) look.hat = w.hat;
  if (w.armor != null) look.armor = w.armor;
  if (w.padSide != null) look.padSide = w.padSide;
}

// A people.js look for the definition. `looks` is the LOOKS table, passed in so this module stays free of three.js;
// `outfits` maps wardrobe refs to their wardrobe data; `incarnation` picks an alternate outfit.
// Worn items (wardrobe.items) are not part of the look: the equipment appearance code dresses them, as for the player.
export function characterToLook(def, { looks = {}, outfits = {}, incarnation } = {}) {
  const problems = validateCharacter(def);
  if (problems.length) throw new Error(`Invalid character: ${problems.join('; ')}`);
  if (def.look != null && !Object.hasOwn(looks, def.look)) throw new Error(`Unknown look: ${def.look}`);
  const look = { ...LOOK_DEFAULTS, ...(def.look != null ? looks[def.look] : {}) };
  const { body = {}, face = {}, equipment = {} } = def;
  for (const k of ['species', 'height', 'build', 'jaw']) if (body[k] != null) look[k] = body[k];
  for (const [k, v] of Object.entries(face)) look[k] = FACE_COLORS.includes(k) ? hex(v) : v;
  const outfit = ref => { if (ref == null) return null; if (!Object.hasOwn(outfits, ref)) throw new Error(`Unknown outfit: ${ref}`); return outfits[ref]; };
  applyWardrobe(look, outfit(def.wardrobe?.outfit));
  applyWardrobe(look, def.wardrobe);
  if (incarnation != null) {
    const inc = def.incarnations?.find(i => i.id === incarnation);
    if (!inc) throw new Error(`Unknown incarnation: ${incarnation}`);
    applyWardrobe(look, outfit(inc.wardrobe?.outfit));
    applyWardrobe(look, inc.wardrobe);
  }
  if (equipment.gun != null) look.gun = equipment.gun;
  if (def.identity.detail === 'crowd') look.grunt = true;
  if (def.model != null) look.model = def.model;
  return look;
}
