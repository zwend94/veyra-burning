import json
from collections import Counter
from pathlib import Path

base = Path('/workspace/veyra-burning')
groups = {
    'uncounted-run': ('The Uncounted Run', 'base', 'the-uncounted-run-v2', 'historical-memory', 'Veyra bridge, Kharuun flats and relay', 'flags.prologue', 'prologue.js prologue-state.js prologue-bridge.js', 'prologue.mjs', 'The memory is one chronological unit. Format-2 checkpoint recovery, fallback to Halden and borrowed-kit disposal precede any new scene activation.'),
    'veyra-act-one': ('Veyra Act I', 'base', 'veyra-duty-roster', 'present', 'Veyra surface and orbit', 'story, step, flags.act1, flags.won', 'missions.js act1-campaign.js act1-state.js first-watch.js mission-cues.js', 'act1-route.mjs veyra-campaign.mjs', 'Legacy story indices, nested revised stages, contact options, awarded items and Halden default entry must pass together.'),
    'veyra-continuation': ('Veyra Acts II–III', 'base', 'veyra-public-works', 'after-meridian', 'Veyra city, ancient halls and orbit', 'story, step, flags.veyraCampaign, flags.deepl', 'veyra-campaign.js veyra-campaign-state.js veyra-campaign-rooms.js mission-cues.js', 'veyra-campaign.mjs campaign-persistence.mjs', 'Existing Act III branches, world access and deep hall traversal remain intact. No imported clue resolves an open Hush mystery.'),
    'convergence': ('The Convergence', 'second-republic', 'common-carrier-arbitration', 'present-after-tutorial', 'Five existing planets and Zenith Exchange', 'flags.convergence and job.kind', 'convergence-state.js convergence.js convergence-script.js mission-cues.js', 'convergence.mjs', 'Preserve the existing early base-game route, independent worlds, stage re-entry, duration and neutral routes. A dormant later conversion uses its own scoped choices and its own authoring ID.'),
    'city-beneath': ('City Beneath', 'lost-institutions', 'lamplighters-appeal', 'present', 'Veyra Silt, Footings and Undercroft', 'flags.ug and job.kind', 'underground.js veyra-underground.js veyra-campaign-state.js mission-cues.js', 'campaign-persistence.mjs', 'Validate the twelve-job route, consent and independent endings. Keep this local route playable without a Veyra Act II or expansion completion requirement.'),
    'kharuun-water': ('Kharuun water campaign', 'base', 'kharuun-water-stewards', 'present', 'Kharuun surface', 'flags.kharuun, flags.kharuun.act2 through act5', 'kharuun.js khstory.js khact2.js khact3.js khact45.js', 'kharuun-state.mjs kharuun-reach.mjs kharuun-frontier.mjs', 'All five acts preserve local evidence, outcome enums, transport and neutral access. Optional frontier callbacks continue on the existing local state.'),
    'elyndra-charter': ('Elyndra Open Charter', 'base', 'elyndra-witness-charter', 'present', 'Elyndra surface', 'flags.elyndra.step and flags.elyndra.choice', 'elyndra-data.js elyndra.js', 'elyndra.mjs', 'Preserve six registered site routes, charter state and paid rewards, repeatable surveys and later optional investigations.'),
    'chandra-docket': ('Chandra Assembly docket', 'base', 'chandra-public-works-docket', 'present', 'Chandra surface', 'flags.chandra.step, response and reform', 'chandra-data.js chandra-campaign.js', 'chandra.mjs chandra-narrative.mjs', 'Validate all four enacted combinations, distinct accountability callbacks, market effects and lower gate for neutral travel.'),
    'habes-charter': ('A Crown Held in Trust', 'base', 'habes-public-charter', 'present', 'Habes Glassmere, Aulren and Tessivar', 'flags.habes.step, .evidence, .choice', 'habes-story.js habes-data.js', 'habes.mjs', 'Preserve evidence masks, distinct market effects, no compulsory House ties and service continuation on closing.'),
    'habes-court': ('The Second Register', 'generational-legacy', 'habes-renewal-record', 'after-habes-charter', 'Habes surface and orbit', 'flags.habesCourt', 'habes-court.js habes-data.js habes-petition.js', 'habes-court.mjs', 'Carry main Habes policy forward without overriding it. Preserve all three axes of choice and four renewal outcomes.'),
    'companion-dossiers': ('Companion dossiers', 'base', 'veyra-companion-dossiers', 'present', 'Veyra and Long Patience', 'flags.veyraCampaign.companions, flags.ug.spratWitness, flags.rel and job.kind', 'veyra-campaign.js veyra-underground.js companions.js companion-lines.js relations.js mission-cues.js', 'veyra-campaign.mjs companions.mjs', 'Preserve optionality, relationships and one-time awards. Separate companion influence from companion appearance and support.'),
    'calling': ('The Hush calling', 'base', 'veyra-teaching-obligation', 'present', 'Sump, Hollow, Anchorage and Old Sorrow', 'flags.hushQ, flags.keepsakes, flags.blade and flags.act1', 'missions.js act1-campaign.js act1-state.js hush-disciplines.js', 'act1-route.mjs campaign-persistence.mjs', 'Preserve opening route, memory kit separation and alternate legacy acquisition. No playable expansion is a prerequisite.'),
    'valechtally': ('Valech testimony', 'base', 'valech-receiving-copy', 'present', 'Halden, Anchorage and Sovereign Court', 'flags.arc.valech', 'valech-campaign.js valech-state.js veyra-campaign.js mission-cues.js', 'campaign-persistence.mjs veyra-campaign.mjs', 'Dispatch, contact and final custody are distinct beats. Local mandate and testimony outcomes coexist.'),
    'branching-jobs': ('Veyra branching local jobs', 'base', 'veyra-neighbourhood-work', 'present', 'Veyra surface and city approaches', 'flags.quests and job.kind', 'quests.js quest-lines.js mission-cues.js', 'quests.cjs', 'Preserve donor routes, payouts, expiry/reoffer behavior and branch-specific economics.'),
    'kindling': ('Kindling institutional arc', 'base', 'kindling-duty-register', 'present', 'Veyra Court, Sump, Cinder and orbit', 'flags.arc.kin and job.kind', 'kindling.js factionlife.js mission-cues.js', 'kindling.cjs', 'Preserve faction standing and progression, before/after victory variants and independent Veyra government selection.'),
    'optional-stories': ('Five-world side stories', 'base', 'world-service-cases', 'present', 'World-specific route documented per record', 'World-specific flag or job.kind', '', '', 'Retain local state and discovery gates. Pack hooks read opted-in local outcomes through explicit adapters with safe defaults.'),
}
special = {
    'fac_names': ('tamsin.js mission-cues.js', 'companions.mjs', 'flags.arc.names and job.kind'),
    'crew_bowl': ('companions.js companion-lines.js', 'companions.mjs', 'flags.crew, flags.rel and job.kind'),
    'road_seals': ('open-road.js', 'open-road.mjs', 'flags.road and job.kind'),
    'journey': ('journey.js', 'saves.mjs', 'flags.trip and job.kind'),
    'khgreen': ('khgreen-campaign.js khgreen-state.js', 'kharuun-green-browser.cjs', 'flags.kharuun.green'),
    'kharuun:field-survey': ('khact3.js', 'kharuun-reach.mjs', 'flags.kharuun.act3.field, .samples and .lampPlan'),
    'elyndra:consultation': ('elyndra.js elyndra-data.js', 'elyndra.mjs', 'flags.elyndra.consultationChoice'),
    'elyndra:compact': ('elyndra-compact.js elyndra-compact-state.js', 'elyndra-compact-browser.cjs', 'flags.elyndra.compact'),
    'elyndra:second-tally': ('elyndra-archipelago-activity.js elyndra-second-tally.js', 'elyndra-second-tally.cjs', 'flags.elyndra.secondTally'),
    'chandra:reflection': ('chandra-reflection.js chandra-campaign.js', 'chandra-reflection-fixture.cjs', 'local circuit fixture'),
    'chandra:fold': ('chandra-fold.js chandra-fold-state.js', 'chandra-fold-browser.cjs', 'flags.chandra.fold'),
    'habes:independent-review': ('habes-story.js habes-data.js', 'habes.mjs', 'flags.habes.review'),
    'habes:two-keys': ('habes-story.js habes-civic.js', 'habes.mjs', 'flags.habes.civic.mediation'),
    'habes:invitation': ('habes-story.js habes-civic.js mission-cues.js', 'habes.mjs', 'flags.habes.civic.reception'),
    'habes-court:8': ('habes-court.js habes-petition.js', 'habes-first-petition.cjs', 'flags.habesCourt.petition'),
}
major = tuple(groups)[:10]
dependencies = {
    'cv_kharuun': ['cv_arrivals'], 'cv_elyndra': ['cv_kharuun'], 'cv_chandra': ['cv_kharuun'], 'cv_habes': ['cv_kharuun'],
    'cv_margin': ['cv_elyndra', 'cv_chandra', 'cv_habes'], 'cv_table': ['cv_margin'], 'cv_lane': ['cv_table'],
    'habes-court:1': ['habes-main-3'],
}

def source_paths(names, directory):
    out = [f'{directory}/{n}' for n in names.split()]
    for path in out:
        assert (base / path).is_file(), path
    return out

records = []
current = None
previous = None
for line in Path('/workspace/scratch/veyra-mission-rows.txt').read_text().splitlines():
    if line.startswith('@'):
        current = line[1:]
        previous = None
        continue
    content, title, cast, purpose, gameplay, assets, revised, mods, rewards = line.split('|')
    old, pack, campaign, era, setting, state, src, tests, gate = groups[current]
    if content in special:
        src, tests, state = special[content]
    if current == 'convergence':
        target_pack = 'second-republic-common-carrier-arbitration'
    elif current == 'city-beneath':
        target_pack = 'lost-institutions-lamplighters-appeal'
    elif current == 'habes-court':
        target_pack = 'generational-legacy-habes-renewal-record'
    else:
        target_pack = 'base-game'
    if current == 'uncounted-run':
        locator = {'type': 'checkpoint', 'value': content.split(':')[1]}
    elif current.startswith('veyra-'):
        locator = {'type': 'story-index', 'value': int(content.split(':')[1])}
    elif current == 'elyndra-charter' or current == 'chandra-docket' or current == 'habes-court':
        locator = {'type': 'local-step', 'value': int(content.split(':')[1])}
    elif current in ('convergence', 'city-beneath', 'companion-dossiers', 'branching-jobs', 'kindling'):
        locator = {'type': 'job-kind', 'value': content}
    elif content.startswith(('kharuun-main-', 'habes-main-')):
        locator = {'type': 'telemetry-mission-id', 'value': content}
    else:
        locator = {'type': 'ledger-alias', 'value': content}
    if current == 'convergence':
        needs = dependencies.get(content, [])
    elif current == 'veyra-continuation' and previous is None:
        needs = ['story:7']
    elif current == 'habes-court' and previous is None:
        needs = dependencies[content]
    elif current in major or current == 'kindling':
        needs = [previous] if previous else []
    else:
        needs = []
    if content == 'chandra:2':
        rewards = '200 credits and docket stage'
    if content == 'chandra:3':
        rewards = '70 XP and publish/mediate'
    if content == 'chandra:5':
        rewards = '350 credits and docket stage'
    if content == 'chandra:6':
        rewards = '100 XP and review/sunset'
    if content == 'chandra:8':
        rewards = '850 credits, 150 XP and one enacted pair'
    if content == 'kharuun-main-2':
        rewards = '450 or 700 credits at weir settlement plus 350 at Hadda, XP and deal/fight'
    records.append({
        'existingContentId': content, 'sourceLocator': locator, 'title': title, 'originalCampaignAssignment': old,
        'kind': 'major-checkpoint' if current == 'uncounted-run' else 'major-mission' if current in major else 'supporting-story',
        'sourceGroup': current, 'originalCharacterAssignments': cast.split(', '), 'currentNarrativePurpose': purpose,
        'implementedGameplay': gameplay, 'reusableAssetsAndEnvironments': assets, 'existingRewardsAndState': rewards,
        'sourceFiles': source_paths(src, 'js'), 'existingSaveFields': state, 'newExpansionAssignment': target_pack,
        'expansionFamily': None if pack == 'base' else pack, 'newCampaignAssignment': campaign,
        'proposedChronology': era, 'setting': setting,
        'disposition': 'proposed-base-revision' if pack == 'base' else 'preserve-base-with-proposed-expansion-reuse',
        'revisedNarrativePurpose': revised, 'requiredModifications': mods, 'existingRouteDependencies': needs,
        'proposedExpansionDependencies': ['base-game'] if pack != 'base' else [],
        'preservationStatus': 'existing-source-retained', 'integrationStatus': 'proposed-dormant',
        'verificationStatus': 'source-inventory-only', 'activationRequirements': gate,
        'verificationRequirements': {
            'baselineFixtures': source_paths(tests, 'tests'),
            'conversion': 'Verify ordinary desktop and phone entry, save resume at source checkpoint, choice-specific result, once-only reward and disabled rollback on the exact activation candidate.'
        },
    })
    previous = content

reuse = [
    ('named-contacts', 'Character, companion and faction records', 'people.js companions.js companion-lines.js relations.js factions.js bonds.js', 'Native relationship continuity, provisional companion dossiers and institutional side stories.', 'Source cast assignments are mission-level. Per-contact lifetimes, recurring identities and availability audit remain open.'),
    ('faction-side-content', 'Faction, independent and repeatable encounter pools', 'factionlife.js tierjobs.js orbit-battles.js activities.js journey.js missions.js aloftjobs.js', 'Retain as optional institutional work, competitive activities, space assistance and repeatable encounters.', 'Individual procedural encounter seeds and scaling variants remain native.'),
    ('veyran-local-work', 'Ambient local jobs and settlement encounters', 'footlife.js siltlife.js deepslife.js deeplife.js interiorlife.js', 'Retain as neighbourhood work, local assistance, optional history and civilian encounters.', 'Individual emitters, ambient lines and routine scenes remain source-owned.'),
    ('companion-staging', 'Companion rigs, animations, conditions and recruitment', 'companions.js people.js companion-lines.js relations.js', 'Publish isolated fixture scenarios for new party paths without writing normal saves.', 'Resolve companion role collisions only after a continuity review.'),
    ('native-locations', 'Original geometry and live scene entry points', 'districts.js world.js universe.js kharuun.js elyndra.js chandra.js habes.js zenith-hub.js veyra-campaign-rooms.js', 'Register reusable site fixtures, compatible collisions and travel staging through existing scene ownership.', 'No relocation, clone or third-party geometry implied.'),
    ('cinematic-primitives', 'Prologue films, earned cues and contextual dialogue', 'prologue-bridge.js mission-cues.js campaign-cinematics.js', 'Keep earned identifiers and presentation primitives. Author new original cues through the same controller.', 'Each existing cue remains in source by stable key; stage text, camera and seen flags require per-cue review before changing that cue.'),
    ('local-civil-work', 'Planetary local civic work and extraplanetary services', 'khact45.js elyndra-archipelago-activity.js elyndra-shift.js elyndra-cinder-practice.js chandra-campaign.js chandra-orbit-civic.js habes-story.js habes-orbit.js', 'Retain side content as independent regional service, survey or work after campaigns.', 'These remain native regional activities. Fixed authored follow-ups can get separate mission rows when worker ownership is confirmed.'),
    ('first-watch', 'Lift Nine route and Sallow callback', 'first-watch.js missions.js', 'Keep the public notice and optional relief pilot in the base and offer squadron vignette reuse.', 'Retain flags and has-a-volunteer variant of First Blood.'),
    ('post-war-lifts', 'Halden lift noticeboard', 'veyra-campaign.js veyra-campaign-state.js', 'Keep as a Veyra service follow-up or use its approach in related expansion disputes.', 'Keep totals and willing witnesses outcomes separate from mandates and no second campaign payment.'),
    ('release-pending-branches', 'Unintegrated recovery and place candidates', '', 'Hold for native worker disposition and reconcile against actual merge order.', 'Open checkpoints are comparison inputs. They are neither main inventory nor counted as implemented here.'),
    ('rewards', 'Existing progression, item and economic hooks', 'commerce.js saves.js rpg.js economy.js vehicle-state.js journal.js', 'Retain grant keys, inventory items, XP, shop terms, ownership, standing and subject-specific choice keys.', 'Reuse validated pathways. Preserve rewards already recorded on legacy saves.'),
    ('registered-assets', 'Asset catalogue, attribution and bounded acquisition', 'asset-index.js asset-library.js asset-places.js zenith-hub.js', 'Reuse verified provenance and leases in native sites or an isolated Zenith fixture.', 'Asset-instance inventory remains in the existing index and placement ledger. Unassigned assets remain registered.'),
]
reuse = [{'id': i, 'content': c, 'sourceFiles': source_paths(s, 'js'), 'futureUse': f, 'scopeOrOutstandingAssessment': o,
          'preservationStatus': 'kept-in-source', 'integrationStatus': 'no-conversion-activated'} for i,c,s,f,o in reuse]

data = {
    'schemaVersion': 1,
    'assessmentBaseline': '58ffb3da3cac092b66921540008e99bfdd17355c',
    'status': 'planning-only',
    'campaigns': [
        {'id': key, 'title': g[0], 'proposedCampaign': g[2], 'provisionalEra': g[3], 'setting': g[4],
         'sourceFiles': source_paths(g[6], 'js'), 'activationRequirements': g[8]}
        for key, g in groups.items()
    ],
    'missions': records,
    'reusableContent': reuse,
    'nativeSourceIndexes': json.loads(Path('/workspace/scratch/veyra-native-id-index.json').read_text()),
}
assert len({row['existingContentId'] for row in records}) == len(records)
(base / 'docs/data/mission-conversion.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
out = [
    '# Existing mission conversion and preservation ledger', '',
    '[Machine-readable inventory](data/mission-conversion.json) · [Live campaign source guide](GALACTIC_CAMPAIGNS.md) · [Canon boundaries](lore/CANON.md)', '',
    'The owner’s Veyra Burning Master Galactic Expansion directive authorizes assessing and planning future conversions, including The Convergence. Current base-game play stays available. Proposed revisions here are dormant, separate from literary catalogue entries, and provisional until their own implementation, verification and activation reviews. The assessment is tied to the frozen starting source recorded in the ledger.', '',
    'Each row records an executable mission, local stage, or checkpoint. Identifiers such as `story:0` and `elyndra:0` are ledger locators for existing numeric source indices. They do not replace saved IDs. The machine-readable record also carries the existing purpose, participants, reusable environments and other assets, branch/payout state, dependencies, candidate changes and verification requirements.', '',
    'Keep original content registered in the base game. For proposed expansion reuse, use separate registered campaign/node IDs and a scoped adapter for eligible prior outcomes. Default to missing optional knowledge when a player has not completed a local arc. Preserve source route and reward keys, witness consent and Hush revelation gates on older saves and rollback. Reuse shared native APIs and test isolated fixtures before promotion.', '',
]
for key, g in groups.items():
    subset = [row for row in records if row['sourceGroup'] == key]
    target = subset[0]['newExpansionAssignment']
    out.extend([f'## {g[0]}', '',
                f'Proposed conversion campaign `{g[2]}` in `{target}`. {g[8]}', '',
                '| Existing identifier and route | Native gameplay | Proposed narrative purpose |', '| --- | --- | --- |'])
    for r in subset:
        out.append(f"| `{r['existingContentId']}` · {r['title']} | {r['implementedGameplay']} | {r['revisedNarrativePurpose']} |")
    if g[6]:
        out += ['', 'Source ' + ' · '.join(f'[{p}](../js/{p})' for p in g[6].split())]
    out.append('')
out += ['## Reusable content catalogue', '',
        '| Reusable source | Proposed use and limits |', '| --- | --- |']
for item in reuse:
    out.append(f"| {item['content']} | {item['futureUse']} {item['scopeOrOutstandingAssessment']} |")
out += ['', 'The machine ledger also indexes each existing earned cinematic by cue ID, the active field companion IDs and the branching local quest dialogue keys. Asset instances and attribution remain in the [asset placement ledger](ASSET_UTILIZATION.md) and [credits](../assets/CREDITS.md). The [cinematic contract](CAMPAIGN_CINEMATICS.md) and [Zenith integration contract](ZENITH_EXCHANGE.md) continue to govern new additions.', '',
        '## Branch reconciliation and acceptance', '',
        'Coordinate narrative and scene ownership with Dot, Duet and the active Codex cinematics owner before changing an existing source route. Open PR #274 overlaps Convergence, prologue, mission entry, saves and earned cues. #281 covers the prologue and cinematics. #278 and #270 cover overlapping mission/save recovery. #289 and #287 cover new local geography on Chandra and Habes. #293 also changes the shared mission module. Keep these as separately owned checkpoints. Refresh the diff and extend this ledger when one changes the frozen source. [Coordination register](DEVELOPMENT_COORDINATION.md) · [#274](https://github.com/zwend94/veyra-burning/pull/274) · [#281](https://github.com/zwend94/veyra-burning/pull/281) · [#278](https://github.com/zwend94/veyra-burning/pull/278) · [#270](https://github.com/zwend94/veyra-burning/pull/270) · [#289](https://github.com/zwend94/veyra-burning/pull/289) · [#287](https://github.com/zwend94/veyra-burning/pull/287) · [#293](https://github.com/zwend94/veyra-burning/pull/293)', '',
        'This is a source-level inventory and conversion assessment. Individual ambient conversations, every procedural job seed, one-off item and animation instances, and unmerged branch stories are grouped or pending. Each activation candidate still needs the existing main-route fixtures plus ordinary entry, quit/resume, zero duplicate grants, branch reliability and disabled rollback evidence for the exact candidate. [Browser verification policy](BROWSER_VERIFICATION.md)', '']
(base / 'docs/MISSION_CONVERSION_LEDGER.md').write_text('\n'.join(out))
print(len(records), dict(Counter(row['kind'] for row in records)), len(reuse))
