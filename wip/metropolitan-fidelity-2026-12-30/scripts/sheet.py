import sys
from PIL import Image
out=sys.argv[1];cols=int(sys.argv[2]);f=sys.argv[3:]
ims=[Image.open(x).convert('RGB').resize((960,540)) for x in f]
r=(len(ims)+cols-1)//cols
s=Image.new('RGB',(960*cols,540*r))
for i,m in enumerate(ims): s.paste(m,((i%cols)*960,(i//cols)*540))
s.save(out,quality=88)
