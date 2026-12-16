#!/usr/bin/env python3
"""Genera og-image.png (1200x630): la imagen que aparece al compartir el enlace."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

F = "/usr/share/fonts/truetype/noto/NotoSans-{}.ttf"
font = lambda w, s: ImageFont.truetype(F.format(w), s)
W, H = 1200, 630
img = Image.new("RGB", (W, H), "#0b2545")
d = ImageDraw.Draw(img)

# Header
d.ellipse((72, 86, 100, 114), fill="#e5372d")
d.text((120, 66), "Ranking Sudamericano", font=font("Black", 64), fill="white")
d.text((120, 150), "Carrera al Mundial de Clubes 2029 · en vivo", font=font("SemiBold", 34), fill="#a9bbd3")

# Mock ranking table (generic, no club names or crests)
rows = [("1", "Campeón Libertadores", "#d4a017", "Clasificado"),
        ("2", "Campeón Libertadores", "#d4a017", "Clasificado"),
        ("3", "Cupo por ranking", "#2ea44f", "Cupo 1"),
        ("4", "Cupo por ranking", "#2ea44f", "Cupo 2"),
        ("5", "¿Quién alcanza?", "#5ba4d9", "En carrera")]
y = 236
for i, (n, label, color, tag) in enumerate(rows):
    d.rounded_rectangle((72, y, W - 72, y + 58), 12, fill="#12345e" if i % 2 == 0 else "#0f2c50")
    d.rectangle((72, y, 80, y + 58), fill=color)
    d.text((104, y + 9), n, font=font("Bold", 30), fill="white")
    d.text((160, y + 9), label, font=font("SemiBold", 30), fill="white")
    bar = 260 - i * 34
    d.rounded_rectangle((600, y + 20, 600 + bar, y + 38), 9, fill=color)
    tw = d.textlength(tag, font=font("Bold", 24))
    d.text((W - 96 - tw, y + 14), tag, font=font("Bold", 24), fill=color)
    if i == 3:
        d.line((72, y + 66, W - 72, y + 66), fill="#2ea44f", width=3)
    y += 70 + (6 if i == 3 else 0)

d.text((72, 590), "Sitio no oficial · No afiliado a la CONMEBOL ni a la FIFA", font=font("Regular", 20), fill="#7f93ad")
out = Path(__file__).resolve().parent.parent / "og-image.png"
img.save(out, optimize=True)
print("guardado", out, out.stat().st_size // 1024, "KB")
