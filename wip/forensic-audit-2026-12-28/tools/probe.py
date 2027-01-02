import json,collections
d=json.load(open('raw/engine.json'));B={r['branch']:r for r in d['branches']}
named="""feature/perf-187-memory-reconcile fix/halden-crowd-crossing feature/listening-court-story-continuation feature/fractured-routes feature/connected-world feature/living-rpg codex/consolidated-development codex/veyra-takeover codex/testing-efficiency feature/galactic-mission-narrative feature/zenith-exchange-commercial-interiors feature/zenith-gameplay-hub fix/performance-retention-verified feature/graphics-pipeline-enhancement docs/grok-build-handoff-2026-12-28""".split()
print('== NAMED')
for n in named:
    r=B.get(n)
    if not r: print(n,'ABSENT');continue
    c=collections.Counter(f['eq'] for f in r['files'])
    print(n,r['head'][:8],'anc' if r['ancestor'] else f"+{r['ahead']}/-{r['behind']} patch={r['patch_new']}",dict(c),'never',sum(f.get('n_never',0) for f in r['files']),[(p['number'],p['state'],p['base'],p['branch_moved_after']) for p in r['prs']])
print('== TINY/SYN/PH')
for r in d['branches']:
    for f in r['files']:
        if 'tiny' in f or 'syntax_error' in f or 'ph' in f: print(r['branch'],f['path'],f['size'],'main',f.get('main_size'),repr(f.get('tiny','')),repr(f.get('syntax_error','')[:150]),f.get('ph'))
print('== merged PR not in main / non-main base')
prs=json.load(open('raw/prs.json'))
import subprocess
ms=set(subprocess.run(['git','-C','mirror.git','rev-list','main'],capture_output=True,text=True).stdout.split())
for p in prs:
    if p['merged_at'] and (p['base']!='main' or p['merge_sha'] not in ms): print(p['number'],p['head_ref'],'->',p['base'],p['merge_sha'][:8],'inmain' if p['merge_sha'] in ms else 'NOTINMAIN')
print('== branch moved after merged PR')
for r in d['branches']:
    for p in r['prs']:
        if p['branch_moved_after']: print(r['branch'],r['head'][:8],p['number'],p['state'],p['head_sha'][:8])
print('== hist-only losses in source')
L=collections.Counter()
for r in d['branches']:
    for f in r['files']:
        if f['eq']=='novel' and f['kind'] in('source','tests','tools'): L[r['branch']]+=f.get('n_hist_only',0)
print(L.most_common(25))
