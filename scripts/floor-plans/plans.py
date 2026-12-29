"""Generatore di piantine nello stile di 'Alfa — piano 2' (chiaro + scuro).

Ogni piano è una lista di elementi in coordinate libere (es. pixel della foto del cartello):
il generatore normalizza tutto a ~600 unità di larghezza, come la reference, così spessori
e testi restano identici fra un piano e l'altro.
"""
from __future__ import annotations

import math

FONT = "SF Pro Display, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Inter, Arial, sans-serif"
TARGET = 600.0     # dimensione massima del contenuto, in unità
PAD = 16.0         # margine attorno, in unità (come la reference)
WIDTH_PX = 2120.0  # larghezza dell'immagine (come la reference)

# Palette: stessi valori della reference, più le categorie che lì non c'erano.
THEMES = {
    "light": {
        "bg": "#e3e3e8",
        "under": ("#efeff2", "#c7c7cc"),
        "building": "#faf9f6",
        "service": ("#d8d8de", "#c7c7cc"),
        "lift": ("#c7c7cc", "#aeaeb2"),
        "light": ("#ececf0", "#d1d1d6"),
        "hatch": "#c7c7cc",
        "lines": "#b5b5bb",
        "study": ("#d6f4de", "#67d582", "#008932"),
        "relax": ("#ffe8d4", "#ffaa5e", "#c55300"),
        "wc": ("#cce7ff", "#3c9dff", "#0a6fd6"),
        "room": ("#efe4fc", "#b98af0", "#8a3ccf"),
        "food": ("#fff1c4", "#f0c419", "#8f6a00"),
        "help": ("#d4f1f6", "#45c2d4", "#007c8c"),
        "office": ("#ececf0", "#d1d1d6", "#6e6e73"),
        "garden": ("#dfedd8", "#b9d6ab", "#4f7a3a"),
        "plaza": ("#efeff2", "#c7c7cc", "#6e6e73"),
        "shelf": "#b9e8c6",
        "table": ("#ffffff", "#67d582"),
        "seat": "#cdb3f2",
        "badge": ("#0088ff", "#ffffff", "#ffffff"),
        "icon": ("#1c1c1e", "#ffffff", "#ffffff"),
        "neutral_text": ("#6e6e73", "#e3e3e8"),
    },
    "dark": {
        "bg": "#1e1e21",
        "under": ("#262628", "#414145"),
        "building": "#2c2c2e",
        "service": ("#3c3c40", "#4a4a4e"),
        "lift": ("#4a4a4e", "#5a5a5e"),
        "light": ("#333336", "#48484a"),
        "hatch": "#4a4a4e",
        "lines": "#5a5a5e",
        "study": ("#2e6b3e", "#30d158", "#4ad968"),
        "relax": ("#7c532f", "#ff9230", "#ffa056"),
        "wc": ("#1b527d", "#0a84ff", "#64b5ff"),
        "room": ("#4a2f66", "#bf5af2", "#da8fff"),
        "food": ("#6b5814", "#ffd60a", "#ffd60a"),
        "help": ("#1d5961", "#40c8e0", "#64d8ea"),
        "office": ("#333336", "#48484a", "#aeaeb2"),
        "garden": ("#25322a", "#3b5240", "#8fc27a"),
        "plaza": ("#262628", "#414145", "#aeaeb2"),
        "shelf": "#3d8a50",
        "table": ("#24502f", "#30d158"),
        "seat": "#6c4590",
        "badge": ("#0091ff", "#2c2c2e", "#ffffff"),
        "icon": ("#f2f2f7", "#2c2c2e", "#1c1c1e"),
        "neutral_text": ("#aeaeb2", "#1e1e21"),
    },
}

# Colore dell'edificio (contorno), chiaro / scuro.
BUILDING_COLORS = {
    "alfa": ("#ff6280", "#ff375f"),
    "zeta": ("#7a78f0", "#5e5ce6"),
    "delta": ("#4f86f7", "#3a7bf2"),
    "beta": ("#3fbf6a", "#30d158"),
    "gamma": ("#ff9f43", "#ff9f0a"),
    "epsilon": ("#2fbfb0", "#40c8b8"),
    "eta": ("#d9a514", "#ffcc00"),
}

TEXT_STYLES = {"study", "relax", "wc", "room", "food", "help", "office", "garden", "plaza"}


def f(v: float) -> str:
    s = f"{v:.1f}"
    return "0.0" if s == "-0.0" else s


def arc(cx, cy, r, a0, a1, n=24):
    """Punti di un arco (gradi, y verso il basso: 270 = in alto)."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


class Plan:
    def __init__(self, title: str, building: str):
        self.title = title
        self.building = building
        self.items: list[tuple] = []   # (kind, data)
        self.outline_pts: list[tuple] | None = None

    # --- elementi -----------------------------------------------------------------
    def outline(self, pts):
        self.outline_pts = pts
        self.items.append(("outline", pts))

    def under(self, pts):
        self.items.append(("under", pts))

    def room(self, pts, style, label=None, at=None, size=5.2, hatch=False, vertical=False):
        if len(pts) == 4 and not isinstance(pts[0], tuple):
            pts = rect(*pts)
        self.items.append(("room", dict(pts=pts, style=style, label=label, at=at, size=size,
                                        hatch=hatch, vertical=vertical)))

    def ellipse(self, cx, cy, rx, ry, style="building"):
        self.items.append(("ellipse", dict(cx=cx, cy=cy, rx=rx, ry=ry, style=style)))

    def stairs(self, box, n=8, direction="v"):
        """Rampa di scale: un riquadro grigio con n linee (v = linee verticali)."""
        self.items.append(("stairs", dict(box=box, n=n, direction=direction)))

    def seats(self, box, n=10, direction="v"):
        """File di posti (aule grandi): linee sottili nel colore delle aule."""
        self.items.append(("seats", dict(box=box, n=n, direction=direction)))

    def seat_arcs(self, cx, cy, radii, a0, a1):
        """File di posti curve (aule a ventaglio): archi concentrici nel colore delle aule."""
        self.items.append(("arcs", dict(cx=cx, cy=cy, radii=list(radii), a0=a0, a1=a1)))

    def shelves(self, box, n=4, direction="v"):
        self.items.append(("shelves", dict(box=box, n=n, direction=direction)))

    def tables(self, boxes):
        self.items.append(("tables", boxes))

    def lines(self, segs, style="lines"):
        self.items.append(("lines", dict(segs=segs, style=style)))

    def icon(self, kind, x, y, r=6.0):
        self.items.append(("icon", dict(kind=kind, x=x, y=y, r=r)))

    def text(self, x, y, label, style="neutral", size=5.2, vertical=False):
        self.items.append(("text", dict(x=x, y=y, label=label, style=style, size=size,
                                        vertical=vertical)))

    # --- normalizzazione ------------------------------------------------------------
    def _all_points(self):
        for kind, d in self.items:
            if kind in ("outline", "under"):
                yield from d
            elif kind == "room":
                yield from d["pts"]
            elif kind == "ellipse":
                yield (d["cx"] - d["rx"], d["cy"] - d["ry"])
                yield (d["cx"] + d["rx"], d["cy"] + d["ry"])
            elif kind in ("stairs", "seats", "shelves"):
                x0, y0, x1, y1 = d["box"]
                yield (x0, y0); yield (x1, y1)
            elif kind in ("icon", "text"):
                yield (d["x"], d["y"])

    # --- uscita ---------------------------------------------------------------------
    def svg(self, theme: str) -> tuple[str, int, int]:
        T = THEMES[theme]
        bcol = BUILDING_COLORS[self.building][0 if theme == "light" else 1]
        pts = list(self._all_points())
        minx = min(p[0] for p in pts); maxx = max(p[0] for p in pts)
        miny = min(p[1] for p in pts); maxy = max(p[1] for p in pts)
        k = TARGET / max(maxx - minx, maxy - miny)

        def P(x, y):
            return ((x - minx) * k + PAD, (y - miny) * k + PAD)

        def poly(points):
            return " ".join(f"{f(a)},{f(b)}" for a, b in (P(*p) for p in points))

        cw = (maxx - minx) * k + 2 * PAD
        ch = (maxy - miny) * k + 2 * PAD
        S = WIDTH_PX / cw
        H = ch * S
        out = []
        clip_n = [0]

        def polygon(points, fill, stroke, sw=1.1):
            return (f'<polygon points="{poly(points)}" fill="{fill}" stroke="{stroke}" '
                    f'stroke-width="{sw}" stroke-linejoin="round"/>')

        def label_svg(x, y, lines, fill, halo, size, vertical=False):
            lh = size * 1.15
            n = len(lines)
            ls = f"{size * 0.08:.2f}"
            hw = f"{size * 0.33:.1f}"
            parts = []
            tr = f' transform="rotate(-90 {f(x)} {f(y)})"' if vertical else ""
            parts.append(f"<g{tr}>")
            for i, line in enumerate(lines):
                yy = y + (i - (n - 1) / 2) * lh
                parts.append(
                    f'<text x="{f(x)}" y="{f(yy)}" dy="0.35em" text-anchor="middle" '
                    f'font-family="{FONT}" font-size="{size}" font-weight="600" letter-spacing="{ls}" '
                    f'fill="{fill}" stroke="{halo}" stroke-width="{hw}" stroke-linejoin="round" '
                    f'paint-order="stroke">{line}</text>')
            parts.append("</g>")
            return "".join(parts)

        def centroid(points):
            xs = [p[0] for p in points]; ys = [p[1] for p in points]
            return ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)

        def style_colors(style):
            if style in TEXT_STYLES:
                return T[style]
            if style in ("service", "lift", "light"):
                return (*T[style], T["neutral_text"][0])
            raise KeyError(style)

        deferred_labels = []
        for kind, d in self.items:
            if kind == "under":
                out.append(polygon(d, *T["under"], 1.2))
            elif kind == "outline":
                out.append(polygon(d, T["building"], bcol, 2.2))
            elif kind == "ellipse":
                cx, cy = P(d["cx"], d["cy"])
                if d["style"] == "building":
                    fill, stroke, sw = T["building"], bcol, 2.2
                elif d["style"] == "hall":
                    fill, stroke, sw = T["building"], T["light"][1], 1.0
                else:
                    fill, stroke, sw = style_colors(d["style"])[0], style_colors(d["style"])[1], 1.1
                out.append(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(d["rx"] * k)}" ry="{f(d["ry"] * k)}" '
                           f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
            elif kind == "room":
                fill, stroke, tcol = style_colors(d["style"])
                out.append(polygon(d["pts"], fill, stroke, 1.1))
                if d["hatch"]:
                    clip_n[0] += 1
                    cid = f"clip{clip_n[0]}_{self.building}_{theme}"
                    pp = [P(*p) for p in d["pts"]]
                    x0 = min(p[0] for p in pp); x1 = max(p[0] for p in pp)
                    y0 = min(p[1] for p in pp); y1 = max(p[1] for p in pp)
                    h = y1 - y0
                    segs = []
                    x = x0 - h
                    while x < x1:
                        segs.append(f'<line x1="{f(x)}" y1="{f(y1)}" x2="{f(x + h)}" y2="{f(y0)}"/>')
                        x += 7.0
                    out.append(f'<clipPath id="{cid}"><polygon points="{poly(d["pts"])}"/></clipPath>'
                               f'<g clip-path="url(#{cid})" stroke="{T["hatch"]}" stroke-width="0.9">'
                               + "".join(segs) + "</g>")
                if d["label"]:
                    lines = d["label"].split("\n")
                    cx, cy = d["at"] if d["at"] else centroid(d["pts"])
                    x, y = P(cx, cy)
                    deferred_labels.append(label_svg(x, y, lines, tcol, fill, d["size"], d["vertical"]))
            elif kind in ("stairs", "seats", "shelves"):
                x0, y0, x1, y1 = d["box"]
                (X0, Y0), (X1, Y1) = P(x0, y0), P(x1, y1)
                n = d["n"]
                if kind == "stairs":
                    out.append(f'<polygon points="{poly(rect(x0, y0, x1, y1))}" fill="{T["service"][0]}" '
                               f'stroke="{T["service"][1]}" stroke-width="1.1" stroke-linejoin="round"/>')
                    col, sw = T["lines"], 0.7
                elif kind == "seats":
                    col, sw = T["seat"], 1.6
                else:
                    col, sw = None, None
                for i in range(n):
                    t = (i + 0.5) / n
                    if kind == "shelves":
                        if d["direction"] == "v":
                            x = X0 + t * (X1 - X0)
                            out.append(f'<rect x="{f(x - 2.6)}" y="{f(Y0)}" width="5.2" height="{f(Y1 - Y0)}" rx="2.5" fill="{T["shelf"]}"/>')
                        else:
                            y = Y0 + t * (Y1 - Y0)
                            out.append(f'<rect x="{f(X0)}" y="{f(y - 2.6)}" width="{f(X1 - X0)}" height="5.2" rx="2.5" fill="{T["shelf"]}"/>')
                        continue
                    if d["direction"] == "v":
                        x = X0 + t * (X1 - X0)
                        out.append(f'<line x1="{f(x)}" y1="{f(Y0 + 1)}" x2="{f(x)}" y2="{f(Y1 - 1)}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>')
                    else:
                        y = Y0 + t * (Y1 - Y0)
                        out.append(f'<line x1="{f(X0 + 1)}" y1="{f(y)}" x2="{f(X1 - 1)}" y2="{f(y)}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>')
            elif kind == "arcs":
                for r in d["radii"]:
                    pts = arc(d["cx"], d["cy"], r, d["a0"], d["a1"], 32)
                    out.append(f'<polyline points="{poly(pts)}" fill="none" stroke="{T["seat"]}" '
                               f'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>')
            elif kind == "tables":
                for b in d:
                    (X0, Y0), (X1, Y1) = P(b[0], b[1]), P(b[2], b[3])
                    out.append(f'<rect x="{f(X0)}" y="{f(Y0)}" width="{f(X1 - X0)}" height="{f(Y1 - Y0)}" rx="2" '
                               f'fill="{T["table"][0]}" stroke="{T["table"][1]}" stroke-width="0.8"/>')
            elif kind == "lines":
                col = T["lines"] if d["style"] == "lines" else style_colors(d["style"])[1]
                for (a, b, c, e) in d["segs"]:
                    (X0, Y0), (X1, Y1) = P(a, b), P(c, e)
                    out.append(f'<line x1="{f(X0)}" y1="{f(Y0)}" x2="{f(X1)}" y2="{f(Y1)}" stroke="{col}" stroke-width="0.7" stroke-linecap="round"/>')
            elif kind == "icon":
                x, y = P(d["x"], d["y"])
                deferred_labels.append(icon_svg(d["kind"], x, y, d["r"], T))
            elif kind == "text":
                x, y = P(d["x"], d["y"])
                if d["style"] == "neutral":
                    fill, halo = T["neutral_text"][0], T["building"]
                elif d["style"] == "outside":
                    fill, halo = T["neutral_text"]
                else:
                    c = style_colors(d["style"])
                    fill, halo = c[2], T["bg"] if d["style"] in ("garden",) else c[0]
                deferred_labels.append(label_svg(x, y, d["label"].split("\n"), fill, halo, d["size"], d["vertical"]))

        # Contorno ridisegnato sopra le stanze, come nella reference.
        if self.outline_pts:
            out.append(f'<polygon points="{poly(self.outline_pts)}" fill="none" stroke="{bcol}" '
                       f'stroke-width="2.2" stroke-linejoin="round"/>')
        out.extend(deferred_labels)

        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH_PX}" height="{H:.4f}" '
               f'viewBox="0 0 {WIDTH_PX} {H:.4f}"><title>{self.title}</title>'
               f'<rect width="100%" height="100%" fill="{T["bg"]}"/>'
               f'<g transform="scale({S:.6f})">' + "".join(out) + "</g></svg>\n")
        return svg, int(round(WIDTH_PX)), int(round(H))

    def to_plan_xy(self, x, y):
        """Posizione (0–1) di un punto sull'immagine finale: per plan_x / plan_y dei luoghi."""
        pts = list(self._all_points())
        minx = min(p[0] for p in pts); maxx = max(p[0] for p in pts)
        miny = min(p[1] for p in pts); maxy = max(p[1] for p in pts)
        k = TARGET / max(maxx - minx, maxy - miny)
        cw = (maxx - minx) * k + 2 * PAD
        ch = (maxy - miny) * k + 2 * PAD
        return (((x - minx) * k + PAD) / cw, ((y - miny) * k + PAD) / ch)


def icon_svg(kind, x, y, r, T):
    bg, ring, glyph = T["icon"]
    if kind == "wc":
        b, bs, bt = T["badge"]
        s = 12.0
        return (f'<g><rect x="{f(x - s / 2)}" y="{f(y - s / 2)}" width="{s:.0f}" height="{s:.0f}" rx="2.5" fill="{b}" '
                f'stroke="{bs}" stroke-width="1.2"/><text x="{f(x)}" y="{f(y)}" dy="0.36em" text-anchor="middle" '
                f'font-family="{FONT}" font-size="5.7" font-weight="800" fill="{bt}">WC</text></g>')
    head = f'<g><circle cx="{f(x)}" cy="{f(y)}" r="{r:g}" fill="{bg}" stroke="{ring}" stroke-width="1.2"/>'
    q = r / 6.0
    if kind == "lift":
        w, h = 6.2 * q, 7.0 * q
        return (head + f'<rect x="{f(x - w / 2)}" y="{f(y - h / 2)}" width="{f(w)}" height="{f(h)}" rx="{1.1 * q:.1f}" '
                f'fill="none" stroke="{glyph}" stroke-width="{0.72 * q:.2f}"/>'
                f'<polygon points="{f(x)},{f(y - 2.7 * q)} {f(x - 2.1 * q)},{f(y - 0.5 * q)} {f(x + 2.2 * q)},{f(y - 0.5 * q)}" fill="{glyph}"/>'
                f'<polygon points="{f(x)},{f(y + 2.6 * q)} {f(x - 2.1 * q)},{f(y + 0.4 * q)} {f(x + 2.2 * q)},{f(y + 0.4 * q)}" fill="{glyph}"/></g>')
    if kind == "stairs":
        pts = [(-3.6, 2.9), (-3.6, 1.1), (-1.8, 1.1), (-1.8, -0.7), (0, -0.7), (0, -2.5),
               (1.8, -2.5), (1.8, -3.9), (3.6, -3.9), (3.6, 2.9)]
        return head + '<polygon points="' + " ".join(f"{f(x + a * q)},{f(y + b * q)}" for a, b in pts) + f'" fill="{glyph}"/></g>'
    if kind == "entrance":
        # freccia verso l'alto: chi la usa la ruota con un altro tipo
        pts = [(0, -3.4), (3.0, -0.2), (1.1, -0.2), (1.1, 3.2), (-1.1, 3.2), (-1.1, -0.2), (-3.0, -0.2)]
        return head + '<polygon points="' + " ".join(f"{f(x + a * q)},{f(y + b * q)}" for a, b in pts) + f'" fill="{glyph}"/></g>'
    if kind in ("entrance-left", "entrance-right", "entrance-down"):
        ang = {"entrance-left": -90, "entrance-right": 90, "entrance-down": 180}[kind]
        pts = [(0, -3.4), (3.0, -0.2), (1.1, -0.2), (1.1, 3.2), (-1.1, 3.2), (-1.1, -0.2), (-3.0, -0.2)]
        c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        rp = [(a * c - b * s, a * s + b * c) for a, b in pts]
        return head + '<polygon points="' + " ".join(f"{f(x + a * q)},{f(y + b * q)}" for a, b in rp) + f'" fill="{glyph}"/></g>'
    if kind == "cup":
        return (head + f'<path d="M{f(x - 2.8 * q)},{f(y - 1.8 * q)} h{f(4.6 * q)} v{f(2.4 * q)} a{f(2.3 * q)},{f(2.3 * q)} 0 0 1 {f(-4.6 * q)},0 Z" fill="{glyph}"/>'
                f'<path d="M{f(x + 1.8 * q)},{f(y - 1.0 * q)} a{f(1.3 * q)},{f(1.3 * q)} 0 0 1 0,{f(2.4 * q)}" fill="none" stroke="{glyph}" stroke-width="{0.8 * q:.2f}"/>'
                f'<rect x="{f(x - 3.2 * q)}" y="{f(y + 2.6 * q)}" width="{f(5.4 * q)}" height="{f(0.8 * q)}" rx="{0.4 * q:.2f}" fill="{glyph}"/></g>')
    if kind == "smoking":
        return (head + f'<rect x="{f(x - 3.6 * q)}" y="{f(y + 0.2 * q)}" width="{f(5.4 * q)}" height="{f(1.6 * q)}" fill="{glyph}"/>'
                f'<rect x="{f(x + 2.2 * q)}" y="{f(y + 0.2 * q)}" width="{f(1.2 * q)}" height="{f(1.6 * q)}" fill="{glyph}"/>'
                f'<path d="M{f(x + 2.6 * q)},{f(y - 0.6 * q)} q{f(0)},{f(-1.4 * q)} {f(-1.2 * q)},{f(-1.8 * q)}" fill="none" stroke="{glyph}" stroke-width="{0.7 * q:.2f}" stroke-linecap="round"/></g>')
    raise KeyError(kind)


ROT_ICON = {"entrance": "entrance-right", "entrance-right": "entrance-down",
            "entrance-down": "entrance-left", "entrance-left": "entrance"}


def rotated_cw(src: "Plan", title: str) -> "Plan":
    """Lo stesso piano ruotato di 90° in senso orario; i testi restano dritti."""
    pts = list(src._all_points())
    H = max(p[1] for p in pts)

    def R(x, y):
        return (H - y, x)

    def box(b):
        x0, y0, x1, y1 = b
        return (H - y1, x0, H - y0, x1)

    flip = {"v": "h", "h": "v"}
    p = Plan(title, src.building)
    for kind, d in src.items:
        if kind in ("outline", "under"):
            new = [R(*q) for q in d]
            if kind == "outline":
                p.outline_pts = new
            p.items.append((kind, new))
        elif kind == "room":
            e = dict(d)
            e["pts"] = [R(*q) for q in d["pts"]]
            e["at"] = R(*d["at"]) if d["at"] else None
            e["vertical"] = False
            p.items.append(("room", e))
        elif kind == "ellipse":
            cx, cy = R(d["cx"], d["cy"])
            p.items.append(("ellipse", dict(d, cx=cx, cy=cy, rx=d["ry"], ry=d["rx"])))
        elif kind in ("stairs", "seats", "shelves"):
            p.items.append((kind, dict(d, box=box(d["box"]), direction=flip[d["direction"]])))
        elif kind == "tables":
            p.items.append((kind, [box(b) for b in d]))
        elif kind == "arcs":
            cx, cy = R(d["cx"], d["cy"])
            p.items.append((kind, dict(d, cx=cx, cy=cy, a0=d["a0"] + 90, a1=d["a1"] + 90)))
        elif kind == "lines":
            segs = [(*R(a, b), *R(c, e)) for a, b, c, e in d["segs"]]
            p.items.append((kind, dict(d, segs=segs)))
        elif kind == "icon":
            x, y = R(d["x"], d["y"])
            p.items.append((kind, dict(d, x=x, y=y, kind=ROT_ICON.get(d["kind"], d["kind"]))))
        elif kind == "text":
            x, y = R(d["x"], d["y"])
            p.items.append((kind, dict(d, x=x, y=y, vertical=False)))
    return p


ROT180_ICON = {"entrance": "entrance-down", "entrance-down": "entrance",
               "entrance-left": "entrance-right", "entrance-right": "entrance-left"}


def transformed(src: "Plan", fn, title: str, turned: bool = False) -> "Plan":
    """Lo stesso piano con ogni punto passato per fn(x, y) -> (x, y); i testi restano dritti.

    fn deve conservare l'orientamento degli assi (niente rotazioni di 90°: per quelle c'è
    rotated_cw). turned=True se fn ruota di 180°: le frecce delle icone si girano.
    """
    def box(b):
        (a, c), (e, g) = fn(b[0], b[1]), fn(b[2], b[3])
        return (min(a, e), min(c, g), max(a, e), max(c, g))

    p = Plan(title, src.building)
    for kind, d in src.items:
        if kind in ("outline", "under"):
            new = [fn(*q) for q in d]
            if kind == "outline":
                p.outline_pts = new
            p.items.append((kind, new))
        elif kind == "room":
            p.items.append(("room", dict(d, pts=[fn(*q) for q in d["pts"]],
                                         at=fn(*d["at"]) if d["at"] else None)))
        elif kind == "ellipse":
            cx, cy = fn(d["cx"], d["cy"])
            p.items.append(("ellipse", dict(d, cx=cx, cy=cy)))
        elif kind in ("stairs", "seats", "shelves"):
            p.items.append((kind, dict(d, box=box(d["box"]))))
        elif kind == "tables":
            p.items.append((kind, [box(b) for b in d]))
        elif kind == "arcs":
            # fn è una traslazione o un giro di 180° (vedi sopra): con turned gli angoli fanno +180
            cx, cy = fn(d["cx"], d["cy"])
            da = 180 if turned else 0
            p.items.append((kind, dict(d, cx=cx, cy=cy, a0=d["a0"] + da, a1=d["a1"] + da)))
        elif kind == "lines":
            p.items.append((kind, dict(d, segs=[(*fn(a, b), *fn(c, e)) for a, b, c, e in d["segs"]])))
        elif kind == "icon":
            x, y = fn(d["x"], d["y"])
            k = ROT180_ICON.get(d["kind"], d["kind"]) if turned else d["kind"]
            p.items.append((kind, dict(d, x=x, y=y, kind=k)))
        elif kind == "text":
            x, y = fn(d["x"], d["y"])
            p.items.append((kind, dict(d, x=x, y=y)))
    return p


def rotated_180(src: "Plan", title: str) -> "Plan":
    """Lo stesso piano girato di 180°: per avere tutti i piani di un edificio nello stesso verso."""
    pts = list(src._all_points())
    W = max(q[0] for q in pts) + min(q[0] for q in pts)
    H = max(q[1] for q in pts) + min(q[1] for q in pts)
    return transformed(src, lambda x, y: (W - x, H - y), title, turned=True)
