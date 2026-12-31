# The Long Lane: integration and remaining work

For the integrator (Dot) and for whoever writes the next book. Pull request [#588](https://github.com/zwend94/veyra-burning/pull/588), branch `claude/confident-davinci-mrbm7c`.

[GALACTIC_SAGA.md](../GALACTIC_SAGA.md) is the authority for story, chronology, cast and settled facts, and its [status table](../GALACTIC_SAGA.md#status) says which books exist. This page says only how to integrate them and what is left.

## 1. Integrating #588

**Nothing in it is half switched on.** A player is offered only the books listed in `WRITTEN` in `js/saga.js`. All thirteen post-Convergence books are now written and enabled on the branch. VIII and IX pass the native reader but still need exact rendered acceptance.

**Order of work**

1. Merge `main` into the branch. While the two conflict, GitHub runs no pull request checks.
2. Expect conflicts only where several branches add lines, and keep both sides:

| File | What this branch adds | Also edited by |
|---|---|---|
| `js/missions.js` | import, one `createSaga` call, and one-line calls beside each `cv.` call | #589, and any later mission work |
| `tests/suite.cjs` | `node-saga` and the `saga-*` browser jobs; one line that copies `docs/data` | #589 and most feature branches |
| `tools/ci-plan.cjs` | routes saga files to the saga jobs | the same |
| `HANDOFF.md`, `QA_REPORT.md`, `ROADMAP.md`, `CHANGELOG.md` | one section each | most open pull requests |

   Do not reformat the `node-galactic-` line in `tests/suite.cjs`; `tests/ci-plan.cjs` checks its exact text.
3. Run, each group in parallel:

```bash
node tests/saga.mjs; node tests/convergence.mjs; node tests/ci-plan.cjs     # seconds
node tests/convergence.cjs; node tests/convergence.cjs refuse               # the rewritten opening
node tests/convergence-witness.cjs public   # then limited, hidden: exact sentences
node tests/saga.cjs lanterns; node tests/saga.cjs lamps                     # first and last written book
node tests/saga-places.cjs                                                  # only if terrain, stations or orbits changed
```

4. Merging to `main` publishes to production and needs the owner's approval. This branch has not been given it.

**If another branch moves a building, a station or terrain,** a person in a book can end up inside a wall. `tests/saga-places.cjs` finds that. Correct the point in `js/saga-places.js`, not in the book.

**Save contract.** `flags.saga` is an optional Format-2 table. Once merged, the ids, order, step counts and answer values of the *written* books in `js/saga-books.js` may not change. The blocks for `clock` and `heirs` retain their declared contract.

**To take it out again,** revert the merge. A save that already holds `flags.saga` still loads on the old code (checked against `main`'s `js/saves.js`); a chapter that was under way is dropped, and its place is kept in the flag.

## 2. Final books and remaining editorial work

VIII and IX have authored modules and pass the native contract. The original chapter design below remains the acceptance checklist; exact browser acceptance and a broader finale survivor coverage pass are still required.

### VIII. *Houses Outside the Clock* (`clock`), 4 chapters, giver Brannik, opens after `lamps`

Model: Fate of the Jedi. Catalogue entry: `houses-outside-the-clock`; the saga replaces Beenra Voss with **Perr Voss** and Sor Kel with **Sor Pell**. Perr made the voyage only through what Corrin left behind, so the catalogue's "return to your own children" belongs to Corrin, not to Perr.

| Chapter | Steps | Must happen | Suggested existing place |
|---|---|---|---|
| The Clock House | 6 | Perr brings Sor in, one heading at a time. A house whose clock disputes yours. `tell`: how Sor hears how Harr died, `aloud` or `gently` | Tallow Transfer |
| The Floating House | 6 | Everybody remembers Corrin and liked him; he mended the roof. A girl called Stell, who has his chin | Quiet Isle or Lanthorn, Habes |
| Eleven Years | 6 | Eleven weeks were eleven years. He saw the lane dark and forty thousand dead, and spent himself preventing it. `vision`: `believed` or `doubted` | Drowned Archive or Silent Basin, Elyndra |
| The Last House | 5 | Old Nuri has laid a place for Sor and honestly offers the lost years. `ending`: `stayed` or `home` | Chandra Glasswood |

What the player already holds from *The Lamp Line*: Harr's letter and Sor's drawings in the second drawer, a child's red ribbon with a button for a face from Corrin's coat (it is Stell's), and Corrin's own account of what he saw "in there". Perr has promised to take the letter to Sor.

It has to answer three threads: what "longer for me" meant, what Corrin was afraid of, and who Stell is. The answer about the vision is that it showed what he would do, not what would happen. It must remember `lamps.harr` and `lamps.ending`, and `company.ending`.

### IX. *What a Place Inherits* (`heirs`), 4 chapters, giver Ngozi, opens after `clock`

Model: Legacy. Catalogue entry: `what-a-place-inherits`. **Stell Orr** is Corrin's daughter, grown. **Iva** takes the part of the catalogue's sister: she has the key and does not want the lamp lit again.

| Chapter | Steps | Must happen | Suggested existing place |
|---|---|---|---|
| Genuine, Mostly | 6 | Eleven lenses from a lamp that had one. Quienna Vos knows, and hires her. `con`: `named` or `covered` | Canopy |
| Lamps Are Free | 6 | Ockry's lit, priced lanes; a good argument, well made. `ockry`: `dealt` or `defied` | Meridian and Patience docks |
| Three People With One Piece Each | 6 | Key, lens, chart. Iva's door | Anchorage, Cross |
| Light It and Stand in It | 7 | An hour to warm; everybody arrives. `ending`: `kept`, `harbour` or `ockry` | Lantern Market, Chandra |

The current finale includes two waves of returning voices with prior-decision-conditioned responses and an ordinary escort. Full conditional physical survivor staging for everyone helped is still outstanding. Keep waves bounded; the catalogue warns that three factions at once can exceed the ship budget.

What is already true when it opens: Corrin is gone, Iva has the key to the tower, the lens of the last lamp at Earshot is cracked from rim to rim, and `lamps.ending` decides whether anybody still steers by a Rael lamp. After `out`, nobody does.

**Two decisions the author must make first.** (a) It is set nine years after the Convergence, but the city and the pilot do not age: say so in one line of the offer, and do not build an aged city. (b) Whether Stell is met in the Canopy before Ngozi's call.

### Dialogue rewrite

The owner asked for all dialogue in the manner of each book's source novels, by a dedicated writer, with every line original. Guide: [Voice, book by book](../GALACTIC_SAGA.md#voice-book-by-book).

| Book | Dedicated dialogue pass |
|---|---|
| I. *The Convergence*, II, III, IV, V, shelf 1 | Done and reviewed |
| VII. *The Lamp Line* | Written to the voice guide from the start; no separate pass |
| VI. *The Kept Company*, shelf 2 to 5 | Targeted substantive authoring passes written; native every-answer readings pass. Independent whole-book editorial review and rendered replays remain; this is not a claim that every line was rewritten. |

Rules that came out of the first passes: change words only, never structure, numbers, labels, objectives or log lines; read every line against its neighbours, because rewriting line by line has turned reports into "would have" and reversed who did what; have a second reader check the whole book. Keep contractions: one pass expanded 170 of them and made everybody sound like a clerk. Three browser tests look for exact sentences, so also run `tests/convergence.cjs` and all three answers of `tests/convergence-witness.cjs` after touching the Convergence.

## 3. Left to design

- **The 257 catalogue campaigns that are not adapted.** `branches` in [saga-register.json](../data/saga-register.json) says which finished book each would hang from. None has chapters, steps or a cast in the saga. They stay `planned-dormant` until the owner picks some.
- **A look for the lamps.** Rael lamps, lamp tenders, the middle lamp and the Quiet Ward are played with existing ships, stations and streets. No dedicated model, light or effect has been designed.
- **Places with their own art.** Undermist, the Dovetail convoy, camp four, Runa's barge and the houses of the corridor all borrow existing places. The catalogue lists what each would need under `design.newAssets`.
- **What a finished saga changes in the city** beyond greetings and later books' lines: nothing visible yet.

## 4. Left to develop

- **Combined arms.** Books use the campaign kit's own ships and enemies, not `js/military-operations.js` or the Waterline operation (#587, merged). The natural places to connect them are the muster in *A Different Medium* and the pickets in *The Lamp Line*. Do not add a second fleet system.
- **Companions.** They do not travel with the player in the saga or comment on it.
- **Voices and music.** Text and radio lines only. No recorded or generated speech, and no themes for the saga.
- **Journal.** Saga chapters appear in the Convergence category. Thirteen books may want a heading of their own.

## 5. Left to verify

- Campaign actor cleanup now releases actor-owned blade/figure resources and cloned cloth geometry. Eight native lifecycle cycles pass with shared templates intact; actual GPU residency and repeat natural transition measurements remain open.
- Nobody has played it by hand. The browser tests put the player at each mark and hit enemies directly, so difficulty, flying time between marks, combat feel and reading pace are unjudged.
- No physical phone or tablet, and no controller.
- No visual review of where people stand and which way they face.
- Every answer is read by the Node test. The browser tests play the routes listed in the status table, not every combination.

## 6. Writing a book: what goes wrong

| Symptom | Cause | Check |
|---|---|---|
| `failed` on the step count | A condition changed the number of steps | Use `K.fork` inside one step |
| A person repeats something the player never saw | The line has no `when` | Read the book once with every earlier book unplayed |
| A dead or missing person speaks | An earlier answer decides who is there | Read *Settled facts*; `when: { away: true }` covers Corrin |
| Two people share a name | New minor names | `grep -ohE "\b[A-Z][a-z]+ [A-Z][a-z]+\b" js/saga-*.js js/convergence-script.js \| sort -u` |
| An answer is never played in the browser | Its label begins like a menu exit | Do not begin a label with "Not yet", "Later", "Another time" or "Let me" |
| Corrin speaks, or may come back, after VII | A shelf book opened late | `node tests/saga.cjs <shelf book> after` |
| `tests/saga.mjs` fails on banned words | A franchise word, "the Burning", or a line that defines the Hush | Reword; canon forbids all three |
| Merge conflict on `WRITTEN` | Every book adds itself there | Keep the union, in `js/saga.js` and `tests/suite.cjs` |
