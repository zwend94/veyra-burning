import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../docs/data/galactic-campaign-catalogue.json', import.meta.url), 'utf8'));
const { campaigns, characters, eras, families, packs, references, sources } = data;
const stableId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function index(records, label) {
  const recordsById = new Map();
  for (const record of records) {
    assert.match(record.id, stableId, label);
    assert(!recordsById.has(record.id), `Duplicate ${label} ${record.id}`);
    recordsById.set(record.id, record);
  }
  return recordsById;
}

const campaignIndex = index(campaigns, 'campaign');
const characterIndex = index(characters, 'character');
const eraIndex = index(eras, 'era');
const familyIndex = index(families, 'family');
const packIndex = index(packs, 'pack');
const referenceIndex = index(references, 'reference');
const sourceIndex = index(sources, 'source');

assert.equal(data.formatVersion, 1);
assert.equal(data.status, 'authoring-only-planned');
assert.equal(familyIndex.size, 10);
assert.equal(references.filter(record => record.scope === 'named-work').length, 65);
assert.equal(references.filter(record => record.scope === 'named-film').length, 11);
assert(references.filter(record => record.scope === 'constituent').length >= 90);
assert.equal(campaignIndex.size, referenceIndex.size);
assert.equal(new Set(campaigns.map(record => record.title)).size, campaigns.length);

for (const source of sources) assert.equal(new URL(source.url).protocol, 'https:');

for (const reference of references) {
  const campaign = campaignIndex.get(reference.campaignId);
  assert.equal(campaign?.referenceId, reference.id);
  assert(['legends', 'modern-canon', 'films-shared'].includes(reference.continuity));
  assert(reference.technique.length > 12);
  assert(reference.sources.length > 0);
  for (const id of reference.sources) assert(sourceIndex.has(id), id);
  if (reference.scope === 'constituent') {
    const parent = referenceIndex.get(reference.parentId);
    assert(parent?.scope === 'named-work');
    assert.equal(campaignIndex.get(parent.campaignId)?.expansionId, campaign.expansionId);
  }
}

for (const pack of packs) {
  assert(familyIndex.has(pack.familyId));
  assert.equal(pack.state, 'planned');
  assert.equal(pack.defaultActivation, false);
  assert.equal(pack.requiredExpansionDependencies.length, 0);
  assert(pack.campaignIds.includes(pack.coreCampaignId));
  assert.equal(new Set(pack.campaignIds).size, pack.campaignIds.length);
  for (const id of pack.campaignIds) assert.equal(campaignIndex.get(id)?.expansionId, pack.id);
}

for (const campaign of campaigns) {
  assert(eraIndex.has(campaign.era));
  assert(packIndex.get(campaign.expansionId)?.campaignIds.includes(campaign.id));
  assert.equal(campaign.status, 'planned-dormant');
  assert.equal(campaign.requiredExpansionDependencies.length, 0);
  assert(campaign.premise.length >= 35);
  assert(campaign.setting.length >= 10);
  assert(campaign.institutions.length >= 2);
  assert(campaign.missionStructure.length >= 3);
  assert(campaign.companionInteraction.length >= 25);
  assert(campaign.principalCharacters.length > 0);
  assert(campaign.supportingCharacters.length > 0);
  for (const id of [...campaign.principalCharacters, ...campaign.supportingCharacters]) {
    assert.equal(characterIndex.get(id)?.chronologyEra, campaign.era, id);
  }
  assert.match(campaign.decision.id, stableId);
  assert.equal(campaign.decision.defaultForOtherCampaigns, 'unplayed');
  const options = index(campaign.decision.options, 'outcome');
  assert(options.size >= 2);
  assert.equal(new Set(campaign.decision.options.map(option => option.consequence)).size, options.size);
  assert(campaign.existingContentReuse.length >= 2);
  assert(campaign.independentReleaseRequirements.length >= 3);
}

console.log(`Verified ${campaigns.length} literary campaign plans, ${packs.length} dormant packs, and ${characters.length} proposed cast identities`);
