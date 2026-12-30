// Authoring-time checks. The game and service worker never import this module.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readManifests } from './asset-manifests.mjs';

const ROOT = new URL('../', import.meta.url);
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sha256 = /^[0-9a-f]{64}$/;
const day = /^\d{4}-\d{2}-\d{2}$/;
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const https = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};
const assessmentKeys = [
  'relevance', 'maintenance', 'licenseScope', 'browser', 'three', 'mobile', 'integration',
  'performance', 'memory', 'security', 'transitiveBurden', 'overlap',
  'maintainability', 'versionStability', 'documentation', 'timeSaved',
];
const dispositions = [
  'adopt-directly', 'adapter', 'adapt-permitted-components', 'architectural-reference',
  'asset-source', 'future-investigation', 'reject',
];
const stages = [
  'discovery', 'evaluation', 'license-verification', 'compatibility-prototype',
  'integration-decision', 'isolated-implementation', 'testing', 'documentation', 'approval',
];
const catalogues = ['pending', 'reference', 'approved', 'rejected'];
const statusChecks = {
  commercialUse: ['permitted', 'conditional', 'prohibited', 'unverified'],
  verificationStatus: ['source-reviewed', 'prototype-verified', 'existing-verified', 'integration-verified', 'unverified'],
  securityReviewStatus: ['existing-scoped', 'integration-approved', 'prototype-scoped', 'pending', 'reference-only'],
  integrationStatus: ['none', 'reference-only', 'existing-scoped', 'integrated', 'optional-authoring-adapter', 'rejected'],
};
const assetPath = /^assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.[a-z0-9]+$/;

export function checkResourceRegistry(registry) {
  if (registry?.version !== 1 || !Array.isArray(registry.resources) || !Array.isArray(registry.assetOrigins)) {
    return ['Expected registry version 1, resources and assetOrigins arrays'];
  }
  const errors = [];
  const lookup = new Map();
  for (const row of registry.resources) {
    const id = row?.id;
    if (typeof id !== 'string' || !slug.test(id) || lookup.has(id)) {
      errors.push(`Invalid or duplicate resource identifier: ${id}`);
      continue;
    }
    lookup.set(id, row);
    const require = (condition, message) => { if (!condition) errors.push(`${id}: ${message}`); };
    for (const field of ['name', 'version', 'category', 'license', 'attribution', 'redistribution', 'intendedApplication', 'responsibleWorker', 'decisionReason']) {
      require(nonempty(row[field]), `missing ${field}`);
    }
    require(https(row.sourceUrl), 'invalid sourceUrl');
    require(row.repositoryUrl === null || https(row.repositoryUrl), 'invalid repositoryUrl');
    require(row.licenseUrl === null || https(row.licenseUrl), 'invalid licenseUrl');
    require(dispositions.includes(row.disposition), 'unknown disposition');
    require(stages.includes(row.stage), 'unknown pipeline stage');
    require(catalogues.includes(row.catalogue), 'unknown catalogue');
    for (const [key, values] of Object.entries(statusChecks)) require(values.includes(row[key]), `unknown ${key}`);
    require(Array.isArray(row.dependencies) && row.dependencies.every(nonempty), 'invalid dependencies');
    require(Array.isArray(row.evidence) && row.evidence.length > 0 && row.evidence.every(https), 'missing or invalid evidence');
    require(assessmentKeys.every(key => nonempty(row.compatibility?.[key])), 'incomplete assessment');
    require(Array.isArray(row.history) && row.history.length > 0 && row.history.every((entry, i, list) =>
      typeof entry?.date === 'string' && day.test(entry.date) && nonempty(entry.event) &&
      (!i || list[i - 1].date <= entry.date)), 'invalid update history');
    if (row.catalogue === 'approved') {
      const existing = row.integrationStatus === 'existing-scoped' &&
        row.verificationStatus === 'existing-verified' && row.securityReviewStatus === 'existing-scoped';
      const integrated = row.integrationStatus === 'integrated' &&
        row.verificationStatus === 'integration-verified' && row.securityReviewStatus === 'integration-approved' &&
        nonempty(row.approvedBy);
      require(row.stage === 'approval' && (existing || integrated), 'missing scoped approval and verification reviews');
      require(https(row.licenseUrl) && ['permitted', 'conditional'].includes(row.commercialUse), 'approval requires a verified commercial license');
      require(['adopt-directly', 'adapter', 'adapt-permitted-components', 'asset-source'].includes(row.disposition) &&
        nonempty(row.approvalScope), 'missing approval scope');
    }
    if (row.disposition === 'reject' || row.catalogue === 'rejected') {
      require(row.disposition === 'reject' && row.catalogue === 'rejected' && row.integrationStatus === 'rejected', 'inconsistent rejected status');
    }
  }

  const assetIds = new Set();
  for (const row of registry.assetOrigins) {
    const resource = lookup.get(row?.resourceId);
    if (!nonempty(row?.assetId) || !slug.test(row.assetId) || assetIds.has(row.assetId)) {
      errors.push(`Invalid or duplicate provenance asset identifier: ${row?.assetId}`);
      continue;
    }
    assetIds.add(row.assetId);
    if (resource?.catalogue !== 'approved' || resource?.disposition !== 'asset-source') {
      errors.push(`${row.assetId}: source has no scoped asset approval`);
    }
    if (!['source-file', 'source-archive', 'mixed-legacy'].includes(row.kind) ||
        !https(row.licenseUrl) || !nonempty(row.assetLicense) || !nonempty(row.credit) ||
        !nonempty(row.scope) || (row.kind === 'mixed-legacy' && !nonempty(row.evidenceGap))) {
      errors.push(`${row.assetId}: incomplete provenance linkage`);
    }
  }
  return errors;
}

export function checkAssetProvenance(registry, manifest) {
  if (!Array.isArray(manifest?.assets) || !Array.isArray(registry?.assetOrigins)) return ['Missing asset provenance or manifest list'];
  const errors = [];
  const assets = new Map();
  for (const asset of manifest.assets) {
    if (typeof asset?.id !== 'string' || assets.has(asset.id)) {
      errors.push(`Invalid or duplicate asset identifier: ${asset?.id}`);
      continue;
    }
    assets.set(asset.id, asset);
  }
  const checked = new Set();
  const sourceDigests = new Map();   // source payload -> the canonical asset that owns it
  const outputDigests = new Set();
  for (const row of registry.assetOrigins) {
    const asset = assets.get(row.assetId);
    if (!asset) {
      errors.push(`${row.assetId}: missing from existing asset manifest`);
      continue;
    }
    checked.add(asset.id);
    const require = (condition, message) => { if (!condition) errors.push(`${asset.id}: ${message}`); };
    require(asset.license === row.assetLicense && nonempty(asset.creator) && nonempty(asset.attribution), 'asset license or credits do not match the existing licensed scope');
    require(https(asset.sourceUrl) && typeof asset.path === 'string' && assetPath.test(asset.path) &&
      Number.isSafeInteger(asset.bytes) && asset.bytes > 0 && typeof asset.sha256 === 'string' &&
      sha256.test(asset.sha256), 'invalid source or output manifest metadata');
    require(!outputDigests.has(asset.sha256), 'duplicate distributed file; reuse existing asset identifier');
    outputDigests.add(asset.sha256);
    if (row.kind === 'mixed-legacy') continue;
    require(asset.licenseUrl === row.licenseUrl && https(asset.downloadUrl), 'invalid asset license or download URL');
    const digest = row.kind === 'source-archive' ? asset.sourceArchiveSha256 : asset.sourceSha256;
    require(typeof digest === 'string' && sha256.test(digest), 'missing pinned source digest');
    const sourceIdentity = row.kind === 'source-archive' ? `${digest}:${asset.sourceMember}` : digest;
    // Quality tiers of one model share its source; two canonical assets never do.
    const canonical = asset.variantOf ?? asset.id, owner = sourceDigests.get(sourceIdentity);
    require(owner === undefined || owner === canonical, 'duplicate source payload; reuse existing asset identifier');
    sourceDigests.set(sourceIdentity, canonical);
    if (row.kind === 'source-archive') require(nonempty(asset.sourceMember), 'missing source archive member');
    if (asset.sourceFiles !== undefined) {
      require(Array.isArray(asset.sourceFiles) && asset.sourceFiles.every(file =>
        nonempty(file?.filename) && https(file?.url) && typeof file?.sha256 === 'string' &&
        sha256.test(file.sha256) && Number.isSafeInteger(file.bytes) && file.bytes > 0), 'invalid source file evidence');
      require(Array.isArray(asset.sourceFiles) && asset.sourceFiles.some(file =>
        file?.url === asset.downloadUrl && file?.sha256 === digest), 'download is absent from pinned file list');
    }
  }
  for (const asset of assets.values()) {
    const originalCredit = asset.creator === 'Veyra Burning contributors' && asset.license === 'Apache-2.0';
    const declaredExternal = asset.licenseUrl || asset.sourceSha256 || asset.sourceArchiveSha256 || asset.sourceFiles;
    if ((declaredExternal || !originalCredit) && !checked.has(asset.id)) {
      errors.push(`${asset.id}: external asset has no origin review`);
    }
  }
  return errors;
}

export async function checkAssetBytes(assetOrigins, manifest, read = path => readFile(new URL(path, ROOT))) {
  const selected = new Set(assetOrigins.map(row => row.assetId));
  const errors = [];
  for (const asset of manifest.assets) {
    if (!selected.has(asset.id)) continue;
    if (typeof asset.path !== 'string' || !assetPath.test(asset.path)) {
      errors.push(`${asset.id}: invalid asset path`);
      continue;
    }
    try {
      const bytes = await read(asset.path);
      if (bytes.length !== asset.bytes || createHash('sha256').update(bytes).digest('hex') !== asset.sha256) {
        errors.push(`${asset.id}: distributed file differs from its asset manifest`);
      }
    } catch (error) {
      errors.push(`${asset.id}: cannot read distributed file (${error.code ?? error.message})`);
    }
  }
  return errors;
}

// Supply a locally installed, reviewed implementation. No resolver or callback can fetch GLB sidecars.
export async function validateGlb(bytes, filename, validator) {
  if (typeof validator?.validateBytes !== 'function') throw new Error('Expected a local glTF Validator module');
  const report = await validator.validateBytes(bytes, { uri: filename, maxIssues: 50 });
  if (!Number.isInteger(report?.issues?.numErrors) || !Number.isInteger(report.issues.numWarnings) ||
      report.issues.numErrors < 0 || report.issues.numWarnings < 0 ||
      typeof report.issues.truncated !== 'boolean' || !Array.isArray(report.issues.messages)) {
    throw new Error('Unexpected glTF Validator output');
  }
  return {
    errors: report.issues.numErrors,
    warnings: report.issues.numWarnings,
    truncated: report.issues.truncated,
    codes: report.issues.messages.map(message => message.code),
  };
}

export function formatAssetCredits(assetOrigins, manifest) {
  const byId = new Map(manifest.assets.map(asset => [asset.id, asset]));
  return assetOrigins.map(row => {
    const asset = byId.get(row.assetId);
    return `- **${row.assetId}** · ${row.credit} · ${row.assetLicense} · [Source](${asset.sourceUrl}) · [Source license](${row.licenseUrl})`;
  }).join('\n');
}

async function main(args) {
  const readJson = async path => JSON.parse(await readFile(new URL(path, ROOT), 'utf8'));
  const registry = await readJson('docs/data/external-resources.json');
  const manifest = readManifests();
  const errors = [...checkResourceRegistry(registry), ...checkAssetProvenance(registry, manifest)];
  if (!errors.length) errors.push(...await checkAssetBytes(registry.assetOrigins, manifest));
  if (errors.length) throw new Error(errors.join('\n'));
  if (args[0] === '--credits' && args.length === 1) {
    console.log(formatAssetCredits(registry.assetOrigins, manifest));
    return;
  }
  if (args[0] === '--gltf-validator' && args.length >= 3) {
    const validator = await import(pathToFileURL(resolve(args[1])));
    const byId = new Map(manifest.assets.map(asset => [asset.id, asset]));
    for (const id of args.slice(2)) {
      const asset = byId.get(id);
      if (typeof asset?.path !== 'string' || !assetPath.test(asset.path) || !asset.path.endsWith('.glb')) {
        throw new Error(`Unknown GLB asset identifier: ${id}`);
      }
      const result = await validateGlb(await readFile(new URL(asset.path, ROOT)), asset.path, validator);
      console.log(JSON.stringify({ id, ...result }));
      if (result.errors || result.truncated) process.exitCode = 1;
    }
    return;
  }
  if (args.length) throw new Error('Usage: node tools/galactic-resource-check.mjs [--credits | --gltf-validator MODULE_PATH ASSET_ID ...]');
  console.log(`External resource registry verified: ${registry.resources.length} records, ${registry.assetOrigins.length} asset origins`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
