import sys
from PIL import Image,ImageDraw
out=sys.argv[1];pairs=[sys.argv[i:i+2] for i in range(2,len(sys.argv),2)]
W,H=1120,630;s=Image.new('RGB',(W*2+8,(H+8)*len(pairs)-8),(20,20,24));d=ImageDraw.Draw(s)
for j,(a,b) in enumerate(pairs):
  for i,(f,t) in enumerate([(a,'BEFORE'),(b,'AFTER')]):
    s.paste(Image.open(f).convert('RGB').resize((W,H)),(i*(W+8),j*(H+8)));d.rectangle((i*(W+8),j*(H+8),i*(W+8)+92,j*(H+8)+24),fill=(0,0,0));d.text((i*(W+8)+10,j*(H+8)+6),t,fill=(255,255,255))
s.save(out,quality=86)
