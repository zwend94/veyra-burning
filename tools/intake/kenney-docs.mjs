// Writes the paperwork for the Kenney vehicles: ledger rows (docs/ASSET_UTILIZATION.md), credit rows
// (assets/CREDITS.md) and origin rows (docs/data/external-resources.json). Idempotent: it replaces
// its own section, so rerun it after changing sources or placements, then
// node tools/update-asset-utilization.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { KENNEY, KENNEY_COMMIT } from './sources.mjs';
import { readManifests } from '../asset-manifests.mjs';
import * as craft from '../../js/craft-places.js';

const root = new URL('../../', import.meta.url), listed = new Map(readManifests().assets.map(a => [a.id, a]));
const rows = Object.values(craft).flat(), where = id => rows.filter(r => r.id === id).map(r => `[${r.at}]`).join(', ');
const authoredWhere = id => Object.entries(craft).flatMap(([key, list]) => Array.isArray(list) ? list.filter(r => r.id === id).map(r => key.split('_')[0].toLowerCase().replace(/^./, c => c.toUpperCase()) + ' [' + r.at + ']') : []).join(', ');
const ids = Object.keys(KENNEY), files = id => KENNEY[id].tiers ? [id, id + '-medium', id + '-high'] : [id];
const MARK = '## Kenney vehicles and speeders';

// 1. Ledger
const ledgerFile = new URL('docs/ASSET_UTILIZATION.md', root);
let ledger = readFileSync(ledgerFile, 'utf8');
const section = [MARK, '', 'CC0 Kenney Car Kit and Space Kit models ([intake recipe](../tools/intake/README.md)), parked at public places by `js/craft-places.js`. Collision comes from each model\u2019s own bounds.', '',
  '| Asset | Status | Placement |', '|---|---|---|',
  ...ids.flatMap(id => files(id).map(f => {
    const a = listed.get(f), base = f === id, tier = base ? '' : `Near-field detail of \`${id}\`: `;
    if (KENNEY[id].authored) {
      const quality = base ? '' : f.split('-').at(-1).replace(/^./, c => c.toUpperCase());
      return base ? `| \`${f}\` | Mounted | ${KENNEY[id].title}, ${authoredWhere(id)}; ${a.triangles} triangles / ${a.draws} draws; adapted original CC0 hull, same placement. |` : `| \`${f}\` | Mounted | Native near-field ${quality} detail of \`${id}\`, ${authoredWhere(id)}; ${a.triangles} triangles / ${a.draws} draws; unchanged placement and collision. |`;
    }
    return `| \`${f}\` | Mounted | ${tier}${KENNEY[id].title}, ${rows.find(r => r.id === id).at.length ? where(id) : ''}; ${a.triangles} triangles / ${a.draws} draws. |`;
  })), ''].join('\n');
ledger = ledger.includes(MARK) ? ledger.replace(new RegExp(MARK + '[\\s\\S]*?(?=\\n## |$)'), section) : ledger.replace(/\n## Forge detail for shared fixtures/, '\n' + section + '\n## Forge detail for shared fixtures');
writeFileSync(ledgerFile, ledger);

// 2. Credits
const creditsFile = new URL('assets/CREDITS.md', root);
const originalCredits = readFileSync(creditsFile, 'utf8').split('\n'), rowPattern = /^\| `vehicles\/(ground|speeder)-/;
const firstCredit = originalCredits.findIndex(l => rowPattern.test(l));
let credits = originalCredits.filter(l => !rowPattern.test(l));
const at = firstCredit >= 0 ? firstCredit : credits.length - (credits.at(-1) === '' ? 1 : 0);
credits.splice(at, 0, ...ids.flatMap(id => files(id).map(f => `| \`vehicles/${f}.glb\` | ${KENNEY[id].title}${f === id ? (KENNEY[id].tiers ? ' (with `-medium` and `-high` tiers)' : '') : ' \u2014 ' + f.split('-').at(-1) + ' detail'} | Kenney | CC0-1.0 | [${KENNEY[id].kit === 'car' ? 'Car Kit' : 'Space Kit'}: ${KENNEY[id].file}](https://kenney.nl/assets/${KENNEY[id].kit === 'car' ? 'car-kit' : 'space-kit'}) | 2026-12-30 |`)));
writeFileSync(creditsFile, credits.join('\n'));

// 3. Origins and the Kenney resource
const resFile = new URL('docs/data/external-resources.json', root), reg = JSON.parse(readFileSync(resFile, 'utf8'));
const isKenney = o => /^(ground|speeder)-/.test(o.assetId) && ids.some(id => o.assetId === id || o.assetId.startsWith(id + '-'));
const firstOrigin = reg.assetOrigins.findIndex(isKenney), origins = [];
reg.assetOrigins = reg.assetOrigins.filter(o => !isKenney(o));
for (const id of ids) for (const f of files(id)) origins.push({ assetId: f, resourceId: 'kenney', kind: 'source-file', assetLicense: 'CC0-1.0',
  licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', credit: 'Kenney (kenney.nl)',
  scope: KENNEY[id].authored ? `Vehicle adapted from pinned Kenney Space Kit ${KENNEY[id].file} by tools/build-speeder-fidelity.mjs; original hull retained, regional paint and modeled surface details, this item and its quality tiers only.` : `Vehicle converted from Kenney ${KENNEY[id].kit === 'car' ? 'Car Kit' : 'Space Kit'} ${KENNEY[id].file} by tools/build-intake-assets.mjs; this item and its quality tiers only.` });
reg.assetOrigins.splice(firstOrigin>=0?firstOrigin:reg.assetOrigins.length,0,...origins);
const k = reg.resources.find(r => r.id === 'kenney');
Object.assign(k, { version: `shorepine/kenney mirror pinned at ${KENNEY_COMMIT}; ${ids.length} models pinned file by file in tools/intake/kenney-lock.json`,
  license: 'CC0-1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', commercialUse: 'permitted',
  attribution: 'No credit required by CC0; retain source credit and license in the project ledger.',
  redistribution: 'CC0 assets can be redistributed; trademarks, third-party rights and site terms require separate checks.',
  catalogue: 'approved', stage: 'approval', integrationStatus: 'integrated', verificationStatus: 'integration-verified', securityReviewStatus: 'integration-approved',
  approvalScope: `The ${ids.length} vehicle conversions listed in tools/intake/sources.mjs KENNEY (Car Kit and Space Kit files), each with its own pinned hash and origin row. Other Kenney kits need their own rows; no live use in the game.`,
  approvedBy: 'Repository owner, 2026-12-30 asset production assignment permitting free licensed assets with provenance; integration delegated to the session lead',
  intendedApplication: `${ids.length} converted ground vehicles and speeders parked in four worlds; further Kenney kits through the same recipe`,
  decisionReason: 'Converted, pinned CC0 items only, fetched at authoring time from the GitHub mirror because kenney.nl refuses automated requests. The game never calls Kenney or GitHub.' });
k.compatibility = { ...k.compatibility, licenseScope: 'Mirror LICENSE.txt states Creative Commons Zero for Kenney\u2019s releases; pinned per file by SHA-256.', integration: 'Per-file hashes in tools/intake/kenney-lock.json; kenney.nl returned HTTP 403 to automated requests, so only the mirror is used.', performance: 'Car Kit: 700 / 1,300 / about 2,100 to 3,100 triangle tiers, one draw. Space Kit: unmodified single tiers about 260 to 380 triangles; adapted runabout, dart and cargo skiff keep two draws and progressive ≤700/1300/2400 triangle ceilings.' };
k.evidence = [...new Set([...k.evidence, 'https://raw.githubusercontent.com/shorepine/kenney/' + KENNEY_COMMIT + '/LICENSE.txt'])];
if (!k.history.some(h => h.date === '2026-12-30')) k.history.push({ date: '2026-12-30', event: `Owner authorized free commercially usable assets; ${ids.length} vehicles taken in from the pinned mirror, converted, placed and checked in software WebGL.` });
writeFileSync(resFile, JSON.stringify(reg, null, 2) + '\n');
console.log('Kenney paperwork written for', ids.length, 'models');
