"""Generate the PWA icons from the house mark in public/images/logo.png.

Run from the kitchens-site folder:  python3 scripts/make-icons.py
Needs Pillow. The output files are committed, so this only needs
re-running if the logo changes.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "public/images/logo.png"

# The house mark sits at the right-hand end of the logo (x >= 695 in the
# 965x243 source). The base line that runs under the wordmark continues
# into the crop on the left of the house wall; it is erased so the icon
# shows only the house.
CROP = (695, 0, 965, 243)
STUB_MAX_X = 733 - CROP[0]
STUB_MIN_Y = 125


def house() -> Image.Image:
    im = Image.open(LOGO).convert("RGBA").crop(CROP)
    px = im.load()
    for y in range(STUB_MIN_Y, im.height):
        for x in range(0, STUB_MAX_X):
            px[x, y] = (0, 0, 0, 0)
    return im.crop(im.getbbox())


def on_white(mark: Image.Image, size: int, fill: float) -> Image.Image:
    """Centre the mark on a white square, scaled to `fill` of the side."""
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    scale = (size * fill) / max(mark.width, mark.height)
    w, h = round(mark.width * scale), round(mark.height * scale)
    m = mark.resize((w, h), Image.LANCZOS)
    canvas.alpha_composite(m, ((size - w) // 2, (size - h) // 2))
    return canvas.convert("RGB")


def main() -> None:
    mark = house()
    out = ROOT / "public/icons"
    out.mkdir(parents=True, exist_ok=True)
    # 0.62 keeps the whole house inside the maskable safe zone (80% circle).
    on_white(mark, 192, 0.62).save(out / "icon-192.png", optimize=True)
    on_white(mark, 512, 0.62).save(out / "icon-512.png", optimize=True)
    on_white(mark, 180, 0.72).save(ROOT / "public/apple-touch-icon.png", optimize=True)
    # .ico entries must be RGBA PNGs for Next.js to read them.
    fav = on_white(mark, 256, 0.9).convert("RGBA")
    fav.save(ROOT / "app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


if __name__ == "__main__":
    main()
