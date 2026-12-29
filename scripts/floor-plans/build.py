"""Genera le piantine dei piani in supabase/storage/floor-plans/<edificio>/ (PNG chiaro + scuro).

Uso, dalla cartella del progetto:
    python3 scripts/floor-plans/build.py
Serve rsvg-convert per passare da SVG a PNG (macOS: `brew install librsvg`).

Ogni piano è descritto in alfa.py, beta.py, gamma.py, delta.py, epsilon.py, zeta.py, eta.py con le coordinate prese dalla foto del cartello;
lo stile (colori, spessori, icone) sta in plans.py.
Se cambiano larghezza o altezza di un'immagine, vanno aggiornate plan_width / plan_height
nella migrazione (lo script le stampa).
"""
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from alfa import alfa_0, alfa_1, alfa_2, alfa_7, alfa_8, alfa_9, alfa_m1, alfa_office  # noqa: E402
from beta import beta_0, beta_1, beta_2, beta_3, beta_m1  # noqa: E402
from epsilon import epsilon_0, epsilon_1, epsilon_2, epsilon_3, epsilon_m1  # noqa: E402
from eta import eta_0, eta_1  # noqa: E402
from gamma import gamma_lab, gamma_off  # noqa: E402
from delta import (delta_aule_0, delta_aule_1, delta_aule_2, delta_aule_3,  # noqa: E402
                   delta_lab_0, delta_lab_1, delta_lab_2, delta_lab_3, delta_m1)
from plans import rotated_cw  # noqa: E402
from zeta import zeta_a, zeta_a1, zeta_b, zeta_c  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "supabase", "storage", "floor-plans")

FLOORS = {
    "alfa/alfa-m1": alfa_m1,   # Alfa -1 e BAS -1
    "alfa/alfa-0": alfa_0,     # Alfa 0 e BAS 0 (già nel verso dei piani -1 e 1)
    "alfa/alfa-1": alfa_1,     # Alfa 1 e BAS 1
    "alfa/alfa-2": alfa_2,     # Alfa 2 e BAS 2
    "alfa/alfa-3": lambda: alfa_office(3),
    "alfa/alfa-4": lambda: alfa_office(4),
    "alfa/alfa-5": lambda: alfa_office(5),
    "alfa/alfa-6": lambda: alfa_office(6),
    "alfa/alfa-7": alfa_7,
    "alfa/alfa-8": alfa_8,
    "alfa/alfa-9": alfa_9,
    # sul cartello Zeta A è verticale: la giriamo, così sta nel riquadro orizzontale dell'app
    "zeta/zeta-a": lambda: rotated_cw(zeta_a(horizontal=True), "Zeta — Zeta A (piano terra)"),
    "zeta/zeta-a-1": zeta_a1,
    "zeta/zeta-b": zeta_b,
    "zeta/zeta-c": zeta_c,
    # Delta: ogni livello ha due piani (AULE: parte tonda con le scale centrali; LAB: parte a punta)
    "delta/delta-m1": delta_m1,
    "delta/delta-aule-0": delta_aule_0,
    "delta/delta-aule-1": delta_aule_1,
    "delta/delta-aule-2": delta_aule_2,
    "delta/delta-aule-3": delta_aule_3,
    "delta/delta-lab-0": delta_lab_0,
    "delta/delta-lab-1": delta_lab_1,
    "delta/delta-lab-2": delta_lab_2,
    "delta/delta-lab-3": delta_lab_3,
    # Beta: piani 1–3 sul PDF ruotati di 180°, interrato in verticale: le funzioni li girano già
    "beta/beta-m1": beta_m1,
    "beta/beta-0": beta_0,
    "beta/beta-1": beta_1,
    "beta/beta-2": beta_2,
    "beta/beta-3": beta_3,
    # Gamma: due stecche al piano terra (OFF = officine, pag. 2; LAB = laboratori, pag. 1 girata di 90° antiorario)
    "gamma/gamma-off": gamma_off,
    "gamma/gamma-lab": gamma_lab,
    # Epsilon: sul PDF la stecca è verticale; ogni piano è girato di 90° (nord in alto)
    "epsilon/epsilon-m1": epsilon_m1,
    "epsilon/epsilon-0": epsilon_0,
    "epsilon/epsilon-1": epsilon_1,
    "epsilon/epsilon-2": epsilon_2,
    "epsilon/epsilon-3": epsilon_3,
    # Eta: sul PDF la pianta è ruotata di 90°; la giriamo nel verso dei cartelli (ingresso in alto)
    "eta/eta-0": eta_0,
    "eta/eta-1": eta_1,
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
