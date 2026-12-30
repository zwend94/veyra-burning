#!/usr/bin/env python3
"""Download the CC0 scans behind the material atlas and pack them.

One greyscale WebP per family, 256 x 768: albedo, roughness and height stacked, each centred on 128,
the channels js/material-recipes.js bakes. Greyscale keeps lossy compression from mixing them, and
quality steps down until the file is inside the registry's 24 KiB texture limit. Downloads stay in memory; nothing is executed.
Run from the repository root: python3 -I tools/materials/pack-cc0.py
"""
import hashlib, io, json, random, urllib.request, zipfile
from PIL import Image, ImageChops, ImageStat

SIZE = 256
# family: (library, asset id). Scans chosen for grain and wear: the rigid finish already draws joints.
SOURCES = {
    'masonry': ('polyhaven', 'sandstone_blocks_04'),
    'leather': ('ambientcg', 'Leather037'),
    'metal': ('ambientcg', 'Metal009'),
    'industrial': ('ambientcg', 'PaintedMetal004'),
}
SPREAD = 36  # standard deviation each channel is normalised to, matching the recipes' strength
# Grain finer than a few millimetres averages to nothing at play distance, so these families also get
# broad wear patches: (patches across one tile, grain kept, patch strength), the last two per
# channel: albedo, roughness, height.
WEAR = {'leather': (5, (.45, .7, .45), (.6, -.5, 0))}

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

def patches(cells, seed):
    """Seeded, tileable value noise: a wrapped grid, upsampled and cropped from a 3 x 3 repeat."""
    rng = random.Random(seed)
    grid = Image.new('L', (cells, cells))
    grid.putdata([max(0, min(255, round(rng.gauss(128, 62)))) for _ in range(cells * cells)])
    tiled = Image.new('L', (cells * 3, cells * 3))
    for x in range(3):
        for y in range(3):
            tiled.paste(grid, (x * cells, y * cells))
    return tiled.resize((SIZE * 3, SIZE * 3), Image.BICUBIC).crop((SIZE, SIZE, SIZE * 2, SIZE * 2))

for family, (library, name) in SOURCES.items():
    source = maps(library, name)
    digest = hashlib.sha256(b''.join(source)).hexdigest()
    path = f'assets/textures/material-{family}.webp'
    strip = Image.new('L', (SIZE, SIZE * 3))
    for i, data in enumerate(source):
        layer = channel(data)
        if family in WEAR:
            cells, grain, strength = WEAR[family]
            layer = layer.point(lambda v: round(128 + (v - 128) * grain[i]))
            broad = patches(cells, family).point(lambda v: round(128 + (v - 128) * strength[i]))
            layer = ImageChops.add(layer, broad, scale=1, offset=-128)
        strip.paste(layer, (0, i * SIZE))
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
