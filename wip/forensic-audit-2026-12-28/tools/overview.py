import json,sys,collections
d=json.load(open(sys.argv[1]))['branches']
c=collections.Counter()
for r in d:
    nov=[f for f in r['files'] if f['eq'] in('novel','deletion_not_in_main')]
    r['nn']=sum(f.get('n_never',0) for f in nov)
    by=collections.Counter()
    for f in nov: by[f['kind']]+=f.get('n_never',0) if 'n_never' in f else 1
    t='ancestor' if r['ancestor'] else 'allpatch' if r['patch_new']==0 else 'allexact' if not nov else 'noneverlines' if r['nn']==0 else 'novel'
    r['t']=t;r['by']=dict(by);c[('PR' if r['branch'].startswith('refs/pull') else 'br',t)]+=1
print(c)
for r in sorted(d,key=lambda r:-r['nn']):
    if r['t']in('novel','noneverlines'):
        print(r['nn'],r['branch'],r['head'][:8],r['date'][5:16],f"+{r['ahead']}/-{r['behind']}",r['by'],' '.join(f"#{p['number']}{p['state'][0]}{'→'+p['base'] if p['base']!='main' else ''}{'*' if p['branch_moved_after'] else ''}" for p in r['prs']),f"in:{len(r['contained_in'])}" if r['contained_in'] else '', 'PH' if any('ph' in f for f in r['files']) else '','SYN' if any('syntax_error' in f for f in r['files']) else '','TINY' if any('tiny' in f for f in r['files']) else '')
