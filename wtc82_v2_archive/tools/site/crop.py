#!/usr/bin/env python3
# round 078A: crop a sheet scan by fractions of its width / height and scale to at most W px -- for reading details at full resolution
#   crop.py sheet.tif out.png x0 y0 x1 y1 [W]      (x0..y1 in 0..1 of the sheet)
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
f,o=sys.argv[1],sys.argv[2];x0,y0,x1,y1=[float(v) for v in sys.argv[3:7]];W=int(sys.argv[7]) if len(sys.argv)>7 else 1900
im=Image.open(f);w,h=im.size;c=im.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))).convert('L');c.thumbnail((W,W),Image.LANCZOS);c.save(o);print(o,c.size,'px/sheet-px',c.size[0]/(int(x1*w)-int(x0*w)))
