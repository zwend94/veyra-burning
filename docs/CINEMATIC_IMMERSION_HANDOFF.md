# Cinematic immersion handoff

Branch `feature/cinematic-immersion`. The draft records the exact starting revision and remote checkpoint. Dot owns shared integration and release. [Draft PR #281](https://github.com/zwend94/veyra-burning/pull/281) · [Ownership acknowledgment](https://github.com/zwend94/veyra-burning/pull/281#issuecomment-8168220176)

## Player-facing changes

- **The Uncounted Run.** The orbital camera moves past the Measured Horizon and escorts. Quill crosses the deck on the existing walk clip. Ivo takes the dispatch in an authored reaction shot. Practical lighting follows the bridge activity. The launch cuts to the moving Finch before normal flight. The orbital and bridge beds use different synth profiles with the existing score on the bookends. At Ashwater, the relay operator walks over native terrain and the existing Send action produces a spatial Hush note and a restrained indicator response.
- **The Convergence.** Odessa offers **View story scene: The blank arrival** after tutorial completion for eligible new players. The scene uses the native workshop, captioned staging, collision-checked rails and synchronized procedural cues. Choosing the cinematic grants no reward and leaves the original Arrivals conversation available.
- **Sound and environmental captions.** Settings exposes separate music, ambience, dialogue, UI and effects level and mute. The presentation adapter samples current place and travel context at four hertz. It uses registered landing pads, bridge consoles and reactor spots to switch orbital beds as the player walks. Quiet visits surface local announcements, civilian exchanges and commerce. Outcome lines require the matching public or earned record. The supplied captions are unvoiced.

## Interfaces and ownership

| Surface | Files and contract |
| --- | --- |
| Opening | `js/prologue-bridge.js`, `js/prologue-timeline.js`, `js/prologue-ground-film.js`, `js/prologue.js`, `js/prelude-cue-gate.js`. Uses the native lease registry, cast, renderer, travel and checkpoints. |
| Campaign presentation | `js/campaign-cinematics.js`, `js/cinematic-timeline.js`, `js/mission-cues.js`. The director keeps separate cameras and up to four shots and eight timed audio events per caption. Authors supply cleared rails near the loaded pilot. [Working definition](CAMPAIGN_CINEMATICS.md#mission-author-contract) |
| Audio and regional text | `js/audio.js`, `js/audio-profiles.js`, `js/audio-dialogue.js`, `js/audio-mix.js`, `js/immersion-presentation.js`, `js/ambient-stories.js` and the scoped settings and cinematic UI changes. Use `audio.environment({zone,place,mode,room,vessel,phase,underground})` with registered IDs. `audio.cue` and `audio.dialogue` return cancellation handles when accepted. Use `audio.setListener` for spatial playback and release emitters with the stop function from `audio.registerEmitter`. |
| Dot | `js/main.js`, `js/convergence.js`, `tests/suite.cjs`. See the proposed additions below. |

The sound effects are original procedural Web Audio. Music uses the existing project score. Ships, Valech and the humanoid walk clip use the existing assets and registry. No new binary asset, runtime generation or paid job is involved. Zenith uses the station bed, settings and caption interfaces in its ordinary native hall. The historical tutorial is a chronology exception to Zenith replay.

## Proposed additions for Dot

Coordinator staging (18:19 CST): source `9ad51cdbe746cde2dee14516239ddd9572cd0951` reconciled cleanly against released #275 main `a9cc2948` in an isolated integration checkpoint. The proposed pause hook and six jobs are connected below; both narrative prefixes and exact presentation paths now select the applicable tests. Direct audio, presentation, director, mission cues/integration, prologue, syntax and CI-plan tests pass. Source author's actual browser evidence is unchanged, but the new pause hook and combined tree require applicable browser acceptance. No merge or deployment; current #274 release gate remains undisturbed.

In the prologue adapter’s `ui.cinematic({ ...config, onCue(page) { ... } })` call in `js/main.js`, insert `onPause: state => cut.pause(state)` after the config spread. The film already exposes that method. The optional Convergence cue is registered through the existing mission presentation hook and requires no change to `js/convergence.js`.

Add the following jobs beside the existing campaign cinematic jobs in `tests/suite.cjs`. The current `node-prologue` job already imports the new prologue timeline assertions. Preserve the release gates and unchanged baselines.

```js
LIST.push(['node-audio-immersion', 'audio-immersion.mjs']);
LIST.push(['node-immersion-presentation', 'immersion-presentation.mjs']);
for (const device of ['desktop', 'phone']) {
  LIST.push(['immersion-' + device, 'immersion-browser.cjs', device]);
  LIST.push(['prologue-motion-' + device, 'prologue-motion.cjs', device]);
}
```

Add the two new desktop/phone prefixes to the narrative browser selection in `tools/ci-plan.cjs` if the new jobs should also run under routine changed-file validation. The full tier picks them up from the registry.

## Verification

```sh
node tests/suite.cjs --tier=1 node-campaign-cinematics node-mission-cues node-mission-cinematic-integration node-prologue node-convergence node-saves node-readability --json
node tests/audio-immersion.mjs
node tests/immersion-presentation.mjs
node tests/immersion-browser.cjs desktop
node tests/immersion-browser.cjs phone
VB_OPENING_FRAMES=1 node tests/prologue-motion.cjs desktop
VB_OPENING_FRAMES=1 node tests/prologue-motion.cjs phone
```

Desktop and portrait opening captures show orbital parallax, bridge movement, and tracking during the Finch launch. An ordinary Launch input restored live flight. A Chromium mixer probe measured signal for each world and confirmed independent ambience, effects and interface mute behavior. Physical-device performance, human listening and a continuous first-hour playtest are open. See the final PR status for exact candidate check results.

### Recorded checkpoints

| Check | Observed result |
| --- | --- |
| Initial selected Tier 1 suite | 8/8 on `c708d8f`, including syntax, prologue, Convergence, registry/mission integration, save and readability. |
| Full desktop and portrait prologue | Both passed ordinary input on `418462b` through title, flagship, orbital flight, retry, chart and landing, temporary Hush, relay, stinger, both skips and Continue. The portrait HUD exposed Swap, Push and Pull without overlap after landing. |
| Rendered opening motion | Desktop and portrait sequences each contain 69 frames through reveal, bridge, Ivo’s dispatch and Finch tracking. The portrait capture and normal Launch ran at `418462b`. Frames are sampled from actual WebGL playback. |
| Existing campaign Continue | Browser `campaign-cinematics.cjs desktop` passed at `418462b`, including skip, saved scene history and real Continue. |
| Actual workshop and settings | Desktop and portrait Chromium exercised the native Odessa menu after a seeded tutorial-complete checkpoint. Both workshop rails passed live collision checks. Pause held the render camera and skip restored the same state. The independently muted music level survived title reload. The first browser fixture timed out while waiting for the unpainted menu. The corrected fixture uses the actual Next control and polls under the halted frame harness. |
| Audio graph | Direct audio tests cover missing Web Audio, channels, bounded transitions and sources, spatial attenuation, suspension and dialogue decode/cancel/cache. Chromium at `cb8418d` measured a nonzero master RMS for each world and separately measured interface audio with ambience and effects muted. |
| Compartment selector | Direct presentation and audio suites passed at `79955d7` with registered pad, bridge, reactor and station cases. This follow-up changes orbital walk-on beds, outside the opening and Odessa browser fixtures. |
| Reconciliation | Read-only tree compatibility checks passed against main `a9cc294` and Dot’s candidate `827144c`. The opening and workshop browser fixtures use the isolated cinematic branch. |

The remaining directed work includes a dedicated atmospheric camera sequence and broader first-hour listening and physical-device acceptance. Atmospheric descent currently uses the game’s ordinary piloting with contextual sound, and Ashwater uses live ground staging. The branch is ready for Dot’s source review. The shared pause and CI hooks and production release belong to Dot.
