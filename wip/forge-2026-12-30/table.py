# README size table. First: node tools/build-forge-assets.mjs --check > check.txt; then python3 table.py check.txt (from the repository root)
import json,re,sys
r={}
for l in open(sys.argv[1]):
    if l.startswith('{'):
        d=json.loads(l);r[d['id']]=d
m={a['id']:a for a in json.load(open('assets/manifest.json'))['assets']}
rng=dict(re.findall(r"'([\w-]+)':Object.freeze\(\{range:(\d+)",open('js/asset-quality.js').read()))
print('| Asset | Triangles: original / medium / high | File KiB: original / medium / high | Draws | Detail within | Build, medium / high |\n|---|---:|---:|---:|---:|---:|')
for i in ['cargo-tug','elyndra-monitoring-skiff','docking-arm','station-hub','station-ring','hangar-bay','metro-corner-storefront','transit-stop','zenith-dining-booth','cargo-crate']:
    b,a,h=m[i],r[i+'-medium'],r[i+'-high'];k=lambda n:f'{n/1024:.0f}'
    print(f"| `{i}` | {b['triangles']:,} / {a['triangles']:,} / {h['triangles']:,} | {k(b['bytes'])} / {k(a['bytes'])} / {k(h['bytes'])} | {b['draws']} | {rng[i]} m | {a['ms']/1000:.1f} / {h['ms']/1000:.1f} s |")
