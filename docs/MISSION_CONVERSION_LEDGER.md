# Existing mission conversion and preservation ledger

[Machine-readable inventory](data/mission-conversion.json) · [Live campaign source guide](GALACTIC_CAMPAIGNS.md) · [Canon boundaries](lore/CANON.md)

The owner’s Veyra Burning Master Galactic Expansion directive authorizes assessing and planning future conversions, including The Convergence. Current base-game play stays available. Proposed revisions here are dormant, separate from literary catalogue entries, and provisional until their own implementation, verification and activation reviews. The assessment is tied to the frozen starting source recorded in the ledger.

Each row records an executable mission, local stage, or checkpoint. Identifiers such as `story:0` and `elyndra:0` are ledger locators for existing numeric source indices. They do not replace saved IDs. The machine-readable record also carries the existing purpose, participants, reusable environments and other assets, branch/payout state, dependencies, candidate changes and verification requirements.

Keep original content registered in the base game. For proposed expansion reuse, use separate registered campaign/node IDs and a scoped adapter for eligible prior outcomes. Default to missing optional knowledge when a player has not completed a local arc. Preserve source route and reward keys, witness consent and Hush revelation gates on older saves and rollback. Reuse shared native APIs and test isolated fixtures before promotion.

## The Uncounted Run

Proposed conversion campaign `the-uncounted-run-v2` in `base-game`. The memory is one chronological unit. Format-2 checkpoint recovery, fallback to Halden and borrowed-kit disposal precede any new scene activation.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `prologue:briefing` · Memory briefing | Bridge briefing, borrowed pilot controls | Record which workers authorized the journey before accepting the dispatch. |
| `prologue:flight` · Relay shuttle flight | Follow two guide rings | Require a practice approach that keeps the courier within civilian escort distance. |
| `prologue:battle` · Relay shuttle defence | Defend the relay shuttle | The protected courier carries a hearing date as well as a tally. |
| `prologue:chart` · First Kharuun skip | Navigate to Kharuun and begin descent | Send the new pilot to a public clinic staging pad to learn landing priority. |
| `prologue:landing` · Ashwater landing | Controlled descent, Land interaction | Introduce a pad crew responsible for closing the landing log. |
| `prologue:walk` · Cross to the relay | Ground traversal with temporary practice kit | Use the walk to show how receiving staff live beyond the official boundary. |
| `prologue:survey` · Inspect the abandoned tally | Interact with tally | Mark two entries as unconfirmed and leave their owners a correction channel. |
| `prologue:defend` · Clear relay interference | Ground encounter and temporary Hush | The local keeper must remain free to append a dissenting dispatch. |
| `prologue:confront` · Answer Lord Malek | Approach and dialogue transition | Give the memory pilot a clear obligation to protect the copy's custody. |
| `prologue:duel` · The lost duel | Guard and strike for a scripted survival interval | Measure success by keeping civilian testimony available through departure. |
| `prologue:listen` · Transmit the water manifest | Relay interaction and ground-to-bridge transition | Transmit a routing acknowledgment alongside the permitted figures so a receiver can later prove delivery. |
| `prologue:debrief` · Valech debrief | Cinematic teardown, tutorial recovery | Log the difference between a dispatch and a receipt as a gap to investigate in the present. |

Source [prologue.js](../js/prologue.js) · [prologue-state.js](../js/prologue-state.js) · [prologue-bridge.js](../js/prologue-bridge.js)

## Veyra Act I

Proposed conversion campaign `veyra-duty-roster` in `base-game`. Legacy story indices, nested revised stages, contact options, awarded items and Halden default entry must pass together.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `story:0` · Grease and Gravity / Awakening | Board Kestrel, flight lesson, Canopy landing, Ibb form, optional nested first Push | Have Marsh share a simple rule for community custody, then make Ibb's case test that rule under pressure. |
| `story:1` · The Broken Compass / The First Blade | Cantina talks, localized defence, optional first-blade gate | Let Tamsin seek a civilian liaison and make Tollo's instruction a disagreement about obligations. |
| `story:2` · Break Atmosphere / The Mentor | Atmospheric transit, docking, briefing, optional Varro lesson | Give Varro a duty roster that records when a civilian passenger may refuse a lift. |
| `story:3` · First Blood / The Dominion Hunter | Two-wave escort, optional relief pilot, optional dock duel | Test whether the squadron counts surviving vessels, people, and empty berths separately. |
| `story:4` · Put Out Its Eyes / The Lost Sanctuary | Three relay encounters, optional Hush lever and custody route | Use the interruption to reveal which civilian routes relied on the relay logs, then let Tacet keep two inconsistent readings. |
| `story:5` · Black Cargo / Forbidden Knowledge | Terminal interaction, heat recovery, witness/confidentiality choice | Separate transfer of physical access credentials from a protected record of their issuance. |
| `story:6` · Belly of the Beast / The Apprentice | Native ship combat, docking, reactor interaction, escape timer, optional apprentice beat | Treat the apprentice's ability to make an independent decision as the resulting test of instruction. |
| `story:7` · Meridian Falls / Lord Malek | Fleet battle, core encounter, optional communications and aftermath | Create a relay of accountability that starts after the carrier falls, with Malek retaining his own unresolved claim. |

Source [missions.js](../js/missions.js) · [act1-campaign.js](../js/act1-campaign.js) · [act1-state.js](../js/act1-state.js) · [first-watch.js](../js/first-watch.js) · [mission-cues.js](../js/mission-cues.js)

## Veyra Acts II–III

Proposed conversion campaign `veyra-public-works` in `base-game`. Existing Act III branches, world access and deep hall traversal remain intact. No imported clue resolves an open Hush mystery.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `story:8` · After the Fire: The Dark Buoy | Tether arrival, conversation, Hollow encounter | Find a lamp keeper who maintains a practical agreement with workers still employed by the old office. |
| `story:9` · After the Fire: The Hollow | Push/Pull plates, lesson and Anchorage relay | Teach how to record an unreliable observation before investigating an unreliable signature. |
| `story:10` · After the Fire: Still Water | Push, Pull, counterweight and Leap traversal | Allow a maintenance apprentice to record an alternative reading of the same signal. |
| `story:11` · After the Fire: The Counterweight | Foundry hall, Push/Pull mechanisms, cut and choose | Put the safe teaching under the control of people who maintain the channel. |
| `story:12` · The Quiet War: The Drowning | Witness conversation and first district liberation route | Collect a local resident's testimony before promising a citywide response. |
| `story:13` · The Quiet War: The Last Violet Flag | Second district liberation route and Court dialogue | Ask Hale to introduce a waitlist of civilian needs while the old office leaves its posts. |
| `story:14` · The Quiet War: A Public Count | Counterweight encounter with eligible allies, Court hearing, independent receipt custody | Give each mandate one local service that residents can challenge on a defined date. |

Source [veyra-campaign.js](../js/veyra-campaign.js) · [veyra-campaign-state.js](../js/veyra-campaign-state.js) · [veyra-campaign-rooms.js](../js/veyra-campaign-rooms.js) · [mission-cues.js](../js/mission-cues.js)

## The Convergence

Proposed conversion campaign `common-carrier-arbitration` in `second-republic-common-carrier-arbitration`. Preserve the existing early base-game route, independent worlds, stage re-entry, duration and neutral routes. A dormant later conversion uses its own scoped choices and its own authoring ID.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `cv_arrivals` · The Ship That Arrived | Compare three posters, choose witness terms, retrieve tender recorder and choose hearing/joint | Begin with a ferry-dependent neighbourhood setting its own criteria for reopening a cancelled voyage. |
| `cv_kharuun` · Water, Signed For | Ashwater inquiry, fallen-pod encounter and filter allocation | Ask a water co-op to decide who underwrites replacement filters when first accounts conflict. |
| `cv_elyndra` · The Kept Observation | Six tide marks, buoy recording and protected/open decision | Let witnesses establish a brief correction window for navigational broadcasts. |
| `cv_chandra` · A Head Count | Three resident interviews and Assembly decision | Audit a volunteer relief rota whose entries erase residents who cannot attend in person. |
| `cv_habes` · The Courtesy of the House | Fictional orbital encounter, land at Glassmere, compare reception book and bill | Ask whose insurance applies when a passenger voyage misses a sheltered berth. |
| `cv_margin` · The New Hope | Lamp sequence, freighter rendezvous, branching escort and care arrangement | Let the stranded vessel's quartermaster decide whether to request a public resupply or a private evacuation. |
| `cv_table` · Terms at the Table | Zenith arrival, five witness interactions, amendable clause hearing | Convene an independent common-carrier arbitration whose jurisdiction ends at the passenger pier. |
| `cv_lane` · The Next Departure | Fictional convoy crossing, conditional escort and arrival epilogue | Carry out a public demonstration of the compact and open a dispute channel on the first return fare. |

Source [convergence-state.js](../js/convergence-state.js) · [convergence.js](../js/convergence.js) · [convergence-script.js](../js/convergence-script.js) · [mission-cues.js](../js/mission-cues.js)

## City Beneath

Proposed conversion campaign `lamplighters-appeal` in `lost-institutions-lamplighters-appeal`. Validate the twelve-job route, consent and independent endings. Keep this local route playable without a Veyra Act II or expansion completion requirement.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `ug1` · Names on the Wall | Three leads, yard encounter, rescue and three-way custody | Have the tally house distinguish an unexplained absence from a person declining to report for work. |
| `ug2` · The Long Drain | Travel to rival territory in chosen order and compare ledgers | Let each crew file its own corrected account without ceding its access claim. |
| `ug3` · Ledger of the Low | Three pressure readings and Sprat invitation | Make Sprat propose an explicit boundary for where his account can be used. |
| `ug4` · A Seat at the Table | Parley and alternate allies | Require each backer to publish the limit of its rescue remit. |
| `ug5` · The Quiet Works | Service route, papers or encounter, then disposition | Open a narrow public right to appeal with the least exposing evidence the player secured. |
| `ug6` · Archivist Venn | Reading-room encounter plus release/detain | Hear a clerk explain how they would resign from a harmful process without surrendering the witness archive. |
| `ug7` · Hear the Door | Push, Pull, Leap and custody choice | Test whether publication creates an obligation to teach every applicant or only those able to witness safely. |
| `ug8` · Ground Truth | Pillar encounter, read meters, choose guard | Treat the watch as a rotating community duty whose authority ends with its shift. |
| `ug9` · The Floor Votes | Footings scene and consent decision | Center the community's right to revise the rescue agreement through a witness review. |
| `ug10` · Last Lift Down | Rigging/lift encounter and three access rules | Distinguish getting the final crew across from choosing who pays for future crossings. |
| `ug11` · The Bell | Annex traverse, confrontation and three resolutions | Let the Floor define the first practical obligation after the decision. |
| `ug12` · Floor and Sky | Boundary walk, discussions and epilogue | Give one resident the right to lodge a later repair appeal whatever the ending. |

Source [underground.js](../js/underground.js) · [veyra-underground.js](../js/veyra-underground.js) · [veyra-campaign-state.js](../js/veyra-campaign-state.js) · [mission-cues.js](../js/mission-cues.js)

## Kharuun water campaign

Proposed conversion campaign `kharuun-water-stewards` in `base-game`. All five acts preserve local evidence, outcome enums, transport and neutral access. Optional frontier callbacks continue on the existing local state.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `kharuun-main-1` · The Dry Line | Dustrunner, coupling salvage, wreck encounter, mast choice, well report | Give households a choice over who can contest meter errors once water returns. |
| `kharuun-main-2` · The Price of Water | Canal travel, weir encounter or agreement, relay of terms | Give the repair crews an explicit claim to downtime and maintenance regardless of supplier. |
| `kharuun-main-3` · What the Reach Remembers | Locate three marks, compare hypotheses, choose custody | Set up a public witness calendar so survey rights can expire when a claim fails. |
| `kharuun-main-4` · Irongrave’s Ledger | Visit Glass/Redscar/Irongrave; choose audit, restitution or withdrawal | Return power to a receiving clerk who can reopen a case without traveling back to the district that charged them. |
| `kharuun-main-5` · The Thirsting World | Travel to witnesses, convene a sitting, change settlement prices | Write a public review date into all three settlements and show the cost of keeping it. |

Source [kharuun.js](../js/kharuun.js) · [khstory.js](../js/khstory.js) · [khact2.js](../js/khact2.js) · [khact3.js](../js/khact3.js) · [khact45.js](../js/khact45.js)

## Elyndra Open Charter

Proposed conversion campaign `elyndra-witness-charter` in `base-game`. Preserve six registered site routes, charter state and paid rewards, repeatable surveys and later optional investigations.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `elyndra:0` · The Terms of Observation | Meet Sere and enter a local charter | Ask each new witness to decide where their first observation may be kept. |
| `elyndra:1` · The Living Record | Travel to Verdant Reach, inspect study marker | Allow a ranger to mark a missed observation honestly so later researchers do not read absence as a zero. |
| `elyndra:2` · A Licence to Take | Shattered Coast site and signed manifest interaction | Let residents challenge custody of a stamped salvage load without blocking commercial access. |
| `elyndra:3` · Above the Rain | Skyroot transfer and research record | Record which reading had a calibration witness, and let later researchers judge either reading. |
| `elyndra:4` · The Unassigned Stone | Walk the basin and operate field marker | Let site maintainers record a right to leave an object unattributed regardless of donor pressure. |
| `elyndra:5` · The Pressure Gallery | Traverse protected approach and inspect read point | Show how a worker decides whether a confidential log can support a public maintenance notice. |
| `elyndra:6` · The Right to Refuse | Return with recorded observations and choose preserve/licensed/sealed | Give stakeholders a bounded review after their first active decision on the three routes. |

Source [elyndra-data.js](../js/elyndra-data.js) · [elyndra.js](../js/elyndra.js)

## Chandra Assembly docket

Proposed conversion campaign `chandra-public-works-docket` in `base-game`. Validate all four enacted combinations, distinct accountability callbacks, market effects and lower gate for neutral travel.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `chandra:0` · A Public Receipt: commission | Assembly interaction and carriage claim | Give claimants a safe way to prove an unserved request before filing a complaint. |
| `chandra:1` · A Public Receipt: ministry copy | Ministry evidence conversation | Let the auditor acknowledge the limits of his office without waiving accountability. |
| `chandra:2` · A Public Receipt: archive copy | Archive records interaction | Ask the keeper to separate conflict disclosure from authorization to name a household. |
| `chandra:3` · A Public Receipt: college terms | College consultation and branch | Give people who disagree with a report a defined opportunity to respond. |
| `chandra:4` · The Common Table: delegation | Accredited delegation conversation | Ask the delegation to file its authority in writing for the household services it speaks for. |
| `chandra:5` · The Common Table: watershed | Garden records and watershed consultation | Provide a redacted operational baseline to the service staff regardless of how the case closes. |
| `chandra:6` · The Common Table: proposal | Return to Assembly and select reform | Have the next scheduled date carry a specific service measure the public can question. |
| `chandra:7` · The Open Ledger: witness | Public witness table conversation | Record at least one dissent before the clerk compiles a recommendation. |
| `chandra:8` · The Open Ledger: ratification | Assembly sitting, local market and trust effects | Invite residents to document the next delivery at any lawful public counter. |

Source [chandra-data.js](../js/chandra-data.js) · [chandra-campaign.js](../js/chandra-campaign.js)

## A Crown Held in Trust

Proposed conversion campaign `habes-public-charter` in `base-game`. Preserve evidence masks, distinct market effects, no compulsory House ties and service continuation on closing.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `habes-main-1` · The Unwritten Seat | Accept public charter witness role, compare two evidence records, public opening | Set a limit to how long a difficult temporary vacancy can be hidden in a routine report. |
| `habes-main-2` · The Price of Passage | Visit two estates/accounts, read evidence and propose compact | Separate maintenance and passenger obligations and ask travelers who paid twice to audit the continuing terms. |
| `habes-main-3` · A Charter for Tomorrow | Registry vote, close public account, branch clauses change markets | Set the charter's first review around a measurable resident benefit. |

Source [habes-story.js](../js/habes-story.js) · [habes-data.js](../js/habes-data.js)

## The Second Register

Proposed conversion campaign `habes-renewal-record` in `generational-legacy-habes-renewal-record`. Carry main Habes policy forward without overriding it. Preserve all three axes of choice and four renewal outcomes.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `habes-court:1` · The Second Register: archive and sky log | Inspect archive and star almanac | Ask if the public copy failed through routine retirement of old records and keep rival accounts accessible. |
| `habes-court:2` · The Second Register: the House claims | Two House conversations | Require each House to identify an affected service and actual delegated authority. |
| `habes-court:3` · The compact marriage | Betrothal, refusal or carrying letters | Have the two participants define a private timetable separately from whatever the Houses sign. |
| `habes-court:4` · The pilots’ claim | Interview harbor master, open ledger, propose seat/role/refuse | Let pilots apply their proposed remit first to a public berth appeal. |
| `habes-court:5` · The order above Habes | Read order in Habes orbit | Introduce a civilian service interruption whose passengers can request a correction. |
| `habes-court:6` · The unsigned order | Return the order to lectern and decide | Choose whether a current passenger incident needs a time-limited protective seal. |
| `habes-court:7` · The renewal council | Council meeting and ending resolver | Require a named official to publish when the ruling takes administrative effect and give residents a neutral inquiry route. |

Source [habes-court.js](../js/habes-court.js) · [habes-data.js](../js/habes-data.js) · [habes-petition.js](../js/habes-petition.js)

## Companion dossiers

Proposed conversion campaign `veyra-companion-dossiers` in `base-game`. Preserve optionality, relationships and one-time awards. Separate companion influence from companion appearance and support.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `vc_tamsin` · Berth Four | Two leads, consent and potential final-fight support | Let a berth applicant document the refusal separately from the candidate chosen for relief. |
| `vc_deke` · The Empty Roll | Two leads, carrier report and trust choice | Let Deke choose when the deck records a pilot's absence and when their family hears it. |
| `vc_moth` · A Name Unfiled | Annex access, search, witness and custody choice | Let a subject correct their own record and decide whether a future clerk may look it up. |
| `vc_vane` · Three of the Six Cuts | Three visits and method/custody conversation | Ask a workshop apprentice to identify one trace independently and keep misreadings as useful evidence. |
| `ug_sprat` · The Name on the Other Side | Carry strongbox witness evidence to the lamp crew, choose filing | Let Sprat set a practical limit on disclosure for later service assignments. |

Source [veyra-campaign.js](../js/veyra-campaign.js) · [veyra-underground.js](../js/veyra-underground.js) · [companions.js](../js/companions.js) · [companion-lines.js](../js/companion-lines.js) · [relations.js](../js/relations.js) · [mission-cues.js](../js/mission-cues.js)

## The Hush calling

Proposed conversion campaign `veyra-teaching-obligation` in `base-game`. Preserve opening route, memory kit separation and alternate legacy acquisition. No playable expansion is a prerequisite.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `hushQ:0` · What the Noise Hides | Collect echo observations, enter Hollow, gain stillblade, optional revised training | Use a mentor's trust to award a teaching obligation that survives the first successful lesson. |
| `hushQ:1` · Three Quiet Rooms | Investigate Anchorage and Old Sorrow leads, return keepsakes. | Treat each item's owner as a possible teacher with the right to refuse a public retelling. |

Source [missions.js](../js/missions.js) · [act1-campaign.js](../js/act1-campaign.js) · [act1-state.js](../js/act1-state.js) · [hush-disciplines.js](../js/hush-disciplines.js)

## Valech testimony

Proposed conversion campaign `valech-receiving-copy` in `base-game`. Dispatch, contact and final custody are distinct beats. Local mandate and testimony outcomes coexist.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `arc.valech.receipt` · Unacknowledged cargo receipt | Read an optional workshop dispatch. | Make the receipt the player's first opportunity to choose between public and case-level access. |
| `arc.valech.contact` · Relief relay | Anchorage callback scans the two receipts. | Allow the receiving crew to correct the allocation before it becomes a political talking point. |
| `arc.valech.custody` · Evidence custody | Court testimony and four custody outcomes. | Make the remedy enforceable without amending the chosen government. |

Source [valech-campaign.js](../js/valech-campaign.js) · [valech-state.js](../js/valech-state.js) · [veyra-campaign.js](../js/veyra-campaign.js) · [mission-cues.js](../js/mission-cues.js)

## Veyra branching local jobs

Proposed conversion campaign `veyra-neighbourhood-work` in `base-game`. Preserve donor routes, payouts, expiry/reoffer behavior and branch-specific economics.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `quest_heist` · The assessor’s ledgers | Strongroom approach, retrieve records, then burn or sell | Give debtors a way to contest seized belongings with or without a surviving common copy. |
| `quest_rescue` · Below the waterline | Traverse the pumping space, locate workers and divert water. | Give residents a chance to record which service was lost so they can request a repair later. |
| `quest_investigation` · Thin medicine | Interview sources and compare receipts then decide how to expose findings. | Have a patient organization set the next independent sampling interval. |
| `quest_escort` · The grain run | Fictional escort, route navigation and allocation. | Let grain recipients audit delivery weights without permission from their supplier. |
| `quest_rivalry` · Beaten to it | Timed flight and rivalry outcomes. | Use the race result to negotiate a shared lane with open entry for new flyers. |

Source [quests.js](../js/quests.js) · [quest-lines.js](../js/quest-lines.js) · [mission-cues.js](../js/mission-cues.js)

## Kindling institutional arc

Proposed conversion campaign `kindling-duty-register` in `base-game`. Preserve faction standing and progression, before/after victory variants and independent Veyra government selection.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `fac_kin1` · Quiet Exit | Negotiation, purchase or encounter and family escort | Let the family choose an independent receiving contact. |
| `fac_kin2` · The Commander’s Arithmetic | Fictional flight encounter and conditional cargo disposition | Give the maintenance crew an agreed minimum delivery and ask command to record the cost. |
| `fac_kin3` · The Runner | Investigate contacts, recover evidence and choose a hearing party | Let a witness insist on recording the runner's own explanation before any decision. |
| `fac_kin4` · After the Lid | Office encounter with pre/post win variants, three-way agreement | Name an ordinary duty each leadership model is responsible for after review. |

Source [kindling.js](../js/kindling.js) · [factionlife.js](../js/factionlife.js) · [mission-cues.js](../js/mission-cues.js)

## Five-world side stories

Proposed conversion campaign `world-service-cases` in `base-game`. Retain local state and discovery gates. Pack hooks read opted-in local outcomes through explicit adapters with safe defaults.

| Existing identifier and route | Native gameplay | Proposed narrative purpose |
| --- | --- | --- |
| `fac_names` · Three Names | Court and Sump leads, reporting extent and Tamsin's response. | Let each surviving witness authorize a distinct part of the account. |
| `crew_bowl` · The Second Bowl | Find bowl and sweeping book, make a choice with Ilse. | Ask Ilse to lead an exchange on whether borrowed objects can be returned with a disputed history. |
| `road_seals` · Water Under Seal | Branching pickup and civilian delivery through existing chart. | Create a civic service promise that a delayed shipment can trigger for repairs. |
| `journey` · A Light for the Long Way | Find parts, fly navigation legs and assess the local obstacle. | Introduce a route that the lamp keepers can reopen without a fleet escort. |
| `khgreen` · The Common Step | Local inquiry and maintenance terms. | Let dry and green cooperatives share a service rota while retaining separate receipts. |
| `kharuun:field-survey` · Wind Ledger Field Survey / The Spare Strips | Read three field lamps and decide a recipient for spare strips. | Tie a supply handover to the next public sample date. |
| `elyndra:consultation` · The Unpublished Interval | Complete studies, collect two accounts, choose method or community custody. | Make a missing observation a teachable appeal of the report's claimed confidence. |
| `elyndra:compact` · The Heat Between / The Basin Accord | Paired gauge, witness interviews, publication and custody choices. | Ask workers and citizens to agree on a local index that never identifies night-shift staff. |
| `elyndra:second-tally` · The Second Tally | Travel to existing sites and verify readings and testimony. | Give fishers a binding correction channel before the next sampling window. |
| `chandra:reflection` · Watershed Reflection Circuit | Visit three stops in order and reflect on evidence. | Let a caretaker give multiple valid interpretations of a seasonal datum after observation. |
| `chandra:fold` · Hall of the Folded Sky | Western sites, scoped inquiry and readings. | Give caretakers control over when an outside observer can file a public description. |
| `habes:independent-review` · Independent review | Accept review, inspect at Silverfall, return to registry. | Let the paid review formally close with no discrepancy, to teach the value of verifying an ordinary result. |
| `habes:two-keys` · The Two Keys | Read Aulren, Tessivar and Silverfall copies, choose public service mediation. | Recast trusteeship training around who can refuse to certify an expense. |
| `habes:invitation` · The Open Invitation | Liaison decision, hear the Houses, endorse a reception. | Give residents a right to decline being claimed as guests while keeping gallery entry public. |
| `habes-court:8` · The First Petition | Hear two witnesses, rule, verify and file a practical public berth register. | Let a second harbor adopt one part of the local ruling only after a resident verifies it. |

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
