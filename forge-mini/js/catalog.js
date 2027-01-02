// Read-only view of what the game already has: cast looks from people.js,
// wearable items from rpg.js and registered models from the asset manifest.
import { LOOKS } from '../../js/people.js';
import { ITEMS } from '../../js/rpg.js';
import { APPAREL, BASE_FACTIONS, fromLook } from './schema.js';
// Shared base content written by tools/content/inventory.mjs.
export const BASE_CONTENT = ['base-chronology', 'base-factions', 'base-people', 'base-worlds'];

// readJson(path relative to the repository root) -> parsed JSON; browser and Node each pass their own.
export async function createCatalog(readJson) {
  const safePath=p=>typeof p==='string'&&/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.json$/.test(p);
  const root = await readJson('assets/manifest.json');
  const shardList=root.shards||[];if(!Array.isArray(shardList)||shardList.length>128||shardList.some(s=>!safePath(s?.file)))throw new Error('Invalid asset manifest paths');
  const shards=await Promise.all(shardList.map(s=>readJson('assets/'+s.file)));
  const seen = new Set(), models = [...(root.assets || []), ...shards.flatMap(s => Array.isArray(s) ? s : s.assets || [])].filter(a => a?.id && !seen.has(a.id) && seen.add(a.id))
    .map(a => ({ kind: 'model', id: a.id, title: a.title || a.id, family: a.family || '', license: a.license || '', text: [a.id, a.title, a.family, a.use].join(' ').toLowerCase() }));
  const looks = Object.entries(LOOKS).filter(([id, l]) => !l.hero).map(([id, l]) => ({ kind: 'look', id, title: id, species: l.species || 'human', text: [id, l.species || 'human', l.officer && 'officer', l.trooper && 'trooper', l.robe && 'robe', l.hat, l.grunt && 'crowd'].filter(Boolean).join(' ') }));
  const items = Object.values(ITEMS).filter(i => APPAREL.includes(i.slot)).map(i => ({ kind: 'item', id: i.id, title: i.name, slot: i.slot, rarity: i.rarity, text: [i.id, i.name, i.slot, i.desc].join(' ').toLowerCase() }));
// Hush pieces belong to the story and its reveal, so background people do not wear them.
  const story = i => /hush|listener|first_/.test(i.id + ' ' + i.title.toLowerCase());
  const bySlot = Object.fromEntries(APPAREL.map(s => [s, items.filter(i => i.slot === s && !story(i)).map(i => i.id)]));
  const taken = new Set([...Object.keys(LOOKS), ...models.filter(m => m.family === 'cast').map(m => String(m.title).toLowerCase())].map(s => s.toLowerCase()));
  // content/index.json lists every module the shared registry loads; the base list is only a fallback.
  const index=await readJson('content/index.json');
  const files=index?.modules;if(!Array.isArray(files)||!files.length||files.length>128||files.some(p=>!safePath(p)))throw new Error('Invalid content index paths');
  const content=await Promise.all(files.map(p=>readJson('content/'+p)));
  const records = content.flatMap(m => m.records || []);
  const factions = records.filter(r => r.kind === 'faction').map(r => r.id);
  for (const r of records) if (r.kind === 'npc') { taken.add(String(r.name).toLowerCase()); taken.add(r.id); }
  const all = [...looks, ...items, ...models];
  return {
    models, looks, items, bySlot, taken, itemMap: ITEMS, content, factions: factions.length ? factions : BASE_FACTIONS,
    castLooks: Object.values(LOOKS).filter(l => !l.hero && !l.grunt),
    // Plain word match, best first. kind limits to look, item or model.
    search(query = '', { kind, slot, limit = 12 } = {}) {
      const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
      return all.filter(a => (!kind || a.kind === kind) && (!slot || a.slot === slot))
        .map(a => ({ a, score: words.reduce((n, w) => n + (a.text.includes(w) ? (a.id.includes(w) ? 2 : 1) : 0), 0) }))
        .filter(r => !words.length || r.score > 0).sort((x, y) => y.score - x.score).slice(0, limit).map(({ a: { text, ...rest } }) => rest);
    },
    preset(id) { const l = LOOKS[id]; return l && !l.hero ? fromLook('cast-' + id, l, { name: id, role: 'cast look' }) : null; },
    // Compact wardrobe list for a prompt: "slot: id (name), ..." so a small model sees real choices.
    wardrobeBrief(perSlot = 6) { return APPAREL.map(s => `${s}: ${bySlot[s].slice(0, perSlot).join(', ')}`).join('\n'); },
  };
}
