#!/usr/bin/env python3
"""For each merged PR: share of source lines it added (merge^1..merge) still present in main tip. Flags later loss. Also files removed from main."""
import json,subprocess,re,collections
from concurrent.futures import ThreadPoolExecutor
def g(*a): return subprocess.run(['git','-C','mirror.git',*a],capture_output=True).stdout.decode('utf8','replace')
norm=lambda l: re.sub(r'\s+',' ',l.strip())
sig=lambda l: len(l)>=12 and re.search('[A-Za-z]{3}',l)
P=['js','css','api','tools','index.html','mini']
tip={norm(l) for l in g('grep','-hI','-e','','main','--',*P).splitlines()}
prs=[p for p in json.load(open('raw/prs.json')) if p['merged_at']]
def one(p):
    m=p['merge_sha'];a=[];f=None
    for l in g('diff','-U0','--no-renames',m+'^1',m,'--',*P).splitlines():
        if l.startswith('+++'): f=l[6:]
        elif l.startswith('+') and sig(norm(l[1:])): a.append((f,norm(l[1:])))
    lost=[x for x in a if x[1] not in tip]
    return p,len(a),lost
R=list(ThreadPoolExecutor(8).map(one,prs))
print('merged',len(R),'added',sum(r[1] for r in R),'lost',sum(len(r[2]) for r in R))
for p,n,l in sorted(R,key=lambda r:-len(r[2])/max(r[1],1)):
    if n>=20 and len(l)/n>.25: print(p['number'],p['head_ref'],f'{len(l)}/{n}',collections.Counter(f for f,_ in l).most_common(4))
print('files gone:');
have=set(g('ls-tree','-r','--name-only','main').splitlines())
print([x for x in sorted(set(g('log','--diff-filter=D','--name-only','--format=','main').split('\n'))) if x and x not in have and not x.startswith('docs/qa')])
