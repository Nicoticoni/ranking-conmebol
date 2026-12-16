#!/usr/bin/env python3
"""Pone una versión nueva (?v=...) en los enlaces a CSS y JS de index.html.

GitHub Pages deja que los navegadores guarden cada archivo 10 minutos. Sin esto, un
navegador puede combinar el index.html nuevo con un app.js viejo y desalinear la tabla.
Ejecutalo antes de cada commit que cambie archivos de css/ o js/:

    python3 scripts/bump-version.py
"""
import re
import time
from pathlib import Path

index = Path(__file__).resolve().parent.parent / "index.html"
version = time.strftime("%Y%m%d%H%M%S")
html = index.read_text(encoding="utf-8")
new, n = re.subn(r'((?:src|href)="(?:css|js)/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"', rf'\1?v={version}"', html)
index.write_text(new, encoding="utf-8")
print(f"{n} enlaces actualizados a v={version}")
