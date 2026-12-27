# Campaign cinematic infrastructure

Merged reusable Phase B through #87, with later earned cue integration #90 and #91. The following original implementation checkpoint explains the interface; the historical branch is not active. Presentation only: no new campaign dialogue, objectives, quests, planets, outcomes or rewards. The narrative workstream owns cue content and opt-in conversation choices. The historical prologue and mission chronology remain unchanged.

## Mission author contract

Register a stable namespaced ID once after engine initialization; current zone is a registered zone ID, not a planet label. Supply up to 12 separately paced caption beats. No arbitrary scene, executable data, timeline action, reward hook or actor-spawn instruction is accepted.

    G.api.cinematic.register({
      id: 'veyra.act1.00.arrival',
      zone: 'city',
      title: 'Example story moment',
      intro: 'Optional framing caption',
      recordSeen: true,
      beats: [
        { who: 'Crew member', line: 'Original authored caption.', action: 'Continue' },
        { who: '', line: 'Optional visual beat.',
          camera: { from: [10,5,20], to: [13,5,20],
                    look: [14,2,10], seconds: 3, fov: 46 } }
      ]
    });

    // Commit mission decisions first, then offer optional viewed scene.
    // Defer until the existing conversation/modal has closed.
    if (!G.api.cinematic.seen('veyra.act1.00.arrival')) {
      G.api.cinematic.play('veyra.act1.00.arrival', {
        onComplete: ({id,reason}) => { /* presentation acknowledgement only */ }
      });
    }

- Register returns true for a new valid cue. Invalid, duplicate or over-cap (256) IDs return false and cannot replace earlier definitions. IDs are lower-case namespaced dot segments, at most 80 characters. Registration copies and freezes validated data; unknown properties are ignored.
- Play returns false without mutations for unknown ID, wrong zone, another modal, historical tutorial, unavailable pilot, transition/skip/autopilot or frozen game. No automatic play on registration, load, arrival, time or mission step. The caller owns opt-in eligibility; false never gates a mission. Replay is allowed; seen(id) is a presentation convenience, never unlock or reward state.
- Camera is optional. Omit it for cramped interiors or unverified angles. Optional lookTo animates the target; missing to/lookTo holds its original position. Coordinates are local world metres; the rail and focus must be near the loaded player (180 m foot, 260 m drive, 450 m atmospheric flight, 850 m orbit), within clear sampled collision and line-of-sight. Invalid, far, blocked or unavailable rail uses frozen live viewpoint. First-person cockpit and reduced motion use that same stationary viewpoint. No streaming expansion or alternate registered scene.
- Each beat has captions and action (default Continue / Return to gameplay). The reader can wait indefinitely or select Skip cinematic, Escape or gamepad Back. The callback runs once after teardown with id and reason (completed, skipped, dismissed or cancelled) for presentation acknowledgement only. Never grant rewards, advance missions, force choices or set campaign flags from a cue. Do not assume callback runs when closing the page.
- Cancel clears a presentation without marking it viewed. Forced dismissal, respawn, zone change or stale validity likewise abort without recording history. There is no in-progress cinematic save; leaving the page resumes the committed gameplay checkpoint.
- flags.cinematicSeen is an optional Format-2 string array (128 unique keys). Only completion or explicit skip records this ID and requests the ordinary save once per ID. recordSeen:false and cancellation record nothing. Invalid/missing values are repaired independently. No schema bump or campaign progression mutation.

## Stable cue namespace

Reserved content contracts for the narrative lead, not shipped mission cue content in this PR:

- veyra.act1.00.arrival, veyra.act1.07.aftermath
- veyra.act2.hollow, veyra.act2.stillwater, veyra.act2.counterweight, veyra.act3.mandate
- veyra.ug.hearing, veyra.ug.ending
- kharuun.act1.receipt, kharuun.act2.weir, kharuun.act3.custody

Use stable IDs on milestones already committed and ordinary opt-in conversations. Preserve Valech's first direct Carnivorous contact, other actors' agency and the unresolved Hush. Original worlds, characters, dialogue, art and music only. Future worlds can register further local IDs without engine edits.

## Integration and device acceptance

js/campaign-cinematics.js owns cue registry/lifecycle, a separate temporary camera and bounded rail. js/cinematic-state.js owns pure optional state. Main freezes normal simulation and renders one camera using existing scene/renderer; no additional models, targets, or imported audio files. UI extends existing native cinematic caption/skip with optional reason and dismissal hooks; historical caller unchanged. Intentional pointer unlock suppresses only the delayed synthetic Pause edge; ordinary unlock still pauses. A capture requested before the cinematic but delivered during it is immediately released without Pause. Previous unlocked state remains unlocked.

Run:

    node tests/campaign-cinematics.mjs
    node tests/input-aim.mjs
    node tests/suite.cjs --tier=1 node- --json
    VB_HARDWARE=1 VB_JOBS=2 node tests/suite.cjs --tier=2 campaign-cinematics- prologue- primary-fire saves map --json
    VB_HARDWARE=1 node tests/budget.cjs phone
    VB_HARDWARE=1 node tests/budget.cjs desktop

The browser fixture registers a test-only cue in normal Halden after the existing tutorial skip, not a new mission. On real devices verify opt-in labels, portrait/landscape captions, keyboard/gamepad focus and skip, static reduced-motion view, camera clipping, frozen timer/mission/player, prior input/pointer restoration, seen history through Continue, historical prologue gameplay and lack of rewards/progression. The frozen implementation on main `07cf3e0` passed final exact-code Tier 1 47/47 (78.886s) with no failures, incomplete jobs, timeouts or baseline changes. No actual browser/hardware evidence was obtained here. The narrative branch must verify each authored cue against the physical route and reveal checkpoint; do not infer browser acceptance from pure controller tests.
