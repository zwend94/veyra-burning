// Byte-level Low shell baseline from main 412b4f4f. Change only with independently verified intentional hull art changes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { imp } from './node-dom.mjs';
const { G, tints } = await imp('core.js');
const { fleetModel, fleetModelsHeld } = await imp('fleet-models.js');
G.quality = 0;
const rows = [
  ['sentinel', 'own', 13028, 'c48b26f111ebb28ec2f33e6b898853993288161c67cb39beb078e819c80b5aee'],
  ['wayfarer', 'kindling', 15024, '8db8942f5e5d5e1b95a71cab67207c8899389d85a99f683f7ae07601352a887e'],
  ['resolute', 'civil', 10270, '23e76d2d323871b7958c2c67e557eb4881e245c020936539c5957e491797e4de'],
  ['aegis', 'dominion', 18044, '3967217e49026054bc213805b9fe735de1f4851b59532ead43d61efa3ca3c0d3'],
  ['imperium', 'pirate', 15624, '3ff634d8dccd75c446ae0923d775543d15fe31104cbc5bab8d6db8fcf9e1da6b'],
  ['ark', 'civil', 26168, 'eb3534534843796c0adb5700154b0d0b1bb7ad0995ea6a02ecfa08375bc524a7'],
  ['eternity', 'own', 20964, '26253c64c367bb680f591a24d21cb181bc00b67fd9973333521147cf7251266b'],
  ['dominion-dreadnought', 'dominion', 67180, '3fff8f98408062775a90361f5b896f9e6fd268357167e7a54ac562335741e27b'],
];
const random = Math.random;
try {
  for (const [model, paint, triangles, expected] of rows) {
    let seed = 123456789;
    Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const lease = tints.replay(7, () => fleetModel(model, paint));
    const hash = createHash('sha256');
    for (const mesh of lease.group.children) {
      const g = mesh.geometry;
      for (const a of [g.attributes.position.array, g.attributes.normal.array, g.attributes.color.array, g.index.array])
        hash.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength));
    }
    assert.equal(hash.digest('hex'), expected, model + ' full ordered buffer bytes');
    assert.equal(lease.triangles, triangles, model + ' triangles');
    lease.release();
    await Promise.resolve();
    assert.equal(fleetModelsHeld(), 0, model + ' released');
  }
} finally { Math.random = random; }
console.log('PASS eight baseline fleet shell buffer hashes, exact triangles and lease disposal');
