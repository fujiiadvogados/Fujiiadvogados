"""Gera as versões WebP (vários tamanhos) e as imagens de compartilhamento do site.

Rode depois de trocar uma foto em src/assets (requer Python 3 e Pillow):
    python3 scripts/gen-images.py

Entrada: src/assets/{area-*,hero-*}.jpg e brand-logo*.png (originais, não vão para o site).
Saída:   src/assets/webp/<nome>-<largura>.webp e public/og/<nome>.jpg (1200x630).
"""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "src/assets"
WEBP = ASSETS / "webp"
OG = ROOT / "public/og"
OG_SIZE = (1200, 630)

# Só as fotos em uso (ver src/lib/areas.ts e src/components/hero-carousel.tsx).
PHOTOS = [
    "area-tributario",
    "area-execucoes",
    "area-credito-rural",
    "area-agronegocio",
    "area-bancario",
    "area-previdenciario",
    "area-aereo",
    "area-medico",
    "area-consumidor",
    "hero-institucional",
]
LOGOS = ["brand-logo", "brand-logo-reverse"]


def save_widths(image: Image.Image, name: str, widths: list[int], quality: int) -> None:
    for width in widths:
        target = min(width, image.width)
        height = round(image.height * target / image.width)
        resized = image.resize((target, height), Image.Resampling.LANCZOS)
        resized.save(WEBP / f"{name}-{target}.webp", quality=quality, alpha_quality=70, method=6)


def main() -> None:
    WEBP.mkdir(parents=True, exist_ok=True)
    OG.mkdir(parents=True, exist_ok=True)

    for name in PHOTOS:
        photo = ImageOps.exif_transpose(Image.open(ASSETS / f"{name}.jpg")).convert("RGB")
        save_widths(photo, name, [480, 800, 1200, 1920], quality=80)
        if name.startswith("area-"):
            og = ImageOps.fit(photo, OG_SIZE, Image.Resampling.LANCZOS)
            og.save(OG / f"{name}.jpg", quality=80, progressive=True)

    for name in LOGOS:
        save_widths(Image.open(ASSETS / f"{name}.png").convert("RGBA"), name, [320, 640, 1335], 80)

    # Imagem padrão de compartilhamento: a marca sobre o azul-marinho do site.
    base = Image.new("RGB", OG_SIZE, (10, 33, 66))
    logo = Image.open(ASSETS / "brand-logo-reverse.png").convert("RGBA")
    logo = logo.resize((900, round(logo.height * 900 / logo.width)), Image.Resampling.LANCZOS)
    base.paste(logo, ((1200 - 900) // 2, (630 - logo.height) // 2), logo)
    base.save(OG / "padrao.jpg", quality=85, progressive=True)


if __name__ == "__main__":
    main()
