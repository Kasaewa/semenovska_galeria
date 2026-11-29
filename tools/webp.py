# Uruchamiane automatycznie przez GitHub przy każdym pushu.
# Zamienia img/*.jpg|jpeg|png na .webp (max 1400 px), oryginały usuwa z wersji publikowanej.
import pathlib
from PIL import Image, ImageOps
for p in pathlib.Path("_site/img").iterdir():
    if p.suffix.lower() in (".jpg", ".jpeg", ".png"):
        im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        im.thumbnail((1400, 1400))
        im.save(p.with_suffix(".webp"), "WEBP", quality=80, method=6)
        p.unlink()
        print("webp:", p.name)
