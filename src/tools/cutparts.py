"""Ricava toro, scritta e favicon dal logo scontornato.
Uso: python3 -I cutparts.py <cartella_logo_out>"""
import sys, pathlib
from PIL import Image

d = pathlib.Path(sys.argv[1])
Image.MAX_IMAGE_PIXELS = None
full = Image.open(d / "_full_alpha.png")

def crop(box, name, width):
    c = full.crop(box)
    bb = c.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = 6
    c = c.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, c.width), min(bb[3] + pad, c.height)))
    if c.width > width:
        c = c.resize((width, round(c.height * width / c.width)), Image.LANCZOS)
    c.save(d / name, optimize=True)
    print(name, c.size)
    return c

toro = crop((340, 1040, 2900, 2572), "logo-toro.png", 640)
crop((340, 2636, 2900, 3048), "logo-scritta.png", 1400)

for size, name, inner in [(128, "favicon.png", 116), (180, "apple-touch-icon.png", 152)]:
    bg = Image.new("RGBA", (size, size), (10, 8, 7, 255))
    t = toro.copy(); t.thumbnail((inner, inner), Image.LANCZOS)
    bg.alpha_composite(t, ((size - t.width) // 2, (size - t.height) // 2))
    bg.convert("RGB").save(d / name)
    print(name, size)
