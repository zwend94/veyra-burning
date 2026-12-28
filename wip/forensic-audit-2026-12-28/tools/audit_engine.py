#!/usr/bin/env python3
"""Deterministic branch reconciliation. Read-only over a bare mirror.
usage: audit_engine.py MIRROR PRS_JSON OUT_JSON
Per ref: ancestry, git-cherry patch equivalence, exact blob equivalence (tip / any point of main history),
and added-line presence (main tip / any main history), plus syntax + placeholder scan of novel JS blobs."""
import subprocess,sys,json,re,os,collections,tempfile
M,PRS,OUT=sys.argv[1:4]
def g(*a,inp=None,ok=False):
    r=subprocess.run(['git','-C',M,*a],input=inp,capture_output=True)
    if r.returncode and not ok: raise SystemExit((a,r.stderr[:500]))
    return r.stdout
def gt(*a,**k): return g(*a,**k).decode('utf8','replace')
MAIN=gt('rev-parse','refs/heads/main').strip()
TEXT=('.js','.mjs','.cjs','.css','.html','.json','.md','.yml','.yaml','.py','.txt','.svg','.webmanifest','.sh','.ts')
class Cat:
    def __init__(s): s.p=subprocess.Popen(['git','-C',M,'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE); s.c={}
    def __call__(s,sha):
        s.p.stdin.write((sha+'\n').encode());s.p.stdin.flush()
        h=s.p.stdout.readline().split()
        if len(h)<3: return b''
        d=s.p.stdout.read(int(h[2]));s.p.stdout.read(1);return d
cat=Cat()
def tree(ref):
    d={}
    for e in g('ls-tree','-r','-z',ref).split(b'\0'):
        if e:
            m,p=e.split(b'\t',1);m=m.split()
            if m[1]==b'blob': d[p.decode('utf8','replace')]=m[2].decode()
    return d
def norm(l): return re.sub(r'\s+',' ',l.strip())
def lines(b): return [norm(x) for x in b.decode('utf8','replace').splitlines()]
def signif(l): return len(l)>=12 and re.search(r'[A-Za-z]{3}',l)
# main history: every blob ever at every path, every significant text line ever
tip=tree(MAIN); tipblobs=set(tip.values())
hist=collections.defaultdict(set); allh=set()
for l in gt('log','-m','--raw','--no-abbrev','--no-renames','--format=','-z',MAIN).split('\0:'):
    pass
raw=gt('log','-m','--raw','--no-abbrev','--no-renames','--format=',MAIN)
for l in raw.splitlines():
    if l.startswith(':'):
        meta,p=l.split('\t',1);s=meta.split()[3]
        if set(s)!={'0'}: hist[p].add(s);allh.add(s)
for p,s in tip.items(): hist[p].add(s);allh.add(s)
tipl=set();histl=set()
def istext(p): return p.endswith(TEXT)
done=set()
for p,ss in hist.items():
    if not istext(p): continue
    for s in ss:
        if s in done: continue
        done.add(s);d=cat(s)
        if len(d)>3_000_000: continue
        L=set(filter(signif,lines(d)));histl|=L
        if s in tipblobs: tipl|=L
print('main blobs',len(allh),'hist lines',len(histl),'tip lines',len(tipl),file=sys.stderr)
prs=json.load(open(PRS))
PH=re.compile(r'(?i)(placeholder[_ -]?(content|source|file)?|\bREPLACE_?ME\b|\bTODO_REPLACE\b|\.\.\. ?(existing|rest of|unchanged|remaining)|<(file|full|source)[^>]{0,40}>|truncated|see (attached|local) file|\bLOCAL_FILE\b|@@FILE|\{\{[A-Z_]+\}\})')
def cls(p):
    if p.startswith('.github/'): return 'ci'
    if p.startswith('docs/') or p.endswith('.md'): return 'docs'
    if p.startswith('tests/'): return 'tests'
    if p.startswith(('js/','css/','mini/')) or p in('index.html','sw.js','asset-showroom.html','manifest.webmanifest'): return 'source'
    if p.startswith('assets/'): return 'assets'
    if p.startswith('tools/'): return 'tools'
    return 'config'
syn={}
def syntax(s,p):
    if s in syn: return syn[s]
    a=['node','--check','--input-type=module'] if not p.endswith('.cjs') else ['node','--check','--input-type=commonjs']
    r=subprocess.run(a,input=cat(s),capture_output=True)
    syn[s]='' if r.returncode==0 else r.stderr.decode()[:300]; return syn[s]
fcache={}
def fileinfo(p,mbs,hs):
    k=(p,mbs,hs)
    if k in fcache: return fcache[k]
    f={'path':p,'kind':cls(p),'blob':hs,'op':'D' if hs is None else('A' if mbs is None else 'M')}
    if hs is None:
        f['eq']='deleted_in_main' if p not in tip else 'deletion_not_in_main'
    elif tip.get(p)==hs: f['eq']='exact_tip'
    elif hs in hist[p]: f['eq']='exact_history'
    elif hs in allh: f['eq']='exact_other_path'
    else:
        f['eq']='novel'
        if istext(p):
            d=cat(hs);old=set(lines(cat(mbs))) if mbs else set()
            add=[l for l in lines(d) if signif(l) and l not in old]
            f['added']=len(add)
            f['never']=[l[:220] for l in add if l not in histl]; f['n_never']=len(f['never'])
            f['n_hist_only']=sum(1 for l in add if l in histl and l not in tipl)
            f['size']=len(d);f['base_size']=len(cat(mbs)) if mbs else 0;f['main_size']=len(cat(tip[p])) if p in tip else 0
            ph=[l[:160] for l in f['never'] if PH.search(l)]
            if ph: f['ph']=ph[:5]
            if len(d)<400 and p.endswith(('.js','.mjs','.cjs')): f['tiny']=d.decode('utf8','replace')
            if p.endswith(('.js','.mjs','.cjs')):
                e=syntax(hs,p)
                if e: f['syntax_error']=e
        else: f['size']=len(cat(hs))
    fcache[k]=f;return f
heads=[l.split() for l in gt('for-each-ref','--format=%(objectname) %(refname)','refs/heads').splitlines()]
pulls=[l.split() for l in gt('for-each-ref','--format=%(objectname) %(refname)','refs/pull').splitlines()]
inbranches=set(gt('rev-list',*[h for h,_ in heads]).split())
work=heads+[p for p in pulls if p[0] not in inbranches]
# containment between branch heads
anc=collections.defaultdict(set)
for h in {h for h,_ in heads}: anc[h]=set(gt('rev-list',h).split())
mainset=anc[MAIN]
out={'main':MAIN,'branches':[]}
cc={}
for h,ref in work:
    n=ref.replace('refs/heads/','')
    if h in cc: r=dict(cc[h])
    else:
        A=anc[h] or set(gt('rev-list',h).split())
        mb=gt('merge-base',MAIN,h,ok=True).strip()
        uniq=A-mainset
        ch=[l.split(' ',2) for l in gt('cherry','-v',MAIN,h).splitlines()]
        r={'head':h,'date':gt('log','-1','--format=%cI',h).strip(),'author':gt('log','-1','--format=%an',h).strip(),'subject':gt('log','-1','--format=%s',h).strip(),
           'merge_base':mb,'ahead':len(uniq),'behind':len(mainset-A),'ancestor':h in mainset,
           'commits':[{'sha':s,'patch_eq':m=='-','subject':t[:140]} for m,s,t in ch],
           'patch_eq':sum(1 for c in ch if c[0]=='-'),'patch_new':sum(1 for c in ch if c[0]=='+')}
        T=tree(h);B=tree(mb) if mb else {}
        r['files']=[fileinfo(p,B.get(p),T.get(p)) for p in sorted(set(T)|set(B)) if T.get(p)!=B.get(p)]
        r['missing_syms']=[]
        cc[h]=dict(r)
    r['branch']=n
    P=[{'number':p['number'],'state':'merged' if p['merged_at'] else p['state'],'base':p['base'],'head_sha':p['head_sha'],'merge_sha':p['merge_sha'] if p['merged_at'] else None,'title':p['title'],
        'by':'ref' if p['head_ref']==n else('sha' if p['head_sha']==h else 'pull')} for p in prs if p['head_ref']==n or p['head_sha']==h or n=='refs/pull/%d/head'%p['number']]
    for q in P:
        q['branch_moved_after']=q['head_sha']!=h
        q['merge_in_main']=q['merge_sha'] in mainset if q['merge_sha'] else None
    r['prs']=P
    r['same_head']=[x.replace('refs/heads/','') for k,x in heads if k==h and x!=ref]
    r['contained_in']=[x.replace('refs/heads/','') for k,x in heads if k!=h and x!='refs/heads/main' and h in anc[k]]
    out['branches'].append(r)
json.dump(out,open(OUT,'w'))
