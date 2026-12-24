# Changelog

Newest first. "Live" means on `main`.

## 2026-12-24, live: Dead Weight, the Undercroft, trade and side quests

Released with known test failures; see HANDOFF.md.
- New opening flight, "Dead Weight", in place of the rings.
- The Undercroft, reached by a stair from the Silt.
- Six markets with price events, a price board, customs and raiders.
- Five side quests: a heist, a rescue, an investigation, an escort and a rivalry.

## The Living City (included in the release above)

### Added since the live version (all untested until the final pass)
- Touch flight: a Speed slider sets the throttle and it stays there; before, steering forced it to cruise and only Boost changed speed. Boost returns to the set speed. New Flip button, the Fire thumb also aims, a released stick centres at once, and Roll and Target no longer overlap on a sideways phone.
- Safehouses in five districts, with a shared stash, wardrobe, bed, trophy wall and travel between rooms.
- Garage: give a hijacked car new plates and keep it, call it, respray it or sell it.
- Silencers: hunters with violet blades who come at wanted level 5.
- "A Light for the Long Way": an errand from Halden to the Tether Spire, orbit and home. It is saved step by step, and its buoy stays lit.
- The Silt: a dredging works on the city floor, with three folk, three linked jobs and a lift to the Sump.
- Undertow, a bluffing card game with four locals. Six time trials at Jinx, against a ghost of your best run.
- Throwing: pull lifts a crate or a lump of wreckage, push throws it.
- Liberation: a checkpoint, comms mast and barracks in each of eleven districts. A freed district has no patrols, cheaper shops, Kindling fighters and amber flags.
- Tests: `loose`, `liberation`, and `budget` with phone and desktop ceilings.

### Saves
- A slot that cannot be read is shown as damaged, or as made by a newer version, instead of empty. A new game asks before replacing it.
- Each slot keeps a backup from the last time it was opened; Load game can restore it. Unreadable data is set aside, not deleted.
- Leaving or hiding the page saves, unless another tab has played the slot since.
- A save the browser refuses to store now says so. Export works from the running game, so it still works then.
- Save data of the wrong shape inside flags, upgrades or cargo is dropped instead of breaking the game later.
- The format is still 2: older saves load, and older builds can read new saves.

### Documentation
- `HANDOFF.md` now gives the status of every feature. `PLAN.md` is a pointer. New: this file and `QA_REPORT.md`.
- `CLAUDE.md` covers the modules and tests it had missed. `ROADMAP.md` has a progress table.

## 2026-12-24, live
- Closer orbit with traffic lanes, a docking queue and the Spindle; four sky platforms with five jobs.
- Pack of stackable items; hangar with several ships, paint and modules; the Heron.
- Listener echoes and lost crates; map filters; dialogue checks.
- Baton guard; troopers that flank and give ground to the blade.
- Orrery Collegium, the Quiet Ward, Keelside; eight street encounters; hijacking; townsfolk who can be hurt.
- Stillblade, Hush powers and quest line; levels, skills, gear, alignment, standing, crafting, journal.
- Three save slots with checkpoints, export and import; offline play; Three.js and fonts served locally.
- The Anchorage, the Hollow, Ember Foundry, Lantern Pier; cloud decks; district music.

## 2026-12-23, live
- Shield trooper, marksman and gun drone; scattergun and longbolt.
- City detail, bigger explosions; barrel roll, dash and close-flying boost; touch steering fixes.
