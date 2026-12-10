"""Scontorna il logo renderizzato su fondo nero: alpha dalla luminosita, colore de-premoltiplicato.
Uso: python3 -I cutlogo.py <png_render> <cartella_output>"""
import sys, pathlib
import numpy as np
from PIL import Image

src, outdir = sys.argv[1], pathlib.Path(sys.argv[2])
outdir.mkdir(parents=True, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
im[:, -12:] = 0; im[:, :12] = 0; im[:12, :] = 0; im[-12:, :] = 0  # bordi pagina (linea residua di Inkscape)
mx = im.max(axis=2)
t0, t1 = 10.0, 120.0
a = np.clip((mx - t0) / (t1 - t0), 0, 1)
col = np.where(a[..., None] > 0.004, im / np.maximum(a[..., None], 1e-3), 0)
col = np.clip(col, 0, 255)
rgba = Image.fromarray(np.dstack([col, a * 255]).astype(np.uint8), "RGBA")

A = np.asarray(rgba.getchannel("A")) > 30
ys, xs = np.where(A)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
print("bbox", x0, y0, x1, y1)
rows = A[:, x0:x1 + 1].sum(axis=1)
segs, inside = [], False
for y in range(y0, y1 + 2):
    v = rows[y] if y < len(rows) else 0
    if v > 0 and not inside:
        start, inside = y, True
    if v == 0 and inside:
        segs.append((start, y - 1, int(rows[start:y].max())))
        inside = False
print("segmenti (y0, y1, larghezza max):")
for s in segs:
    print("  ", s)

def save(img, box, name, width):
    c = img.crop(box)
    bb = c.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = 6
    c = c.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, c.width), min(bb[3] + pad, c.height)))
    if width and c.width > width:
        c = c.resize((width, round(c.height * width / c.width)), Image.LANCZOS)
    c.save(outdir / name, optimize=True)
    print(name, c.size)

np.save(outdir / "_segs.npy", np.array(segs))
rgba.save(outdir / "_full_alpha.png")
pad = 10
save(rgba, (x0 - pad, y0 - pad, x1 + pad, y1 + pad), "logo-carnova.png", 1200)
