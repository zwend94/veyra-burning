#!/usr/bin/env python3
"""Identifiers/string keys introduced by novel lines of a branch that occur nowhere in main tip. usage: symbols.py ENGINE MIRROR branch..."""
import json,sys,re,subprocess
E,M,*bs=sys.argv[1:]
d={r['branch']:r for r in json.load(open(E))['branches']}
txt=subprocess.run(['git','-C',M,'grep','-hI','-e','','main','--','js','css','tests','tools','api','index.html','.github','*.json'],capture_output=True).stdout.decode('utf8','replace')
toks=set(re.findall(r'[A-Za-z_$][\w$-]{3,}',txt))
for b in bs or d:
    r=d[b];o=[]
    for f in r['files']:
        if f.get('n_never') and f['kind'] in('source','tests','tools'):
            t=sorted({x for l in f['never'] for x in re.findall(r'[A-Za-z_$][\w$-]{3,}',l)}-toks)
            o.append((f['path'],f['op'],f"never {f['n_never']}/{f['added']}",f"main {f.get('main_size')} br {f['size']}",len(t),t[:28]))
    if o:
        print('###',b); [print('  ',*x) for x in o]
