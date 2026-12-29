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
