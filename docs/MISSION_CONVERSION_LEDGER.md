# Existing mission conversion and preservation ledger

> **2026-12-31 owner directive:** sixteen catalogue campaigns are now being built as playable books of [The Long Lane](GALACTIC_SAGA.md), on existing worlds. For those, that document is the authority on chronology, cast and status; the rest of this one still applies to everything else.

[Machine-readable inventory](data/mission-conversion.json) · [Live campaign source guide](GALACTIC_CAMPAIGNS.md) · [Canon boundaries](lore/CANON.md)

The owner’s Veyra Burning Master Galactic Expansion directive authorizes assessing and planning future conversions, including The Convergence. Current base-game play stays available. Proposed revisions here are dormant, separate from literary catalogue entries, and provisional until their own implementation, verification and activation reviews. The assessment is tied to the frozen starting source recorded in the ledger.

Each row records an executable mission, local stage, or checkpoint. Identifiers such as `story:0` and `elyndra:0` are ledger locators for existing numeric source indices. They do not replace saved IDs. The machine-readable record also carries the existing purpose, participants, reusable environments and other assets, branch/payout state, dependencies, candidate changes and verification requirements.

Keep original content registered in the base game. For proposed expansion reuse, use separate registered campaign/node IDs and a scoped adapter for eligible prior outcomes. Default to missing optional knowledge when a player has not completed a local arc. Preserve source route and reward keys, witness consent and Hush revelation gates on older saves and rollback. Reuse shared native APIs and test isolated fixtures before promotion.

The treatment column follows the [creative direction](GALACTIC_CREATIVE_DIRECTION.md). *Preserve*: leave the shipped mission alone. *Enhance*: dialogue, staging or sound only. *Recontextualize*: a new way in, same evidence and result. *Expand*: one optional addition. *Side quest*: shorter and warmer. No treatment changes an ID, checkpoint, reward, choice or save field, and none authorizes dormant expansion activation. The live base-game overhaul below may implement these bounded treatments under the owner’s separate narrative directive.

## Live narrative overhaul (2026-12-31)

The owner has now assigned the base-game narrative overhaul. This is separate from dormant expansion activation. The inventory's `liveNarrativeProgram` is a development overlay over the **same 112 locators**, not new saved IDs or new playable progression. Each of its 16 source tracks partitions existing mission IDs into acts and records a human question, personal cast, consequence and purely thematic literary techniques/reference IDs per track and act (see [reference matrix](GALACTIC_REFERENCE_MATRIX.md)). The overlay does not revise prior proposed expansion IDs, activate a pack or introduce new canon facts. All treatments require the exact source owner and applicable acceptance.

| Chronological slot | Native story | Narrative continuity |
| --- | --- | --- |
| Historical memory | The Uncounted Run | Missing civilian names, duty and loss; borrowed knowledge and gear end with the memory. |
| Historical first offer; current separate later campaign | The Convergence | The passengers matter before the institutions; each local remedy, publicly negotiated term and actual departure remains independent of a faction oath or planetary lock. |
| Present, independent | Veyra Act I, Kharuun, Elyndra, Chandra, Habes, City Beneath | Personal apprenticeship, scarcity, careful observation, civic consent, service obligations and uncounted neighbors; no forced order; initial story index 0 opens the tutorial before `cv_arrivals` becomes eligible at story index 1. Track order is authoring order, not exclusive play order. |
| Native continuation | Veyra Acts II–III and Habes court | Honor already coded gates, consequences, independent local access and existing revelation order. |
| Optional, native gates only | Calling, companions, Valech, Kindling, branching jobs and local stories | Recurring people with their own needs, witnessed consequences, unchanged IDs and rewards. |

The existing 2026-12-29 inventory pre-dates later source: the overlay also records The Empty Launch / Fractured Routes (courtStudy), Chandra's Next Delivery/personal accounts/Sevenbridge return and working towns, Habes' daily dispatch and orbital passage audit, Elyndra's Emberstrand Harbour and Veyra's post-war lift record as source-confirmed follow-ups. The first pair are optional leads, not Convergence prerequisites. Each follow-up identifies its source and stable markers, without inventing save IDs or declaring physical-device acceptance. Further native campaign additions must be reconciled into this same ledger rather than a second competing inventory. The existing four Veyra dossiers remain native persistent job kinds after the dialogue payload change; their locator entries record actual checkpoint counts (4/4/5/5) and 375-credit rewards. The preservation check instantiates the native registry instead of depending on the shape of the prose data. `tests/galactic-preservation.mjs` checks partition/coverage, reference IDs, current native stage registrations and follow-up source markers. Locator types remain distinct: 12 checkpoint names, 15 story indices, 34 job kinds (including generated keys), eight mission telemetry IDs, 23 local steps and 20 ledger-only aliases; the aliases are not claimed as native save IDs. The 33 act treatments and later follow-ups remain authoring work, not completed dialogue or gameplay changes. Source verification is not dialogue, gameplay, deployment or human acceptance. The reused #371 creative direction/catalogue/ledger and #372 closeout record were byte-identical to their merged versions before this overlay. #536 Chandra state/story/people, #537 town runtime and #538 harbour state/runtime were likewise byte-identical. #244 court narrative and #386 Convergence refugee guidance have since evolved, but their nine court and ten refugee/relief selected narrative source lines remained exact; subsequent integrations were preserved rather than replayed.

## The Uncounted Run

Proposed conversion campaign `the-uncounted-run-v2` in `base-game`. The memory is one chronological unit. Format-2 checkpoint recovery, fallback to Halden and borrowed-kit disposal precede any new scene activation.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `prologue:briefing` · Memory briefing | Bridge briefing, borrowed pilot controls | Enhance | Somebody has counted the wells of the dry flats and left people out. Valech wants the page because it is proof; Mara wants it because she knows some of the names. |
| `prologue:flight` · Relay shuttle flight | Follow two guide rings | Preserve | Leave as it is. It teaches flight in under two minutes. |
| `prologue:battle` · Relay shuttle defence | Defend the relay shuttle | Enhance | The shuttle's crew keep talking through the fight, and one of them is nine minutes from the end of a double shift and would like to be alive for it. |
| `prologue:chart` · First Kharuun skip | Navigate to Kharuun and begin descent | Preserve | Leave as it is. |
| `prologue:landing` · Ashwater landing | Controlled descent, Land interaction | Enhance | The flats look empty until you are low enough to see lamps being put out, one house at a time, because a ship is coming. |
| `prologue:walk` · Cross to the relay | Ground traversal with temporary practice kit | Preserve | Leave the quiet walk alone. Its restraint is the point. |
| `prologue:survey` · Inspect the abandoned tally | Interact with tally | Preserve | Leave as it is. Finding the missing names is the strongest beat in the prologue. |
| `prologue:defend` · Clear relay interference | Ground encounter and temporary Hush | Enhance | The raider is a local whose well is on the page. He thinks you have come to take it. |
| `prologue:confront` · Answer Lord Malek | Approach and dialogue transition | Enhance | Malek is courteous. He asks for the page as if it were his umbrella, and offers the pilot a lift home. |
| `prologue:duel` · The lost duel | Guard and strike for a scripted survival interval | Preserve | Leave as it is. Losing on purpose, for a reason, already works. |
| `prologue:listen` · Transmit the water manifest | Relay interaction and ground-to-bridge transition | Preserve | Leave as it is. |
| `prologue:debrief` · Valech debrief | Cinematic teardown, tutorial recovery | Recontextualize | End on the thing the pilot of this memory never learned: whether anybody received it. |

Source [prologue.js](../js/prologue.js) · [prologue-state.js](../js/prologue-state.js) · [prologue-bridge.js](../js/prologue-bridge.js)

## Veyra Act I

Proposed conversion campaign `veyra-duty-roster` in `base-game`. Legacy story indices, nested revised stages, contact options, awarded items and Halden default entry must pass together.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `story:0` · Grease and Gravity / Awakening | Board Kestrel, flight lesson, Canopy landing, Ibb form, optional nested first Push | Enhance | You are carrying seedlings from the lowest dock to the highest garden, and Ibb wants a form for each one. Make the climb the first time the city takes your breath away. |
| `story:1` · The Broken Compass / The First Blade | Cantina talks, localized defence, optional first-blade gate | Preserve | Leave as it is. A recruitment interrupted by the state is a good scene. |
| `story:2` · Break Atmosphere / The Mentor | Atmospheric transit, docking, briefing, optional Varro lesson | Enhance | The first time above the licence line. Let the noise of the city stop, and let Varro notice you noticing. |
| `story:3` · First Blood / The Dominion Hunter | Two-wave escort, optional relief pilot, optional dock duel | Enhance | The people on the haulers have never seen a sky. They describe it to each other on the open channel while you keep them alive under it. |
| `story:4` · Put Out Its Eyes / The Lost Sanctuary | Three relay encounters, optional Hush lever and custody route | Enhance | With each dish down, a part of the city goes quiet that had been listened to for years. Ordinary people begin to talk. |
| `story:5` · Black Cargo / Forbidden Knowledge | Terminal interaction, heat recovery, witness/confidentiality choice | Enhance | Walk into the Court as a delivery and out as the most wanted person in Veyra. The tension belongs in the lift. |
| `story:6` · Belly of the Beast / The Apprentice | Native ship combat, docking, reactor interaction, escape timer, optional apprentice beat | Preserve | Leave as it is. The run out is the best timed sequence in the game. |
| `story:7` · Meridian Falls / Lord Malek | Fleet battle, core encounter, optional communications and aftermath | Preserve | Leave as it is. |

Source [missions.js](../js/missions.js) · [act1-campaign.js](../js/act1-campaign.js) · [act1-state.js](../js/act1-state.js) · [first-watch.js](../js/first-watch.js) · [mission-cues.js](../js/mission-cues.js)

## Veyra Acts II–III

Proposed conversion campaign `veyra-public-works` in `base-game`. Existing Act III branches, world access and deep hall traversal remain intact. No imported clue resolves an open Hush mystery.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `story:8` · After the Fire: The Dark Buoy | Tether arrival, conversation, Hollow encounter | Enhance | A buoy that should be broadcasting is not, on purpose. The person who switched it off has been alone long enough to be bad at doors. |
| `story:9` · After the Fire: The Hollow | Push/Pull plates, lesson and Anchorage relay | Preserve | Leave as it is. The paired plates teach listening by doing it. |
| `story:10` · After the Fire: Still Water | Push, Pull, counterweight and Leap traversal | Expand | Give the second hall one more room, older than its neighbours, where the way through is to stop trying. |
| `story:11` · After the Fire: The Counterweight | Foundry hall, Push/Pull mechanisms, cut and choose | Enhance | The choice about who learns this should be asked by somebody who wants to learn it. |
| `story:12` · The Quiet War: The Drowning | Witness conversation and first district liberation route | Preserve | Leave Vane's account exactly as approved. |
| `story:13` · The Quiet War: The Last Violet Flag | Second district liberation route and Court dialogue | Enhance | Take the flag down in a district where people have grown used to it, and where one of them asks whether you brought another. |
| `story:14` · The Quiet War: A Public Count | Counterweight encounter with eligible allies, Court hearing, independent receipt custody | Enhance | Levrin has kept one street safe by terrible means. The street comes to watch. |

Source [veyra-campaign.js](../js/veyra-campaign.js) · [veyra-campaign-state.js](../js/veyra-campaign-state.js) · [veyra-campaign-rooms.js](../js/veyra-campaign-rooms.js) · [mission-cues.js](../js/mission-cues.js)

## The Convergence

Proposed conversion campaign `common-carrier-arbitration` in `second-republic-common-carrier-arbitration`. Preserve the existing early base-game route, independent worlds, stage re-entry, duration and neutral routes. A dormant later conversion uses its own scoped choices and its own authoring ID.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `cv_arrivals` · The Ship That Arrived | Compare three posters, choose witness terms, retrieve tender recorder and choose hearing/joint | Preserve | Preserve the existing hook and IDs. Three posters and one ship is a real hook for the separate later campaign; migrate only the opening recommendation under current owner policy. |
| `cv_kharuun` · Water, Signed For | Ashwater inquiry, fallen-pod encounter and filter allocation | Enhance | Two families have been told that the same water is theirs, by the same kind stranger. The filters will run out before the argument does. |
| `cv_elyndra` · The Kept Observation | Six tide marks, buoy recording and protected/open decision | Enhance | The buoy recorded a ship calling for its tender long after the ship was supposed to be gone. Somebody on the shore has been answering it every night. |
| `cv_chandra` · A Head Count | Three resident interviews and Assembly decision | Enhance | Three people swear they spoke to the missing apprentice, on the same evening, in different quarters. All three are being truthful. |
| `cv_habes` · The Courtesy of the House | Fictional orbital encounter, land at Glassmere, compare reception book and bill | Preserve | Leave the shipped encounter. The bill is funny and the lead is clear. |
| `cv_margin` · The New Hope | Lamp sequence, freighter rendezvous, branching escort and care arrangement | Preserve | Leave as it is. The lamp sequence and the silent freighter are the campaign's best adventure. |
| `cv_table` · Terms at the Table | Zenith arrival, five witness interactions, amendable clause hearing | Enhance | Make it a dinner before it is a hearing. Everyone at the table has arrived with a grudge and an appetite. |
| `cv_lane` · The Next Departure | Fictional convoy crossing, conditional escort and arrival epilogue | Enhance | Fly the first voyage nobody was forced to make. The passengers applaud the wrong moment. |

Source [convergence-state.js](../js/convergence-state.js) · [convergence.js](../js/convergence.js) · [convergence-script.js](../js/convergence-script.js) · [mission-cues.js](../js/mission-cues.js)

## City Beneath

Proposed conversion campaign `lamplighters-appeal` in `lost-institutions-lamplighters-appeal`. Validate the twelve-job route, consent and independent endings. Keep this local route playable without a Veyra Act II or expansion completion requirement.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `ug1` · Names on the Wall | Three leads, yard encounter, rescue and three-way custody | Preserve | Leave as it is. Names on a wall, and one still wet. |
| `ug2` · The Long Drain | Travel to rival territory in chosen order and compare ledgers | Enhance | Two gangs each believe the other is taking people. Travel between them carrying proof that neither is. |
| `ug3` · Ledger of the Low | Three pressure readings and Sprat invitation | Enhance | The pumps ran on nights when no one was there to run them. Sprat knows, because he was hiding behind one. |
| `ug4` · A Seat at the Table | Parley and alternate allies | Preserve | Leave as it is. Choosing whose help to owe is already a strong decision. |
| `ug5` · The Quiet Works | Service route, papers or encounter, then disposition | Preserve | Leave as it is. |
| `ug6` · Archivist Venn | Reading-room encounter plus release/detain | Preserve | Leave Venn as she is. She is the best-argued antagonist in the shipped game and a model for the new ones. |
| `ug7` · Hear the Door | Push, Pull, Leap and custody choice | Preserve | Leave as it is. Hessel's scene stays ambiguous and its wording is locked. |
| `ug8` · Ground Truth | Pillar encounter, read meters, choose guard | Enhance | The pillar groans in a rhythm. Whoever keeps the watch will hear it for the rest of their life. |
| `ug9` · The Floor Votes | Footings scene and consent decision | Enhance | Dannet's name would win the argument. He still counts lamps when he is frightened, and the room is full of lamps. |
| `ug10` · Last Lift Down | Rigging/lift encounter and three access rules | Enhance | One lift, more people than it holds, and a crew member who has decided not to say so. |
| `ug11` · The Bell | Annex traverse, confrontation and three resolutions | Preserve | Leave as it is. |
| `ug12` · Floor and Sky | Boundary walk, discussions and epilogue | Enhance | Walk back up through every place you came down by, and find each one a little changed. |

Source [underground.js](../js/underground.js) · [veyra-underground.js](../js/veyra-underground.js) · [veyra-campaign-state.js](../js/veyra-campaign-state.js) · [mission-cues.js](../js/mission-cues.js)

## Kharuun water campaign

Proposed conversion campaign `kharuun-water-stewards` in `base-game`. All five acts preserve local evidence, outcome enums, transport and neutral access. Optional frontier callbacks continue on the existing local state.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `kharuun-main-1` · The Dry Line | Dustrunner, coupling salvage, wreck encounter, mast choice, well report | Enhance | The well at Ashwater has gone from bitter to dry. Cross the flats for a coupling inside a wreck that something else has already found. |
| `kharuun-main-2` · The Price of Water | Canal travel, weir encounter or agreement, relay of terms | Enhance | The woman who controls the weir grew up thirsty and has sworn never to be again. |
| `kharuun-main-3` · What the Reach Remembers | Locate three marks, compare hypotheses, choose custody | Enhance | The survey marks point to a spring that is not there. The herders say it moves. They are right. |
| `kharuun-main-4` · Irongrave’s Ledger | Visit Glass/Redscar/Irongrave; choose audit, restitution or withdrawal | Recontextualize | Follow a toll collector's own route, stop by stop, and arrive at the yard already knowing what each stop cost somebody. |
| `kharuun-main-5` · The Thirsting World | Travel to witnesses, convene a sitting, change settlement prices | Enhance | Bring them all to one well at dusk and find out whether thirsty people can share. |

Source [kharuun.js](../js/kharuun.js) · [khstory.js](../js/khstory.js) · [khact2.js](../js/khact2.js) · [khact3.js](../js/khact3.js) · [khact45.js](../js/khact45.js)

## Elyndra Open Charter

Proposed conversion campaign `elyndra-witness-charter` in `base-game`. Preserve six registered site routes, charter state and paid rewards, repeatable surveys and later optional investigations.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `elyndra:0` · The Terms of Observation | Meet Sere and enter a local charter | Enhance | Crownwater floats, and on the day you arrive it has drifted somewhere it should not be able to. |
| `elyndra:1` · The Living Record | Travel to Verdant Reach, inspect study marker | Enhance | Find the tidewings by following them. They nest where the maps show open sea. |
| `elyndra:2` · A Licence to Take | Shattered Coast site and signed manifest interaction | Enhance | The wreck is stripped, licensed and still warm. |
| `elyndra:3` · Above the Rain | Skyroot transfer and research record | Enhance | Climb above the rain for the first time and see that one star has a twin that the archive has never drawn. |
| `elyndra:4` · The Unassigned Stone | Walk the basin and operate field marker | Preserve | Leave as it is. A stone that you are asked not to explain is exactly right. |
| `elyndra:5` · The Pressure Gallery | Traverse protected approach and inspect read point | Expand | Make the pressure gallery a place to be afraid in: failing lamps, one bulkhead at a time, and a note from the last person who went. |
| `elyndra:6` · The Right to Refuse | Return with recorded observations and choose preserve/licensed/sealed | Enhance | The Open Measure asks what you saw. Say it to the face of someone it will cost. |

Source [elyndra-data.js](../js/elyndra-data.js) · [elyndra.js](../js/elyndra.js)

## Chandra Assembly docket

Proposed conversion campaign `chandra-public-works-docket` in `base-game`. Validate all four enacted combinations, distinct accountability callbacks, market effects and lower gate for neutral travel.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `chandra:0` · A Public Receipt: commission | Assembly interaction and carriage claim | Recontextualize | Someone has been paid to build a bridge that is not there. People have been walking to it for a year. |
| `chandra:1` · A Public Receipt: ministry copy | Ministry evidence conversation | Side quest | A nervous official slips you a second page and hopes that you will not thank him. |
| `chandra:2` · A Public Receipt: archive copy | Archive records interaction | Side quest | The archivist knows whose hand it is, and would much rather be asked than say so. |
| `chandra:3` · A Public Receipt: college terms | College consultation and branch | Enhance | Publish and a guilty man falls on innocent people. Wait, and he has time to run. |
| `chandra:4` · The Common Table: delegation | Accredited delegation conversation | Enhance | The delegation is charming, late and lying about one thing. Work out which over supper. |
| `chandra:5` · The Common Table: watershed | Garden records and watershed consultation | Expand | Walk the watershed up to its source with a gardener who has never been that far, because there is a wall. |
| `chandra:6` · The Common Table: proposal | Return to Assembly and select reform | Enhance | Choose between a watchdog with teeth and one that is trusted. Meet both candidates first. |
| `chandra:7` · The Open Ledger: witness | Public witness table conversation | Recontextualize | The hall is full of people who were told that nobody would come. |
| `chandra:8` · The Open Ledger: ratification | Assembly sitting, local market and trust effects | Enhance | Whatever you decided, walk home through the market and hear it argued about. |

Source [chandra-data.js](../js/chandra-data.js) · [chandra-campaign.js](../js/chandra-campaign.js)

## A Crown Held in Trust

Proposed conversion campaign `habes-public-charter` in `base-game`. Preserve evidence masks, distinct market effects, no compulsory House ties and service continuation on closing.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `habes-main-1` · The Unwritten Seat | Accept public charter witness role, compare two evidence records, public opening | Enhance | There is an empty line where an heir should be, and a whole palace has agreed to be polite about it. Be the first to be rude. |
| `habes-main-2` · The Price of Passage | Visit two estates/accounts, read evidence and propose compact | Enhance | Two Houses have charged the same families for the same safe passage. Neither was there that night. |
| `habes-main-3` · A Charter for Tomorrow | Registry vote, close public account, branch clauses change markets | Enhance | Three claimants, one chair, and the only one fit for it does not want it. |

Source [habes-story.js](../js/habes-story.js) · [habes-data.js](../js/habes-data.js)

## The Second Register

Proposed conversion campaign `habes-renewal-record` in `generational-legacy-habes-renewal-record`. Carry main Habes policy forward without overriding it. Preserve all three axes of choice and four renewal outcomes.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `habes-court:1` · The Second Register: archive and sky log | Inspect archive and star almanac | Enhance | The founding night has two star charts, and one of them shows a sky that night did not have. |
| `habes-court:2` · The Second Register: the House claims | Two House conversations | Enhance | Dine with both sides on the same evening, and do not be caught between courses. |
| `habes-court:3` · The compact marriage | Betrothal, refusal or carrying letters | Preserve | Leave as it is. Two people, two Houses and a letter. |
| `habes-court:4` · The pilots’ claim | Interview harbor master, open ledger, propose seat/role/refuse | Enhance | The harbour pilots will not ask for a seat. They will simply stop, politely, at noon. |
| `habes-court:5` · The order above Habes | Read order in Habes orbit | Enhance | A fleet moved on an order nobody signed. Find the ship still obeying it. |
| `habes-court:6` · The unsigned order | Return the order to lectern and decide | Enhance | Opening the order will ruin someone who was trying to stop it. |
| `habes-court:7` · The renewal council | Council meeting and ending resolver | Enhance | Every promise you made comes to the same dinner. |

Source [habes-court.js](../js/habes-court.js) · [habes-data.js](../js/habes-data.js) · [habes-petition.js](../js/habes-petition.js)

## Companion dossiers

Proposed conversion campaign `veyra-companion-dossiers` in `base-game`. Preserve optionality, relationships and one-time awards. Separate companion influence from companion appearance and support.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `vc_tamsin` · Berth Four | Two leads, consent and potential final-fight support | Enhance | Tamsin left someone on a dock once and has told the story wrongly ever since. |
| `vc_deke` · The Empty Roll | Two leads, carrier report and trust choice | Enhance | Deke reads the names aloud. He gets one wrong on purpose, to see if you were listening. |
| `vc_moth` · A Name Unfiled | Annex access, search, witness and custody choice | Preserve | Leave as it is. Moth's name is Moth's business. |
| `vc_vane` · Three of the Six Cuts | Three visits and method/custody conversation | Enhance | Three students, three habits of one teacher. None of them can stand the other two. |
| `ug_sprat` · The Name on the Other Side | Carry strongbox witness evidence to the lamp crew, choose filing | Preserve | Leave as it is. |

Source [veyra-campaign.js](../js/veyra-campaign.js) · [veyra-underground.js](../js/veyra-underground.js) · [companions.js](../js/companions.js) · [companion-lines.js](../js/companion-lines.js) · [relations.js](../js/relations.js) · [mission-cues.js](../js/mission-cues.js)

## The Hush calling

Proposed conversion campaign `veyra-teaching-obligation` in `base-game`. Preserve opening route, memory kit separation and alternate legacy acquisition. No playable expansion is a prerequisite.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `hushQ:0` · What the Noise Hides | Collect echo observations, enter Hollow, gain stillblade, optional revised training | Preserve | Leave as it is. The noise stops and a blade is there. Do not explain it. |
| `hushQ:1` · Three Quiet Rooms | Investigate Anchorage and Old Sorrow leads, return keepsakes. | Expand | Each of the three rooms is quiet for a different reason, and one of them is quiet because someone is hiding. |

Source [missions.js](../js/missions.js) · [act1-campaign.js](../js/act1-campaign.js) · [act1-state.js](../js/act1-state.js) · [hush-disciplines.js](../js/hush-disciplines.js)

## Valech testimony

Proposed conversion campaign `valech-receiving-copy` in `base-game`. Dispatch, contact and final custody are distinct beats. Local mandate and testimony outcomes coexist.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `arc.valech.receipt` · Unacknowledged cargo receipt | Read an optional workshop dispatch. | Recontextualize | Moth finds a dead woman's handwriting on a crate that arrived last week. |
| `arc.valech.contact` · Relief relay | Anchorage callback scans the two receipts. | Enhance | The relay operator has been waiting years for anyone to ask. |
| `arc.valech.custody` · Evidence custody | Court testimony and four custody outcomes. | Enhance | Everybody who wants this has a decent reason, except the one with the best manners. |

Source [valech-campaign.js](../js/valech-campaign.js) · [valech-state.js](../js/valech-state.js) · [veyra-campaign.js](../js/veyra-campaign.js) · [mission-cues.js](../js/mission-cues.js)

## Veyra branching local jobs

Proposed conversion campaign `veyra-neighbourhood-work` in `base-game`. Preserve donor routes, payouts, expiry/reoffer behavior and branch-specific economics.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `quest_heist` · The assessor’s ledgers | Strongroom approach, retrieve records, then burn or sell | Preserve | Leave as it is. Burn them or sell them. |
| `quest_rescue` · Below the waterline | Traverse the pumping space, locate workers and divert water. | Preserve | Leave as it is. |
| `quest_investigation` · Thin medicine | Interview sources and compare receipts then decide how to expose findings. | Enhance | The thin medicine is being thinned by someone who is making it last. |
| `quest_escort` · The grain run | Fictional escort, route navigation and allocation. | Preserve | Leave as it is. |
| `quest_rivalry` · Beaten to it | Timed flight and rivalry outcomes. | Preserve | Leave as it is. It is quick, funny and has three good endings. |

Source [quests.js](../js/quests.js) · [quest-lines.js](../js/quest-lines.js) · [mission-cues.js](../js/mission-cues.js)

## Kindling institutional arc

Proposed conversion campaign `kindling-duty-register` in `base-game`. Preserve faction standing and progression, before/after victory variants and independent Veyra government selection.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `fac_kin1` · Quiet Exit | Negotiation, purchase or encounter and family escort | Enhance | The Orrins have twenty minutes and a grandmother who will not leave without the clock. |
| `fac_kin2` · The Commander’s Arithmetic | Fictional flight encounter and conditional cargo disposition | Preserve | Leave as it is. The arithmetic is the point. |
| `fac_kin3` · The Runner | Investigate contacts, recover evidence and choose a hearing party | Enhance | The leak is someone everyone likes, and they did it for a reason that you would have. |
| `fac_kin4` · After the Lid | Office encounter with pre/post win variants, three-way agreement | Preserve | Leave as it is. |

Source [kindling.js](../js/kindling.js) · [factionlife.js](../js/factionlife.js) · [mission-cues.js](../js/mission-cues.js)

## Five-world side stories

Proposed conversion campaign `world-service-cases` in `base-game`. Retain local state and discovery gates. Pack hooks read opted-in local outcomes through explicit adapters with safe defaults.

| Existing identifier and route | Native gameplay | Treatment | Proposed narrative purpose |
| --- | --- | --- | --- |
| `fac_names` · Three Names | Court and Sump leads, reporting extent and Tamsin's response. | Enhance | Three names on a berth list. One is alive and has built a very good life on nobody finding out. |
| `crew_bowl` · The Second Bowl | Find bowl and sweeping book, make a choice with Ilse. | Preserve | Leave as it is. A small thing that matters. |
| `road_seals` · Water Under Seal | Branching pickup and civilian delivery through existing chart. | Side quest | Forty seals, two worlds and a buyer who offers double at the halfway point. |
| `journey` · A Light for the Long Way | Find parts, fly navigation legs and assess the local obstacle. | Expand | Relight one dark buoy and something far out answers it. Reuse as the quiet opening of the Lantern Section saga. |
| `khgreen` · The Common Step | Local inquiry and maintenance terms. | Side quest | Two neighbours have not spoken since the pump broke, and each has the half that the other needs. |
| `kharuun:field-survey` · Wind Ledger Field Survey / The Spare Strips | Read three field lamps and decide a recipient for spare strips. | Side quest | Three lamps on a ridge, one storm coming and strips enough for one roof. |
| `elyndra:consultation` · The Unpublished Interval | Complete studies, collect two accounts, choose method or community custody. | Recontextualize | A scholar has left a gap in her report. She is hoping that somebody brave will ask. |
| `elyndra:compact` · The Heat Between / The Basin Accord | Paired gauge, witness interviews, publication and custody choices. | Enhance | The hot springs are failing, and the fishing town and the bath town both know a secret about why. |
| `elyndra:second-tally` · The Second Tally | Travel to existing sites and verify readings and testimony. | Side quest | A fisher insists that one island is missing. Take her to where it was. |
| `chandra:reflection` · Watershed Reflection Circuit | Visit three stops in order and reflect on evidence. | Preserve | Leave as it is. A walk with something to think about. |
| `chandra:fold` · Hall of the Folded Sky | Western sites, scoped inquiry and readings. | Expand | The hall repeats the last thing said in it. Somebody was here this morning. |
| `habes:independent-review` · Independent review | Accept review, inspect at Silverfall, return to registry. | Preserve | Leave as it is. Sometimes nothing is wrong. |
| `habes:two-keys` · The Two Keys | Read Aulren, Tessivar and Silverfall copies, choose public service mediation. | Enhance | A garden with two locks, one key and a great many opinions about the other. |
| `habes:invitation` · The Open Invitation | Liaison decision, hear the Houses, endorse a reception. | Enhance | The gallery is open to everyone, and nobody from below has ever come. Find out who told them not to. |
| `habes-court:8` · The First Petition | Hear two witnesses, rule, verify and file a practical public berth register. | Enhance | The first people to use the new rule are the last ones you expected, and they need it tonight. |

## Reusable content catalogue

| Reusable source | Proposed use and limits |
| --- | --- |
| Character, companion and faction records | Native relationship continuity, provisional companion dossiers and institutional side stories. Source cast assignments are mission-level. Per-contact lifetimes, recurring identities and availability audit remain open. |
| Faction, independent and repeatable encounter pools | Retain as optional institutional work, competitive activities, space assistance and repeatable encounters. Individual procedural encounter seeds and scaling variants remain native. |
| Ambient local jobs and settlement encounters | Retain as neighbourhood work, local assistance, optional history and civilian encounters. Individual emitters, ambient lines and routine scenes remain source-owned. |
| Companion rigs, animations, conditions and recruitment | Publish isolated fixture scenarios for new party paths without writing normal saves. Resolve companion role collisions only after a continuity review. |
| Original geometry and live scene entry points | Register reusable site fixtures, compatible collisions and travel staging through existing scene ownership. No relocation, clone or third-party geometry implied. |
| Prologue films, earned cues and contextual dialogue | Keep earned identifiers and presentation primitives. Author new original cues through the same controller. Each existing cue remains in source by stable key; stage text, camera and seen flags require per-cue review before changing that cue. |
| Planetary local civic work and extraplanetary services | Retain side content as independent regional service, survey or work after campaigns. These remain native regional activities. Fixed authored follow-ups can get separate mission rows when worker ownership is confirmed. |
| Lift Nine route and Sallow callback | Keep the public notice and optional relief pilot in the base and offer squadron vignette reuse. Retain flags and has-a-volunteer variant of First Blood. |
| Halden lift noticeboard | Keep as a Veyra service follow-up or use its approach in related expansion disputes. Keep totals and willing witnesses outcomes separate from mandates and no second campaign payment. |
| Unintegrated recovery and place candidates | Hold for native worker disposition and reconcile against actual merge order. Open checkpoints are comparison inputs. They are neither main inventory nor counted as implemented here. |
| Existing progression, item and economic hooks | Retain grant keys, inventory items, XP, shop terms, ownership, standing and subject-specific choice keys. Reuse validated pathways. Preserve rewards already recorded on legacy saves. |
| Asset catalogue, attribution and bounded acquisition | Reuse verified provenance and leases in native sites or an isolated Zenith fixture. Asset-instance inventory remains in the existing index and placement ledger. Unassigned assets remain registered. |

The machine ledger also indexes each existing earned cinematic by cue ID, the active field companion IDs and the branching local quest dialogue keys. Asset instances and attribution remain in the [asset placement ledger](ASSET_UTILIZATION.md) and [credits](../assets/CREDITS.md). The [cinematic contract](CAMPAIGN_CINEMATICS.md) and [Zenith integration contract](ZENITH_EXCHANGE.md) continue to govern new additions.

## Branch reconciliation and acceptance

Coordinate narrative and scene ownership with Dot, Duet and the active Codex cinematics owner before changing an existing source route. Open PR #274 overlaps Convergence, prologue, mission entry, saves and earned cues. #281 covers the prologue and cinematics. #278 and #270 cover overlapping mission/save recovery. #289 and #287 cover new local geography on Chandra and Habes. #293 also changes the shared mission module. Keep these as separately owned checkpoints. Refresh the diff and extend this ledger when one changes the frozen source. [Coordination register](DEVELOPMENT_COORDINATION.md) · [#274](https://github.com/zwend94/veyra-burning/pull/274) · [#281](https://github.com/zwend94/veyra-burning/pull/281) · [#278](https://github.com/zwend94/veyra-burning/pull/278) · [#270](https://github.com/zwend94/veyra-burning/pull/270) · [#289](https://github.com/zwend94/veyra-burning/pull/289) · [#287](https://github.com/zwend94/veyra-burning/pull/287) · [#293](https://github.com/zwend94/veyra-burning/pull/293)

This is a source-level inventory and conversion assessment. Individual ambient conversations, every procedural job seed, one-off item and animation instances, and unmerged branch stories are grouped or pending. Each activation candidate still needs the existing main-route fixtures plus ordinary entry, quit/resume, zero duplicate grants, branch reliability and disabled rollback evidence for the exact candidate. [Browser verification policy](BROWSER_VERIFICATION.md)
