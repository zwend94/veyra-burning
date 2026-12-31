import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
h = int(ims[0].height * w / ims[0].width)
sheet = Image.new('RGB', (cols*w, ((len(ims)+cols-1)//cols)*h), (255,0,255))
for i,(f,im) in enumerate(zip(files,ims)):
    t = im.resize((w,h), Image.LANCZOS); d = ImageDraw.Draw(t)
    name = f.split('/')[-1][:-4]
    d.rectangle([0,0,len(name)*6+6,12], fill=(0,0,0)); d.text((3,1), name, fill=(255,255,255))
    sheet.paste(t, ((i%cols)*w, (i//cols)*h))
sheet.save(out, quality=88)
