const assert = require('node:assert/strict');
const {Compiler, Story} = require('inkjs/full');
const fs = require('node:fs');
const fixtures = `VAR confidence = 0
The ferry clerk asks which tally to keep.
* [Public totals]\x20
  ~ confidence = 2
  -> future
* [Private receipt]
  ~ confidence = -1
  -> future
=== future ===
{ confidence > 0:
 The crew acknowledges the totals.
- else:
 The crew reserves judgement.
}
-> END
`;
const compiled = new Compiler(fixtures).Compile().ToJson();
const nativeChoices = [{value: 2, result: 'The crew acknowledges the totals.'}, {value: -1, result: 'The crew reserves judgement.'}];
const native = ({k}) => nativeChoices[k];
for (const k of [0,1]) {
  const current = new Story(compiled);
  current.ContinueMaximally();
  assert.equal(current.currentChoices.length, 2);
  current.ChooseChoiceIndex(k);
  const save = current.state.ToJson();
  const recovered = new Story(compiled);
  recovered.state.LoadJson(save);
  const state = JSON.parse(JSON.stringify({k}));
  assert.equal(recovered.ContinueMaximally().trim(), native(state).result);
  assert.equal(recovered.variablesState.$('confidence'), native(state).value);
  console.log({k, inkSaveBytes: Buffer.byteLength(save), nativeSaveBytes: Buffer.byteLength(JSON.stringify(state))});
}
const runtimePath=require.resolve('inkjs');
const raw=fs.readFileSync(runtimePath);
console.log({compiledBytes: Buffer.byteLength(compiled), runtimeBytes:raw.length, runtimeGzipBytes:require('node:zlib').gzipSync(raw).length, equivalentNativeChoicesBytes:Buffer.byteLength(JSON.stringify(nativeChoices))});
