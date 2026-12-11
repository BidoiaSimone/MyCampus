"""Genera le piantine dei piani in supabase/storage/floor-plans/<edificio>/ (PNG chiaro + scuro).

Uso, dalla cartella del progetto:
    python3 scripts/floor-plans/build.py
Serve rsvg-convert per passare da SVG a PNG (macOS: `brew install librsvg`).

Ogni piano è descritto in alfa.py / zeta.py con le coordinate prese dalla foto del cartello;
lo stile (colori, spessori, icone) sta in plans.py ed è quello della piantina di Alfa 2.
Se cambiano larghezza o altezza di un'immagine, vanno aggiornate plan_width / plan_height
nella migrazione (lo script le stampa).
"""
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from alfa import alfa_0, alfa_m1  # noqa: E402
from plans import rotated_cw  # noqa: E402
from zeta import zeta_a, zeta_a1, zeta_b, zeta_c  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "supabase", "storage", "floor-plans")

FLOORS = {
    "alfa/alfa-m1": alfa_m1,   # Alfa -1 e BAS -1
    "alfa/alfa-0": alfa_0,
    # sul cartello Zeta A è verticale: la giriamo, così sta nel riquadro orizzontale dell'app
    "zeta/zeta-a": lambda: rotated_cw(zeta_a(horizontal=True), "Zeta — Zeta A (piano terra)"),
    "zeta/zeta-a-1": zeta_a1,
    "zeta/zeta-b": zeta_b,
    "zeta/zeta-c": zeta_c,
}

for name, make in FLOORS.items():
    plan = make()
    for theme in ("light", "dark"):
        svg, w, h = plan.svg(theme)
        png = os.path.join(OUT, f"{name}-{theme}.png")
        os.makedirs(os.path.dirname(png), exist_ok=True)
        with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False) as tmp:
            tmp.write(svg)
        subprocess.run(["rsvg-convert", "-w", str(w), tmp.name, "-o", png], check=True)
        os.unlink(tmp.name)
    print(f"{name}: {w}x{h}")
