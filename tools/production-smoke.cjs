// A static smoke verifies exact served bytes (not merely HTTP 200 or a Vercel
// READY status). It does not claim rendered gameplay or physical GPU testing.
const {readFile}=require('node:fs/promises');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const publicOrigin='https://veyra-burning.vercel.app';
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const digest=b=>createHash('sha256').update(b).digest('hex');
const paths=['index.html','js/main.js','assets/manifest.json','sw.js'];
async function smoke(origin=publicOrigin,fetcher=fetch,read=readFile) {
  const records=[];
  for(const path of paths){
    const url=new URL(path,origin+'/'); url.searchParams.set('vb_sha',sha);
    const response=await fetcher(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!response.ok) throw Error(path+' HTTP '+response.status);
    const [actual,expected]=await Promise.all([response.arrayBuffer(),read(path)]);
    const served=digest(Buffer.from(actual)), committed=digest(expected);
    records.push({path,match:served===committed,served,committed});
  }
  return {sha,checks:records,pass:records.every(r=>r.match)};
}
(async function(){
  if(require.main!==module)return;
  try{
    const result=await smoke();console.log(JSON.stringify(result));
    if(!result.pass)process.exitCode=1;
  }catch(e){console.log(JSON.stringify({sha,pass:false,error:e.message}));process.exitCode=1;}
})();
module.exports={smoke,paths};
