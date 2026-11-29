#!/usr/bin/env python3
"""Blur the brand marks the placeholder logo cannot cover: lettering on two
technicians' shirts and the grille emblems of the three featured front-facing cars.
Writes cleaned copies to $SCRATCH/clean/<UNIT>/images/; lib.js serves them in place
of the originals. Boxes are in each source file's own pixels.
Run from the repo root:  SCRATCH=/tmp/dealer-ads-render python3 .claude/dealer-ads-case-study/clean-art.py"""
import os
from PIL import Image, ImageDraw, ImageFilter
ADS = 'AcrobatAnt-HNDACR-Fall-Digital/rounds/rv2/ads'
OUT = os.path.join(os.environ.get('SCRATCH', '/tmp/dealer-ads-render'), 'clean')
BOX = {
    'ACR_300x250_RT/images/rt.png': [(236, 46, 300, 112)],        # shirt lettering
    'ACR_728x90_RT/images/rt.png': [(336, 20, 380, 60)],          # shirt lettering
    'HND_300x600_RT/images/rt.png': [(178, 286, 212, 318)],       # grille emblem (the stamp strip)
    'ACR_300x600_B/images/vehicle.png': [(78, 356, 110, 384)],    # grille emblem
    'ACR_300x600_B/images/vehicle_cutout.png': [(78, 356, 110, 384)],
    'ACR_160x600_B/images/vehicle.png': [(90, 528, 124, 558)],
    'ACR_160x600_B/images/vehicle_cutout.png': [(90, 528, 124, 558)],
}
for f, boxes in BOX.items():
    im = Image.open(os.path.join(ADS, f)).convert('RGBA')
    for (x0, y0, x1, y1) in boxes:
        pad = 6
        reg = im.crop((x0 - pad, y0 - pad, x1 + pad, y1 + pad))
        bl = reg.filter(ImageFilter.GaussianBlur(5))
        m = Image.new('L', reg.size, 0); ImageDraw.Draw(m).ellipse((0, 0, reg.size[0] - 1, reg.size[1] - 1), fill=255)
        reg.paste(bl, (0, 0), m.filter(ImageFilter.GaussianBlur(3))); im.paste(reg, (x0 - pad, y0 - pad))
    out = os.path.join(OUT, f); os.makedirs(os.path.dirname(out), exist_ok=True); im.save(out)
    print('clean', out)
