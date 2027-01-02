import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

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

// Creative review. These checks keep the authoring data complete and consistent. They say nothing about how good or playable it is.
const mechanicIndex = index(data.mechanics, 'mechanic');
const sagaIndex = index(data.sagas, 'saga');
const planetIndex = index(data.planetaryRequirements, 'planet');
const { dimensions } = data.creativeRubric;
assert.equal(dimensions.length, 13);
for (const mechanic of data.mechanics) {
  assert(['existing', 'extend', 'new'].includes(mechanic.status), mechanic.id);
  assert(mechanic.sourceFiles.length > 0);
  for (const file of mechanic.sourceFiles) assert(existsSync(new URL(`../${file}`, import.meta.url)), `${mechanic.id}: ${file}`);
}
const classes = ['retain', 'enhance', 'rewrite', 'consolidate', 'side-content', 'reserve'];
for (const campaign of campaigns) {
  const { creativeReview: review, design } = campaign;
  assert(classes.includes(review.classification), campaign.id);
  assert(review.change.length > 0);
  assert(sagaIndex.has(campaign.saga));
  for (const scores of [review.before, review.after]) {
    assert.equal(scores.length, dimensions.length, campaign.id);
    scores.forEach((score, i) => {
      if (score === null) assert.equal(dimensions[i], 'independence');
      else assert(Number.isInteger(score) && score >= 0 && score < 90, `${campaign.id} ${dimensions[i]}`);
    });
  }
  // A folded entry must land in one that still stands, in the same family.
  if (review.classification === 'consolidate') {
    const target = campaignIndex.get(review.consolidatedInto);
    assert(target && target !== campaign, campaign.id);
    assert(!['consolidate', 'reserve'].includes(target.creativeReview.classification), `${campaign.id} into ${target.id}`);
    assert.equal(packIndex.get(target.expansionId).familyId, packIndex.get(campaign.expansionId).familyId);
  } else assert.equal(review.consolidatedInto, undefined);
  assert(design.mechanics.length > 0);
  for (const id of design.mechanics) assert(mechanicIndex.has(id), `${campaign.id}: ${id}`);
  if (campaign.assignment !== 'standalone-campaign') continue;
  for (const field of ['protagonistWant', 'climax', 'consequence', 'performance']) assert(design[field]?.trim(), `${campaign.id} ${field}`);
  for (const field of ['name', 'skill', 'argument']) assert(design.opposition[field]?.length > 0, `${campaign.id} opposition ${field}`);
  assert(design.mystery.question && design.mystery.answer, campaign.id);
  assert(design.places.length >= 3 && design.companions.length >= 1, campaign.id);
  assert(['present', 'memory', 'dual', 'later'].includes(design.frame));
  for (const { id } of design.companions) assert(!id || characterIndex.has(id), id);
  for (const file of campaign.existingContentReuse.join(' ').match(/js\/[\w-]+\.js/g) ?? []) {
    assert(existsSync(new URL(`../${file}`, import.meta.url)), `${campaign.id}: ${file}`);
  }
}
const target = { 'deep-core': 3, 'core-worlds': 8, colonies: 4, 'inner-rim': 5, 'mid-rim': 6, 'outer-rim': 8, 'wild-space': 4, 'unknown-regions': 5, ascendancy: 4, extragalactic: 3 };
const regions = {};
for (const planet of data.planetaryRequirements) {
  regions[planet.region] = (regions[planet.region] ?? 0) + 1;
  assert.equal(planet.status, 'provisional-proposal');
  assert(planet.id.startsWith('proposal-'));
  for (const field of ['narrativeRule', 'environment', 'culture', 'history', 'orbit', 'exploration', 'reasonToReturn']) assert(planet[field]?.length > 0, `${planet.id} ${field}`);
  assert(planet.settlements.length > 0 && planet.peopleAndInstitutions.length > 0);
  for (const id of planet.campaignIds) assert(campaignIndex.has(id), `${planet.id}: ${id}`);
  for (const id of planet.mechanics) assert(mechanicIndex.has(id), `${planet.id}: ${id}`);
}
assert.deepEqual(regions, target);
assert.equal(new Set(data.planetaryRequirements.map(planet => planet.narrativeRule)).size, planetIndex.size);
assert.equal(new Set(data.flagshipCampaignIds).size, 10);
assert.equal(new Set(data.verticalSliceCampaignIds).size, 3);
for (const id of data.flagshipCampaignIds) assert.equal(campaignIndex.get(id)?.assignment, 'standalone-campaign');
for (const id of data.verticalSliceCampaignIds) assert(data.flagshipCampaignIds.includes(id));
for (const { verified } of data.designResearch) for (const { url } of verified) assert.equal(new URL(url).protocol, 'https:');

console.log(`Verified ${campaigns.length} literary campaign plans, ${packs.length} dormant packs, and ${characters.length} proposed cast identities`);
