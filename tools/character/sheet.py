"""Contact sheet: python tools/character/sheet.py OUT.jpg COLUMNS CELL_HEIGHT image..."""
import sys
from PIL import Image
out, cols, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = [Image.open(p).convert('RGB') for p in sys.argv[4:]]
ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in ims]; w = max(i.width for i in ims); s = Image.new('RGB', (w * cols, h * -(-len(ims) // cols)))
for k, i in enumerate(ims): s.paste(i, (k % cols * w + (w - i.width) // 2, k // cols * h))
s.save(out, quality=84)
