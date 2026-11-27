"""Write lighter WebP copies of the site's own photos and logos.

The originals stay in public/images (used by the lightbox and Open Graph);
these copies are what the page shows by default, so the first load stays
small. Same images, only resized and re-encoded. Run from kitchens-site:

    python3 scripts/make-web-images.py
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "images/web"

# original (relative to public) -> max width, WebP quality
JOBS = {
    "images/logo.png": (400, 90),
    "images/logo-light.png": (440, 90),
    "images/gallery/kitchen-white-marble.jpg": (1100, 72),
    "images/gallery/kitchen-olive-oak.jpg": (900, 72),
    "images/gallery/kitchen-sage-shaker.jpg": (900, 72),
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for rel, (max_w, quality) in JOBS.items():
        im = Image.open(PUBLIC / rel)
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGBA")
        name = Path(rel).stem + ".webp"
        im.save(OUT / name, "WEBP", quality=quality, method=6)
        manifest["/" + rel] = {"src": f"/images/web/{name}", "width": im.width, "height": im.height}
    (ROOT / "lib/web-images.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
