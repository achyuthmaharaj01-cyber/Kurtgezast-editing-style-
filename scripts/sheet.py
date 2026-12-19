"""Contact sheet: tile stills two per row at 960x540, each labelled with its file name.

usage: python3 -I scripts/sheet.py <out.jpg> <still.png> [still.png ...]
"""
import sys
from PIL import Image, ImageDraw

out, files = sys.argv[1], sys.argv[2:]
cols = 2 if len(files) > 1 else 1
w, h = 960, 540
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (w * cols, h * rows), "black")
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((w, h))
    x, y = (i % cols) * w, (i // cols) * h
    sheet.paste(im, (x, y))
    d.text((x + 8, y + 8), f.split("/")[-1], fill="yellow")
sheet.save(out, quality=88)
