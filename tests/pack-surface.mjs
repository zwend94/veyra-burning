// Packed colour must decode to the same values after every later rebuild of the arrays. node tests/pack-surface.mjs (no browser)
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { THREE, Kit } = await imp('core.js');
const { indexStaticBatch } = await imp('static-buffers.js');
const boosted = () => { const k = new Kit(); for (let i = 0; i < 40; i++) k.box(i * 2, 0, 0, 1, 1, 1, 0xff9944, { glow: 3.5, flat: true }); return k; };
const max = g => { const c = g.attributes.color; let m = 0; for (let i = 0; i < c.count; i++) m = Math.max(m, c.getX(i), c.getY(i), c.getZ(i)); return m; };
const plain = max(boosted().build().userData.glow.geometry);
const packed = boosted().build({ pack: true }).userData.glow.geometry;
assert.ok(Math.abs(max(packed) - plain) < .01, 'packing keeps boosted colour');
const before = packed.attributes.position.count, again = indexStaticBatch(packed);
assert.ok(again.index && again.attributes.position.count < before, 'the batch was really re-indexed');
assert.ok(Math.abs(max(again) - plain) < .01, `indexing a packed batch keeps boosted colour (${max(again).toFixed(1)} for ${plain.toFixed(1)})`);
assert.ok(again.attributes.color.isFloat16BufferAttribute);
console.log('ok    packed colour survives re-indexing');
const block = await imp('chandra-scene.js').then(m => m.buildChandraScene());
for (const [x, z] of [[325, -232], [-330, 198]]) assert.ok(block.boxes.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y0 === 0 && Math.abs(b.y1 - 1.05) < .001), `Chandra service counter at ${x},${z} is still solid`);
console.log('ok    Chandra service counters');
