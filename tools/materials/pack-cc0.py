#!/usr/bin/env python3
"""Download the CC0 scans behind the material atlas and pack them.

One greyscale WebP per family, 256 x 768: albedo, roughness and height stacked, each centred on 128,
the channels js/material-recipes.js bakes. Greyscale keeps lossy compression from mixing them, and
quality steps down until the file is inside the registry's 24 KiB texture limit. Downloads stay in memory; nothing is executed.
Run from the repository root: python3 -I tools/materials/pack-cc0.py
"""
import hashlib, io, json, urllib.request, zipfile
from PIL import Image, ImageStat

SIZE = 256
# family: (library, asset id). Scans chosen for grain and wear: the rigid finish already draws joints.
SOURCES = {
    'masonry': ('polyhaven', 'sandstone_blocks_04'),
    'leather': ('ambientcg', 'Leather037'),
    'metal': ('ambientcg', 'Metal009'),
    'industrial': ('ambientcg', 'PaintedMetal004'),
}
SPREAD = 36  # standard deviation each channel is normalised to, matching the recipes' strength

def get(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'asset-fetch/1.0'})
    return urllib.request.urlopen(request, timeout=60).read()

def maps(library, name):
    if library == 'ambientcg':
        data = get(f'https://ambientcg.com/get?file={name}_1K-JPG.zip')
        archive = zipfile.ZipFile(io.BytesIO(data))
        read = lambda suffix: archive.read(f'{name}_1K-JPG_{suffix}.jpg')
        return [read('Color'), read('Roughness'), read('Displacement')]
    files = json.loads(get(f'https://api.polyhaven.com/files/{name}'))
    return [get(files[key]['1k']['jpg']['url']) for key in ('Diffuse', 'Rough', 'Displacement')]

def channel(data):
    image = Image.open(io.BytesIO(data)).convert('L').resize((SIZE, SIZE), Image.LANCZOS)
    stat = ImageStat.Stat(image)
    mean, deviation = stat.mean[0], stat.stddev[0]
    # A nearly flat map (bare metal height) is not stretched into noise.
    gain = SPREAD / max(deviation, 12)
    return image.point(lambda v: max(0, min(255, round(128 + (v - mean) * gain))))

for family, (library, name) in SOURCES.items():
    source = maps(library, name)
    digest = hashlib.sha256(b''.join(source)).hexdigest()
    path = f'assets/textures/material-{family}.webp'
    strip = Image.new('L', (SIZE, SIZE * 3))
    for i, data in enumerate(source):
        strip.paste(channel(data), (0, i * SIZE))
    for quality in range(90, 20, -4):
        buffer = io.BytesIO()
        strip.save(buffer, 'WEBP', quality=quality, method=6)
        out = buffer.getvalue()
        if len(out) <= 24 * 1024:
            break
    else:
        raise SystemExit(f'{family}: cannot fit 24 KiB')
    open(path, 'wb').write(out)
    print(family, name, 'quality', quality, 'sourceSha256', digest, 'bytes', len(out))
