from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = Path("/Users/abdoibrahim03/Downloads/masarat_mada_arabic_deck_html/assets/logos")
DEFAULT_OUTPUT = ROOT / "assets" / "partners"
MAX_EDGE = 800

LOGOS = (
    ("ALSAIF CPA.png", "01-alsaif-cpa.webp"),
    ("صندوق التنميه العقاريه.png", "02-real-estate-development-fund.webp"),
    ("Tower Square.png", "03-tower-square.webp"),
    ("Logo_Ministry_of_Commerce_svg.png", "04-ministry-of-commerce.webp"),
    ("المركز السعودي للاعمال.png", "05-saudi-business-center.webp"),
    ("TAV.png", "06-tav.webp"),
    ("Tajreed Hotel.png", "07-tajreed-hotel.webp"),
    ("فندق ايان.png", "08-ayan-hotel.webp"),
    ("Squadio.png", "09-squadio.webp"),
    ("اوقاف الضحيان.png", "10-aldahyan-endowments.webp"),
    ("Confident.png", "11-confident.webp"),
    ("Divina.png", "12-divina.webp"),
    ("Woods.png", "13-woods.webp"),
    ("sololas.png", "14-sololas.webp"),
    ("Refelct clinic.png", "15-reflect-clinic.webp"),
    ("سيفييا كافيه.png", "16-sefiya-cafe.webp"),
    ("لوسنت.png", "17-lucent.webp"),
    ("NASJ.png", "18-nasj.webp"),
    ("يا هلا.png", "19-ya-hala.webp"),
)


def convert(source_dir: Path, output_dir: Path) -> None:
    if not source_dir.is_dir():
        raise FileNotFoundError(f"Logo source directory not found: {source_dir}")

    output_dir.mkdir(parents=True, exist_ok=True)

    for source_name, output_name in LOGOS:
        source = source_dir / source_name
        if not source.is_file():
            raise FileNotFoundError(f"Logo source file not found: {source}")

        with Image.open(source) as opened:
            image = opened.convert("RGBA")

        alpha_bounds = image.getchannel("A").getbbox()
        if alpha_bounds is None:
            raise ValueError(f"Logo is fully transparent: {source}")

        image = image.crop(alpha_bounds)
        image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
        destination = output_dir / output_name
        image.save(destination, "WEBP", lossless=True, method=6, exact=True)

        with Image.open(destination) as verified:
            if verified.format != "WEBP" or verified.size != image.size:
                raise ValueError(f"WebP verification failed: {destination}")

        print(f"{output_name}\t{image.width}x{image.height}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert MSARAT MADA partner logos to lossless WebP")
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    convert(args.source, args.output)


if __name__ == "__main__":
    main()
