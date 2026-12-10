import sys
from PIL import Image
fs=[f"out/preview/one_{f}.png" for f in sys.argv[1].split(",")]
ims=[Image.open(f) for f in fs]; w,h=ims[0].size; c=min(8,len(ims)); r=(len(ims)+c-1)//c
S=Image.new("RGB",(w*c,h*r))
for i,im in enumerate(ims): S.paste(im,((i%c)*w,(i//c)*h))
S.save("out/preview/sheet.png")
