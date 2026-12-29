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
