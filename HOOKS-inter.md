# Hooks for the interiors (js/interiors.js, js/interiorlife.js)

Roadmap phase 4, "Interiors". Built, untested in a browser. `node tests/interiors.mjs` passes (rooms, collision, walk graphs,
things to use, doors on a stand-in street, indoor light hooks, garrison squads and roster). `tests/interiors.cjs` is written, not run.

## What it is
Eleven walk-in rooms, each a place `{ under: true, home: <district> }` shaped like `buildDeeps()` returns:
- Cantinas: **The Slack Hawser** (anchorage, dockside hall), **Seven Kettles** (glass, tea house), **The Drip** (sump, dive). Each has a
  barkeep with a menu (heal, `G.flags.tip`), a musician to tip, a card table (`G.api.cards` with three new personas in cards.js
  `PERSONAS`), two seated regulars (not drawn at quality 0) and seven crowd walkers.
- Shops: **Grist's Back Shed** (sump), **Cobb's Spares** (keelside). A clerk's counter calls `G.api.talk('grist')` / `G.api.talk('cobb')`,
  so the same seller's conversation and shop open. The street vendors are left where they are.
- Apartments: one per safehouse in `HOUSES`. Entered through that safehouse's existing door when owned. Bed, stash, wardrobe,
  trophy wall and a map table call `openHouse(q, tab)` with tabs room, stash, wardrobe, trophies, travel.
- **Ward Garrison House** (ward): hall, hold, barracks, armoury, duty office. Each room's squad (`spawnTroops`, angry) wakes when the
  player walks in. All down, the office terminal wipes the roster: `G.flags.forts.garrison = 1`, +500 cr, 220 xp, and once
  `G.joined`, the Ward's barracks post (liberation kind 2) is taken.

Rooms sit at y 6000, 360 m off their district's centre. Nothing else is built that high and nothing flies there, so they are never seen
from outside and the street is never seen from inside. Their collision provider returns boxes only while `G.player.pos.y > 5940`.
While indoors, every object that was visible on `roots.city` is hidden and shown again on the way out (saves the city's draw calls).

## Lines to add (main.js)
1. Imports, beside the deeps import:
   `import { buildInteriors, initInteriors, updateInteriors, indoorLight, indoorPost } from './interiors.js';`
2. `buildPlaces()`, line 78: after `G.places.push(buildDeeps());` add `G.places.push(...buildInteriors());`
   (after the districts, so it can read their centres; before the space places).
3. `boot()`, line 298: after `initLift();` add `initInteriors();` (doors keep clear of every handle already placed, so it must run
   after `initHangar`, `initLiberation`, `initSafehouses` and `initLift`).
4. `step()`, line 264: after `updateSafehouses(dt);` add `updateInteriors(dt);` (before `relight`, which reads its state).
5. `relight()`, line 276-277: as its last statement add `indoorLight(lights, renderer, scene);` (indoors: no sun, no fog, fixed
   exposure, a warm fill, whatever the hour).
6. `draw()`, line 281: wrap the options: `cine.aim(cam, indoorPost({ sun: env.sunDir.value, ... speed: ... }));`
   (indoors: no haze, sun shafts, wet floors or rain from the weather outside).
Without 5 and 6 the rooms still work: rain is already sheltered by the roof and lamps are lit as at any `under` place, but wet floors
and the hour's light would show indoors.

## Optional
- liberation.js, so clearing the garrison takes the post with its usual rewards and the "district is free" banner:
  `export function takePost(town, k) { const p = posts.find(q => q.town === town && q.kind === k); if (p && !taken(town, k)) take(p); }`
  Without it, interiorlife.js sets the bit in `G.flags.posts.ward` itself (the post redraws; no extra reward, no banner if it was the last).
- safehouse.js: interiors.js finds each safehouse door's handle in `G.handles` by position and wraps its `f` (owned and no heat: walk in;
  otherwise the old behaviour). A cleaner hook would be an exported `doorHook(id, f)`; not needed.
- tests/suite.cjs: add `'interiors'` to the `.cjs` list and `'interiors'` to the `.mjs` list.
- CLAUDE.md, Architecture: "**Interiors** (`interiors.js`, `interiorlife.js`): eleven sealed rooms at y 6000 over their districts
  (three cantinas, two shops, five apartments, the Ward garrison), `under` places entered by street doors; `updateInteriors`,
  `indoorLight` and `indoorPost` are called from the frame loop. `node tests/interiors.mjs`."
- HANDOFF.md status table: "Interiors: three cantinas, two shops, five apartments, a garrison | Integrated, untested".

## Things to know
- `G.api.dockedAt()` inside a room is the room's id, not the district's. `under` keeps out street events, finds, loose crates, the map
  row, taxis and flight markers. Discovery xp comes from the codex entries added for the six public rooms.
- Saves keep no position: a save made inside loads at `G.last`, which is never a room (rooms do not call `arrive`).
- Death in the garrison respawns at `G.last`; leaving removes its squads and the next visit starts it again. Heat waves that spawn
  while inside come in through the room's own nodes.
- Untested or risky: door placement on the real facades (`wallFor` is `wallNear` plus a 9 m gap from every handle; a district with
  no suitable wall gets no door); seated poses on stools; draw calls in a cantina on phones (5 rigs, about 15 draws each); hiding
  `roots.city` children could fight a module that sets its own top-level object visible every frame; the garrison's difficulty.
