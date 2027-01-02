import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  checkResourceRegistry, checkAssetProvenance, checkAssetBytes, validateGlb, formatAssetCredits,
} from '../tools/galactic-resource-check.mjs';
import { readManifests } from '../tools/asset-manifests.mjs';

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const registry = await readJson('../docs/data/external-resources.json');
const manifest = readManifests();
assert.deepEqual(checkResourceRegistry(registry), []);
assert.deepEqual(checkAssetProvenance(registry, manifest), []);
assert.deepEqual(await checkAssetBytes(registry.assetOrigins, manifest), []);

const duplicate = structuredClone(registry);
duplicate.resources.push(duplicate.resources[0]);
assert.match(checkResourceRegistry(duplicate).join('\n'), /duplicate resource identifier/);

const missing = structuredClone(registry);
delete missing.resources[0].compatibility.licenseScope;
missing.resources[0].history = [{ date: 'tomorrow', event: 'pending' }];
assert.match(checkResourceRegistry(missing).join('\n'), /incomplete assessment[\s\S]*invalid update history/);

const unapproved = structuredClone(registry);
const source = unapproved.resources.find(row => row.id === 'kaykit');
source.catalogue = 'pending';
assert.match(checkResourceRegistry(unapproved).join('\n'), /source has no scoped asset approval/);
source.catalogue = 'approved';
source.licenseUrl = null;
assert.match(checkResourceRegistry(unapproved).join('\n'), /verified commercial license/);

const provenance = structuredClone(registry);
provenance.assetOrigins = provenance.assetOrigins.filter(row => !['external-kaykit-cargo-a', 'valech-hero'].includes(row.assetId));
assert.match(checkAssetProvenance(provenance, manifest).join('\n'), /external-kaykit-cargo-a: external asset has no origin review[\s\S]*valech-hero: external asset has no origin review/);

// A model's own quality tiers may share its source; another asset may not.
const borrowed = structuredClone(manifest), tier = borrowed.assets.find(asset => asset.id === 'workshop-barrel-high');
assert.deepEqual(checkAssetProvenance(registry, borrowed), []);
delete tier.variantOf;
assert.match(checkAssetProvenance(registry, borrowed).join('\n'), /workshop-barrel-high: duplicate source payload/);
tier.variantOf = 'workshop-crate';
assert.match(checkAssetProvenance(registry, borrowed).join('\n'), /workshop-barrel-high: duplicate source payload/);

const damaged = structuredClone(manifest);
const cargo = damaged.assets.find(asset => asset.id === 'external-kaykit-cargo-a');
cargo.path = 'assets/../license';
delete cargo.sourceSha256;
assert.match(checkAssetProvenance(registry, damaged).join('\n'), /invalid source or output manifest metadata[\s\S]*missing pinned source digest/);
const changed = await checkAssetBytes(registry.assetOrigins.slice(0, 1), manifest, async () => Buffer.from('different'));
assert.match(changed.join('\n'), /distributed file differs/);

const arbitraryFiles = structuredClone(manifest);
const firstAsset = arbitraryFiles.assets.find(asset => asset.id === 'external-kaykit-cargo-a');
const secondAsset = arbitraryFiles.assets.find(asset => asset.id === 'external-kaykit-solarpanel');
secondAsset.sourceSha256 = firstAsset.sourceSha256;
assert.match(checkAssetProvenance(registry, arbitraryFiles).join('\n'), /duplicate source payload/);

assert.match(formatAssetCredits(registry.assetOrigins, manifest), /Kay Lousberg \/ KayKit/);
assert.match(formatAssetCredits(registry.assetOrigins, manifest), /MakeHuman body and rig/);

const bytes = Uint8Array.of(1, 2, 3);
const fakeValidator = {
  validateBytes: async (input, options) => {
    assert.equal(input, bytes);
    assert.deepEqual(options, { uri: 'model.glb', maxIssues: 50 });
    return { issues: { numErrors: 1, numWarnings: 1, truncated: false, messages: [{ code: 'INVALID_INPUT' }, { code: 'CHECK_DIMENSIONS' }] } };
  },
};
assert.deepEqual(await validateGlb(bytes, 'model.glb', fakeValidator),
  { errors: 1, warnings: 1, truncated: false, codes: ['INVALID_INPUT', 'CHECK_DIMENSIONS'] });
await assert.rejects(validateGlb(bytes, 'model.glb', {}), /local glTF Validator module/);
await assert.rejects(validateGlb(bytes, 'model.glb', { validateBytes: async () => ({}) }), /Unexpected glTF Validator output/);

console.log(`ok galactic resources: ${registry.resources.length} reviews, ${registry.assetOrigins.length} tracked outputs, approval, provenance, credits and optional validator contract`);
