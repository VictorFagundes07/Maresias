"""Generate the local production images from the supplied client photos."""

from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Documents" / "Visual"
OUTPUT = ROOT / "assets" / "images"

PHOTOS = {
    "logo": (SOURCE / "Loja" / "logo.jpeg", 360),
    "interior": (SOURCE / "Loja" / "interior.jpeg", 1440),
    "interior2": (SOURCE / "Loja" / "interior2.jpeg", 1200),
    "interior3": (SOURCE / "Loja" / "interior3.jpeg", 1000),
    "exterior": (SOURCE / "Loja" / "exterior.jpeg", 1000),
    "adryan": (SOURCE / "Profissionais" / "Adryan" / "Img.jpeg", 600),
    "joao": (SOURCE / "Profissionais" / "João" / "Img.jpeg", 600),
    "lennon": (SOURCE / "Profissionais" / "Lennon" / "Img.jpeg", 600),
    "lirio": (SOURCE / "Profissionais" / "Lirio" / "Img.jpeg", 600),
    "narita": (SOURCE / "Profissionais" / "Narita" / "Img.jpeg", 600),
}


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, (source, max_side) in PHOTOS.items():
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
            image.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
            destination = OUTPUT / f"{name}.webp"
            image.save(destination, "WEBP", quality=82, method=6)
            print(f"{destination.relative_to(ROOT)}: {image.width}x{image.height}, {destination.stat().st_size} bytes")

    for icon in (ROOT / "assets" / "icons").glob("*.png"):
        with Image.open(icon) as original:
            image = original.convert("RGBA")
            image.thumbnail((128, 128), Image.Resampling.LANCZOS)
            image.save(icon, "PNG", optimize=True)
            print(f"{icon.relative_to(ROOT)}: {image.width}x{image.height}, {icon.stat().st_size} bytes")


if __name__ == "__main__":
    main()
