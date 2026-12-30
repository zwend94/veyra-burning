#!/usr/bin/env python3
"""Build the before/after evidence sheet from tests/material-production.cjs screenshots.

Run from the repository root after the desktop and phone runs: python3 -I tools/materials/compare-sheet.py
Prints the share of pixels that changed by more than 6 levels; near zero means the material does not read.
"""
from PIL import Image, ImageChops, ImageDraw

CROPS = {'masonry': (250, 120, 750, 400), 'booth': (250, 160, 750, 440), 'freighter': (100, 170, 720, 520)}
sheet = Image.new('RGB', (1200, 1020))

def shot(tag, name, label):
    return Image.open(f'tests/shots/{tag}-material-{name}-{label}.png').convert('RGB')

for row, (name, box) in enumerate(CROPS.items()):
    for column, label in enumerate(['before', 'after']):
        tile = shot('desktop', name, label).crop(box).resize((600, 340), Image.LANCZOS)
        sheet.paste(tile, (column * 600, row * 340))
        ImageDraw.Draw(sheet).text((column * 600 + 8, row * 340 + 6), f'{name} {label}', fill=(255, 255, 0))
    for tag in ('desktop', 'phone'):
        bands = ImageChops.difference(shot(tag, name, 'before'), shot(tag, name, 'after')).split()
        worst = ImageChops.lighter(ImageChops.lighter(bands[0], bands[1]), bands[2])
        print(tag, name, round(sum(worst.histogram()[7:]) / (worst.width * worst.height), 4))
sheet.save('docs/evidence/material-production/desktop-before-after.jpg', quality=82)
