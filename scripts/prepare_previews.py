"""Regenerate storefront previews after replacing the bundled product photography."""
import json
from pathlib import Path

from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
products = json.loads((root / "src/products.json").read_text(encoding="utf-8"))
sources = {view["src"] for product in products for view in product["views"] if view["src"].startswith("/")}
destination = root / "src/previews"
destination.mkdir(exist_ok=True)
for src in sorted(sources | {"/hero.jpg", "/logo.png"}):
    path = root / "public" / src.lstrip("/")
    with Image.open(path) as image:
        preview = ImageOps.exif_transpose(image)
        limit = 1200 if src == "/hero.jpg" else 540
        preview.thumbnail((limit, limit), Image.Resampling.LANCZOS)
        preview.save(destination / (path.stem + ".webp"), quality=84, method=5)
