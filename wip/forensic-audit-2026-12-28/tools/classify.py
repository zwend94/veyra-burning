#!/usr/bin/env python3
"""engine.json + findings/{A,B,C,LEAD}.json -> manifest jsonl/csv + validation. LEAD overrides B overrides A overrides C."""
import json,csv,sys,os,collections,subprocess
S,W=sys.argv[1:3]
E=json.load(open(S+'/raw/engine.json'));F={}
for n in 'C','A','B','LEAD':
    p=f'{S}/findings/{n}.json'
    if os.path.exists(p):
        for x in json.load(open(p)): F[x['branch']]={**x,'by':n}
DISP={'FULLY_INTEGRATED':'No recovery needed; retain ref until the owner decides','SOURCE_EQUIVALENT':'No recovery needed; retain ref until the owner decides','DIAGNOSTIC_ONLY':'Evidence only; do not merge','SUPERSEDED':'Do not merge; keep as history','DOCUMENTATION_ONLY':'Reconcile only facts still true; do not merge wholesale'}
rows=[]
def mk(r):
    fs=r['files'];eq=collections.Counter(f['eq'] for f in fs)
    nov=[f for f in fs if f['eq'] in('novel','deletion_not_in_main') and f.get('n_never',1)>0]
    merged=[p for p in r['prs'] if p['state']=='merged' and p['merge_in_main'] and not p['branch_moved_after']]
    f=F.get(r['branch']);ev=[];conf='high';out=[]
    if r['branch']=='main': c='FULLY_INTEGRATED';ev=['baseline ref'];m='baseline'
    elif r['ancestor']: c='FULLY_INTEGRATED';m='commit_ancestry';ev=[f"head {r['head'][:10]} is an ancestor of main"]
    elif not nov:
        m='patch_equivalence' if r['patch_new']==0 else 'exact_blob_equivalence' if set(eq)<={'exact_tip','exact_history','deleted_in_main','exact_other_path'} else 'line_equivalence'
        c='FULLY_INTEGRATED' if merged else 'SOURCE_EQUIVALENT'
        if m=='line_equivalence': conf='medium'
        ev=[f"{r['patch_eq']}/{r['patch_eq']+r['patch_new']} commits patch-equivalent (git cherry)",'changed files vs main history: '+', '.join(f'{k}={v}' for k,v in sorted(eq.items()))]
        if merged: ev.append('merged PR #%d, merge %s is in main'%(merged[0]['number'],merged[0]['merge_sha'][:10]))
        if m=='line_equivalence': ev.append('every significant added line exists in main history')
    elif f:
        c=f['verdict'];m='source_review';conf=f.get('confidence','medium')
        e=f.get('evidence');ev=e if isinstance(e,list) else [str(e)]
        out=f.get('absent_from_main') or f.get('recoverable') or []
    else: c='UNRESOLVED';m='none';conf='low';ev=['novel lines not yet reviewed']
    return {'branch':r['branch'],'head_sha':r['head'],'latest_commit':r['date'],'subject':r['subject'],'ahead':r['ahead'],'behind':r['behind'],'merge_base':r['merge_base'],'ancestor_of_main':r['ancestor'],
     'patch_equivalent_commits':r['patch_eq'],'patch_unique_commits':r['patch_new'],'unique_commits':[x['sha'] for x in r['commits'] if not x['patch_eq']][:40],
     'files_changed':len(fs),'file_equivalence':dict(eq),'novel_files':[{'path':x['path'],'kind':x['kind'],'blob':x['blob'],'lines_never_in_main':x.get('n_never')} for x in nov],
     'prs':[{k:p[k] for k in('number','state','base','merge_sha','branch_moved_after')} for p in r['prs']],'same_head_branches':r['same_head'],'contained_in_branches':[x for x in r['contained_in']][:12],
     'classification':c,'method':m,'confidence':str(conf).lower(),'evidence':ev,'outstanding':out,'outstanding_files':[x['path'] for x in nov] if c in('OUTSTANDING_IMPLEMENTATION','PARTIALLY_INTEGRATED','BROKEN_OR_INCOMPLETE','UNRESOLVED') else [],
     'needs_further_investigation':c=='UNRESOLVED' or (c in('OUTSTANDING_IMPLEMENTATION','PARTIALLY_INTEGRATED','BROKEN_OR_INCOMPLETE')),
     'recommended_disposition':(f or {}).get('disposition') or DISP.get(c,'See RECOVERY_ROADMAP.md'),'reviewed_by':{'A':'subagent A','B':'subagent B','C':'subagent C','LEAD':'lead'}.get((f or {}).get('by')) if m=='source_review' else 'engine'}
allr=[mk(r) for r in E['branches']]
rows=sorted([r for r in allr if not r['branch'].startswith('refs/pull/')],key=lambda r:r['branch'])
extra=[r for r in allr if r['branch'].startswith('refs/pull/')]
# groups
json.dumps(rows)
open(W+'/BRANCH_MANIFEST.jsonl','w').write(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in rows))
open(W+'/DELETED_PR_HEADS.jsonl','w').write(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in extra))
with open(W+'/BRANCH_MANIFEST.csv','w',newline='') as fh:
    k=['branch','classification','confidence','method','head_sha','latest_commit','ahead','behind','merge_base','ancestor_of_main','patch_equivalent_commits','patch_unique_commits','files_changed','prs','outstanding_files','outstanding','evidence','needs_further_investigation','recommended_disposition','reviewed_by']
    w=csv.writer(fh);w.writerow(k)
    for r in rows: w.writerow(['; '.join(f"#{p['number']} {p['state']}" for p in r[x]) if x=='prs' else '; '.join(map(str,r[x])) if isinstance(r[x],list) else r[x] for x in k])
# validation
snap={l.split()[1][11:]:l.split()[0] for l in open(S+'/raw/lsremote_start.txt') if '\trefs/heads/' in l}
assert len(rows)==len(snap)==len({r['branch'] for r in rows}) and {r['branch']:r['head_sha'] for r in rows}==snap
shas={x for r in rows+extra for x in [r['head_sha'],r['merge_base'],*r['unique_commits']] if x}
o=subprocess.run(['git','-C',S+'/mirror.git','cat-file','--batch-check'],input='\n'.join(shas),capture_output=True,text=True).stdout
assert 'missing' not in o
cnt=collections.Counter(r['classification'] for r in rows);assert sum(cnt.values())==len(snap)
print('VALID',len(rows),'shas',len(shas));print(dict(cnt));print('by method',dict(collections.Counter(r['method'] for r in rows)))
print('pull-only heads',dict(collections.Counter(r['classification'] for r in extra)),[r['branch'] for r in extra if r['classification']=='UNRESOLVED'])
print('unresolved',[r['branch'] for r in rows if r['classification']=='UNRESOLVED'][:12])
