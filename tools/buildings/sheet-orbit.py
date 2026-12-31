# Matched before/after sheet from two capture-orbit.cjs output folders:
#   python3 -I tools/buildings/sheet-orbit.py BEFORE AFTER OUT.jpg view[,view] id[,id] [width]
# One row per station; each view is a before column then an after column.
import sys
from PIL import Image, ImageDraw

before, after, out, views, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(','), sys.argv[5].split(',')
first = Image.open(f'{after}/{ids[0]}-{views[0]}.jpg')
w = int(sys.argv[6]) if len(sys.argv) > 6 else 384
h = round(w * first.height / first.width)
head = 18
sheet = Image.new('RGB', (w * 2 * len(views) + 4 * (len(views) - 1), head + h * len(ids)), (12, 14, 18))
draw = ImageDraw.Draw(sheet)
for c, view in enumerate(views):
    x = c * (2 * w + 4)
    draw.text((x + 4, 3), f'{view}: before', fill='white')
    draw.text((x + w + 4, 3), f'{view}: after', fill='white')
    for r, station in enumerate(ids):
        for k, folder in enumerate((before, after)):
            sheet.paste(Image.open(f'{folder}/{station}-{view}.jpg').resize((w, h)), (x + k * w, head + r * h))
for r, station in enumerate(ids):
    draw.rectangle([0, head + r * h, 6 * len(station) + 8, head + r * h + 13], fill=(0, 0, 0))
    draw.text((3, head + r * h + 1), station, fill='white')
sheet.save(out, quality=84)
print(out, sheet.size)
