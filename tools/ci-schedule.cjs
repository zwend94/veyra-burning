// Decide whether the scheduled comprehensive software suite has new work.
// Event-driven PR checks and explicit manual releases do not use this gate.
const {execFileSync,spawnSync}=require('node:child_process');
const {appendFileSync}=require('node:fs');
const paths=['js/','assets/','css/','tests/','api/','tools/','index.html','asset-showroom.html','sw.js','manifest.webmanifest','vercel.json','package.json','package-lock.json','telemetry-config.json','speed-insights-config.json'];
const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s);
const runId=x=>/^\d+$/.test(String(x));
const attempted=new Set(['success','failure','timed_out','neutral']);
function candidates(runs,current) {
  if(!Array.isArray(runs))throw Error('Invalid workflow history');
  return runs.filter(r=>r&&r.head_branch==='main'&&r.status==='completed'&&attempted.has(r.conclusion)&&
    ['schedule','workflow_dispatch'].includes(r.event)&&runId(r.id)&&String(r.id)!==String(current))
    .sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))||Number(b.id)-Number(a.id));
}
function manualReleaseAttempt(jobs) {
  if(!Array.isArray(jobs))throw Error('Invalid workflow job history');
  return jobs.some(j=>j.name==='Integration validation'&&j.steps?.some(s=>s.name==='Consolidated release checks'&&s.status==='completed'&&attempted.has(s.conclusion)));
}
function scheduledBaseline(jobs) {
  if(!Array.isArray(jobs))throw Error('Invalid workflow job history');
  return jobs.some(j=>j.name==='Integration validation'&&j.steps?.some(s=>s.name==='Avoid idle scheduled comprehensive runs'&&s.conclusion==='success')&&
    !j.steps.some(s=>s.name==='Scheduled validation deferred'&&s.conclusion==='success'));
}
async function decide({runs,current,head,tip,changed,isManualRelease,isScheduledBaseline,hasActivePR}) {
  if(!sha(head)||tip&&!sha(tip))throw Error('Invalid scheduled revision');
  if(tip&&tip!==head&&changed(head,tip))return {active:false,deferred:true,reason:'Scheduled snapshot is superseded by newer main runtime/test changes; allow the next cadence to check current main.'};
  // Check only the existing validation workflow. A queued/running PR has
  // priority; the next cadence can validate the latest combined main.
  if(await hasActivePR())return {active:false,deferred:true,reason:'PR validation is queued or running; scheduled comprehensive validation deferred to the next idle cadence.'};
  for(const prior of candidates(runs,current)){
    if(prior.event==='workflow_dispatch'&&!await isManualRelease(prior.id))continue;
    if(prior.event==='schedule'&&!await isScheduledBaseline(prior.id))continue;
    if(!sha(prior.head_sha))throw Error('Invalid previous workflow revision');
    if(prior.head_sha===head||!changed(prior.head_sha,head))return {active:false,deferred:false,reason:`Runtime/test tree unchanged since workflow run ${prior.id} (${prior.conclusion}); idle schedule skipped. This is not a new pass; explicitly dispatch release=true to retry an unchanged failed revision.`};
    return {active:true,deferred:false,reason:`Runtime/test tree changed since workflow run ${prior.id}; scheduled comprehensive validation required.`};
  }
  // First usable baseline only; subsequent idle checks compare exact tree paths.
  return {active:true,deferred:false,reason:'No prior completed scheduled/explicit release baseline; establish one comprehensive result.'};
}
function changed(base,head) {
  const p=spawnSync('git',['diff','--quiet',base,head,'--',...paths],{stdio:'ignore'});
  if(p.status===0)return false;
  if(p.status===1)return true;
  throw Error('Unable to compare exact runtime/test revisions');
}
async function main() {
  const repo=process.env.GITHUB_REPOSITORY,token=process.env.GH_TOKEN,current=process.env.GITHUB_RUN_ID;
  if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo??'')||!token||!runId(current))throw Error('Missing scheduled workflow history credentials');
  async function api(path) {
    const r=await fetch('https://api.github.com/repos/'+repo+'/actions/'+path,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error('Workflow history unavailable (HTTP '+r.status+')');
    return r.json();
  }
  const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  let tip=null;
  try{tip=execFileSync('git',['rev-parse','--verify','refs/remotes/origin/main^{commit}'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{/* checkout may not expose the remote ref */}
  const history=await api('workflows/validation.yml/runs?branch=main&status=completed&per_page=50');
  const jobs=async id=>(await api('runs/'+id+'/jobs?filter=latest&per_page=100')).jobs;
  const hasActivePR=async()=>{
    const rows=await Promise.all(['in_progress','queued','pending'].map(status=>api('workflows/validation.yml/runs?event=pull_request&status='+status+'&per_page=1')));
    if(rows.some(r=>!Array.isArray(r.workflow_runs)))throw Error('Invalid active PR history');
    return rows.some(r=>r.workflow_runs.length>0);
  };
  const result=await decide({runs:history.workflow_runs,current,head,tip,changed,hasActivePR,
    isManualRelease:async id=>manualReleaseAttempt(await jobs(id)),isScheduledBaseline:async id=>scheduledBaseline(await jobs(id))});
  console.log(result.reason);
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,result.reason+'\n');
  if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'active='+result.active+'\ndeferred='+result.deferred+'\n');
}
if(require.main===module)main().catch(e=>{
  const reason='Scheduled validation could not safely determine a new runtime/test revision: '+e.message+'. No comprehensive run was started; inspect the history check and use an explicit release dispatch if needed.';
  console.error(reason);
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,reason+'\n');
  process.exitCode=1;
});
module.exports={paths,candidates,manualReleaseAttempt,scheduledBaseline,decide,changed};
