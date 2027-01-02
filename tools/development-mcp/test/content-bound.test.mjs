import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp,mkdir,writeFile,rm,symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readContentModules } from '../dist/content.js';

test('content module reader bounds aggregate bytes, duplicate/path/size and symlink escape',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'veyra-content-test-')),content=join(dir,'content');
 try{
  await mkdir(content);const index=names=>writeFile(join(content,'index.json'),JSON.stringify({format:1,modules:names}));
  await writeFile(join(content,'a.json'),JSON.stringify({value:'a'.repeat(80)}));await writeFile(join(content,'b.json'),JSON.stringify({value:'b'.repeat(80)}));
  await index(['a.json','b.json']);assert.equal((await readContentModules(dir,1024)).length,2);
  await assert.rejects(readContentModules(dir,160),/aggregate read limit/);
  await index(['a.json','a.json']);await assert.rejects(readContentModules(dir),/Invalid content index/);
  await index(['../other.json']);await assert.rejects(readContentModules(dir),/Invalid content module path/);
  await writeFile(join(dir,'other.json'),'{}');await symlink(join(dir,'other.json'),join(content,'escape.json'));
  await index(['escape.json']);await assert.rejects(readContentModules(dir),/escapes content directory/);
  await writeFile(join(content,'large.json'),' '.repeat(4*1024*1024+1));await index(['large.json']);await assert.rejects(readContentModules(dir),/exceeds read limit/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
