"""Cuts ChatGPT's pictures (art_src/) into the website's layers (img/). Run after a picture changes:  python3 tools/cut_art.py"""
import subprocess
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / "art_src", ROOT / "img"
SKY = (22, 7, 63)


def save(im, name, wide=0, q=88):
    if wide and im.width > wide:
        im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
    tmp = OUT / "_tmp.png"
    im.save(tmp)
    subprocess.run(["cwebp", "-quiet", "-q", str(q), "-alpha_q", "95", "-m", "6", str(tmp), "-o", str(OUT / f"{name}.webp")], check=True)
    tmp.unlink()
    print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1000, "KB")


def bleed(rgb, solid, reach=4):
    """the paint's own colour carried out over its edge, so the soft rim shows no background"""
    out, px, m = rgb.copy(), rgb.load(), solid.load()
    ring = ImageChops.subtract(solid.filter(ImageFilter.MaxFilter(2 * reach + 1)), solid)
    o, r = out.load(), ring.load()
    for y in range(rgb.height):
        for x in range(rgb.width):
            if r[x, y]:
                near = [px[i, j] for j in range(max(0, y - reach), min(rgb.height, y + reach + 1))
                        for i in range(max(0, x - reach), min(rgb.width, x + reach + 1)) if m[i, j]]
                near = near or [px[x, y]]
                o[x, y] = tuple(sum(c[k] for c in near) // len(near) for k in range(3))
    return out


def pieces():
    im = Image.open(SRC / "pieces.png").convert("RGB")
    r, g, b = im.split()
    back = ImageChops.subtract(ImageChops.darker(r, b), g).point(lambda v: 255 if v > 95 else 0)
    paint = back.point(lambda v: 255 - v)
    solid = paint.filter(ImageFilter.MinFilter(5))
    clean = bleed(im, solid)
    clean.putalpha(paint.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)))
    w, h = im.size
    for name, box, wide in (("pond", (0, 0, w // 2, 600), 0), ("mine", (w // 2, 0, w, 600), 0), ("hero", (0, 600, w // 2, h), 0), ("moth", (w // 2, 600, w, h), 0)):
        part = clean.crop(box)
        save(part.crop(part.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()), name, wide)


def back():
    im = Image.open(SRC / "back.png").convert("RGB")
    save(im.crop((0, 130, im.width, 350)), "ceiling", q=90)
    save(im.crop((0, 470, im.width, 725)), "hills", q=92)


def lantern():
    im = Image.open(SRC / "lantern.png").convert("RGB")
    r, g, b = im.split()
    glass = Image.new("L", im.size, 0)
    glass.paste(255, (430, 438, 812, 882))
    fire = ImageChops.add(ImageChops.subtract(r, b), r.point(lambda v: max(0, min(255, (v - 110) * 3))))
    fire = ImageChops.multiply(fire.point(lambda v: min(255, v * 2)), glass)
    flame = bleed(im, fire.point(lambda v: 255 if v > 250 else 0).filter(ImageFilter.MinFilter(3)))
    flame.putalpha(fire.filter(ImageFilter.GaussianBlur(0.6)))
    save(flame.crop((430, 438, 812, 882)), "flame", 260)
    # the teal frame and its cream knob: green well above the night's
    teal = g.point(lambda v: max(0, min(255, (v - 45) * 5)))
    teal = ImageChops.multiply(teal, ImageChops.invert(glass))
    frame = bleed(im, teal.point(lambda v: 255 if v > 250 else 0).filter(ImageFilter.MinFilter(3)))
    frame.putalpha(teal.filter(ImageFilter.GaussianBlur(0.6)))
    save(frame.crop((290, 78, 962, 1127)), "lantern", 460)


if __name__ == "__main__":
    pieces(); back(); lantern()
