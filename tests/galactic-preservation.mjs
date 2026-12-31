import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { KINDS } from '../js/convergence-state.js';
import { missionCueIds } from '../js/mission-cues.js';

const source = async path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const ledger = JSON.parse(await source('docs/data/mission-conversion.json'));
const { missions, campaigns, reusableContent, nativeSourceIndexes } = ledger;
assert.equal(ledger.schemaVersion, 1);
assert.ok(missions.length >= 112);
assert.ok(campaigns.length >= 16);
assert.ok(reusableContent.length >= 12);
assert.equal(new Set(missions.map(m => m.existingContentId)).size, missions.length);

const nativeCampaigns = new Set(campaigns.map(campaign => campaign.id));
const filenames = new Set();
for (const mission of missions) {
  assert.ok(nativeCampaigns.has(mission.sourceGroup), mission.existingContentId);
  assert.equal(mission.preservationStatus, 'existing-source-retained');
  for (const property of ['originalCampaignAssignment', 'implementedGameplay', 'newExpansionAssignment',
    'newCampaignAssignment', 'revisedNarrativePurpose', 'requiredModifications', 'integrationStatus', 'verificationStatus']) {
    assert.ok(mission[property]?.length, `${mission.existingContentId} missing ${property}`);
  }
  assert.ok(mission.sourceFiles.length);
  for (const file of mission.sourceFiles) filenames.add(file);
}
for (const file of filenames) {
  assert.match(file, /^js\/[a-z0-9-]+\.js$/i);
  assert.ok((await source(file)).length, file);
}
for (const key of KINDS) {
  assert.ok(missions.some(mission => mission.existingContentId === key), key);
}
const cues = nativeSourceIndexes.missionCues;
assert.ok(cues.ids.length >= 80);
const authoredCues = new Set(missionCueIds());
for (const id of cues.ids) assert.ok(authoredCues.has(id), id);
console.log(`${missions.length} preservation records, ${KINDS.length} live Convergence IDs and ${cues.ids.length} cinematic cue IDs verified.`);

/* The original conversion ledger remains authoritative. The live program
 * partitions its existing IDs for narrative authoring; it registers nothing. */
const { liveNarrativeProgram: program } = ledger;
assert.equal(program.version, 1);
assert.equal(program.activation, 'none');
assert.equal(program.status, 'authoring-overlay-no-runtime-registration');
assert.deepEqual(program.trackOrder.slice(0, 2), ['uncounted-run', 'convergence']);
assert.deepEqual(program.tracks.map(t => t.id), program.trackOrder);
assert.equal(new Set(program.trackOrder).size, campaigns.length);
const referenceCatalogue = JSON.parse(await source('docs/data/galactic-campaign-catalogue.json'));
const refs = new Set(referenceCatalogue.references.map(r => r.id));
const byId = new Map(missions.map(m => [m.existingContentId, m]));
const covered = new Set();
const tracks = new Map();
for (const track of program.tracks) {
  assert(nativeCampaigns.has(track.id), track.id);
  assert.equal(track.status, 'live-source / proposed-treatment');
  assert(refs.has(track.reference), track.reference);
  assert(track.question.endsWith('?') && track.cost.length > 20 && track.principals.length > 0);
  assert(track.acts.length > 0);
  const ids = [];
  for (const act of track.acts) {
    assert(act.title && act.beat.length > 30 && act.missionIds.length > 0);
    for (const id of act.missionIds) {
      assert.equal(byId.get(id)?.sourceGroup, track.id, id);
      assert(!covered.has(id), `Narrative treatment duplicated: ${id}`);
      covered.add(id);
      ids.push(id);
    }
  }
  const expected = missions.filter(m => m.sourceGroup === track.id).map(m => m.existingContentId);
  assert.deepEqual(ids, expected, track.id);
  tracks.set(track.id, ids);
}
assert.equal(covered.size, missions.length);
assert.deepEqual(tracks.get('convergence'), KINDS);
const { STAGES } = await import('../js/prologue-state.js');
assert.deepEqual(tracks.get('uncounted-run'), STAGES.map(s => `prologue:${s}`));
const { ACT1_TITLES } = await import('../js/act1-state.js');
assert.deepEqual(tracks.get('veyra-act-one'), ACT1_TITLES.map((_, i) => `story:${i}`));
const elyndraSource = await source('js/elyndra-data.js');
const elyndraStages = [...elyndraSource.matchAll(/\{title:'(?:I|II|III|IV) — /g)];
assert.deepEqual(tracks.get('elyndra-charter'), elyndraStages.map((_, i) => `elyndra:${i}`));
const chandraSource = await source('js/chandra-data.js');
const chandraStages = chandraSource.match(/export const STEPS=\[([\s\S]*?)\n\];/)?.[1].match(/^\s*\[/gm) ?? [];
assert.deepEqual(tracks.get('chandra-docket'), chandraStages.map((_, i) => `chandra:${i}`));
for (const followup of program.existingSourceFollowups) {
  assert(tracks.has(followup.track), followup.track);
  assert.equal(followup.status, 'live-source');
  assert(followup.witnesses.length >= 3 && followup.preserve.length > 20);
  const native = await source(followup.source);
  for (const marker of followup.witnesses) assert(native.includes(marker), `${followup.title}: missing ${marker}`);
}
console.log(`${tracks.size} live authoring tracks, ${program.tracks.reduce((n,t)=>n+t.acts.length,0)} grouped acts, ${covered.size} retained mission IDs and ${program.existingSourceFollowups.length} later source followups verified (not runtime acceptance).`);
