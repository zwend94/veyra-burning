"""List the exact MakeHuman data files the recipes read, with digests, for source review.

  python tools/character/inputs.py MPFB/data docs/asset-fidelity/characters/makehuman-inputs.json
"""
import glob, hashlib, json, os, re, sys
data, out = sys.argv[1:3]; here = os.path.dirname(os.path.abspath(__file__)); use = {}
def need(path, who): use.setdefault(path, set()).add(who)
fixed = re.findall(r"T\('([^']+)'\)", open(os.path.join(here, 'textures.py')).read())
for f in sorted(glob.glob(os.path.join(here, 'recipes', '*.json'))):
    r = json.load(open(f)); who = r['id']
    if 'people' in r: # the townsfolk kit blends several people, each starting from a figure's own recipe
        people = [{**json.load(open(os.path.join(here, 'recipes', q['from'] + '.json'))), **q} for q in r['people'].values()]
        r = dict(targets=[t for q in people for t in q['targets']], expressions={f'{i}{k}': e for i, q in enumerate(people) for k, e in q['expressions'].items()})
    for p in ('3dobjs/base.obj', 'rigs/standard/rig.default.json', 'rigs/standard/weights.default.json'): need(p, who)
    for t in [*r['targets'], *fixed, *('expression/units/caucasian/' + u for e in r['expressions'].values() for u in e)]: need(f'targets/{t}.target.gz', who)
rows = [dict(file='data/' + p, sha256=hashlib.sha256(open(os.path.join(data, p), 'rb').read()).hexdigest(), usedBy=sorted(w)) for p, w in sorted(use.items())]
json.dump(dict(package='MPFB 2.0.18', packageSha256='c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad', files=rows), open(out, 'w'), indent=1); print(len(rows), 'files')
