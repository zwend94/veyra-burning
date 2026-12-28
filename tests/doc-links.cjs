const assert=require('node:assert/strict');
const {references,target}=require('../tools/check-doc-links.cjs');
assert.deepEqual(references('[one](../README.md#hello) [web](https://example.com) [anchor](#hi) [image](<a b.png>)'),['../README.md#hello','a b.png']);
assert.deepEqual(references('[ref]: <../docs/Art Bible.md> "title"'),['../docs/Art Bible.md']);
assert.equal(target('docs/A.md','../README.md#hello'),'README.md');
assert.equal(target('docs/A.md','a%20b.md'),'docs/a b.md');
assert.equal(target('docs/A.md','/AGENTS.md'),'AGENTS.md');
assert.equal(target('docs/A.md','../../outside.md'),null);
console.log('documentation local-reference fixtures passed');
