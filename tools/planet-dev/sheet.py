import sys
from PIL import Image
out,cols,*f=sys.argv[1:];cols=int(cols);w,h=960,540
r=(len(f)+cols-1)//cols;W=Image.new('RGB',(cols*w,r*h))
for i,p in enumerate(f): W.paste(Image.open(p).convert('RGB').resize((w,h)),((i%cols)*w,(i//cols)*h))
W.save(out,quality=82)
