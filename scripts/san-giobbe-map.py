"""La mappa del campus San Giobbe, disegnata dai dati di OpenStreetMap.

Uso:
    pip install shapely
    python3 scripts/san-giobbe-map.py scripts/data/san-giobbe.osm /tmp/sg
    rsvg-convert -w 1440 -h 2560 /tmp/sg/light.svg -o supabase/storage/campus-maps/san-giobbe/light.png
    rsvg-convert -w 1440 -h 2560 /tmp/sg/dark.svg  -o supabase/storage/campus-maps/san-giobbe/dark.png
(rsvg-convert su Mac: `brew install librsvg`; serve il font Inter installato.)
Poi si ricaricano i file con `bunx supabase seed buckets --linked`. Lo script stampa anche la
posizione del pin della BEC (map_x, map_y) da mettere nella migrazione.

I dati: export di openstreetmap.org (pulsante Export) della zona del campus, licenza ODbL:
la mappa riporta "© OpenStreetMap contributors", come chiede la licenza.

Orientamento: il campus è una striscia lunga da sud-ovest a nord-est. La mappa la gira in verticale
con il nord-est in alto (il nord è quindi in alto a sinistra), così sta tutta in un telefono e
somiglia a quello che si vede su Google Maps. ROTATE_DEG cambia la rotazione.

Colori: provvisori finché non vediamo il cartello del campus. Si cambiano in GROUP_COLORS.
"""
import math
import os
import sys
import xml.etree.ElementTree as ET

from shapely.geometry import LineString, Point, Polygon, box
import warnings
from shapely.ops import polygonize, transform, unary_union
warnings.filterwarnings('ignore', category=DeprecationWarning)

W, H = 1440, 2560
ROTATE_DEG = 90 - 40.5   # l'asse del campus è a 40.5° (verso nord-est): lo si porta in verticale
LAT0, LON0 = 45.4452, 12.3190

CAMPUS_AREAS = ['241097126', '492743857']          # amenity=university, "San Giobbe Università Ca' Foscari - Economia"
BEC_BUILDING = '241097113'                         # building=university, name=Biblioteca di Economia
RESIDENCE = ['1022199766', '1022199767']           # Residenza Universitaria Ca' Foscari, Residenza Ca'Foscari

# Gruppi di edifici e colori (riempimento, contorno) per tema. Provvisori.
GROUP_COLORS = {
    'campus':    {'light': ('#CDE6FB', '#3FA0EE'), 'dark': ('#1D4F7D', '#1E8CF0')},
    'bec':       {'light': ('#FDD5DE', '#F2577A'), 'dark': ('#7E3343', '#F0365E')},
    'residence': {'light': ('#F4D3F6', '#D85FE3'), 'dark': ('#6E2E79', '#E063F0')},
}
THEMES = {
    'light': dict(water='#B3D6F2', land='#E9E9EE', city='#DADAE0', ground='#F9F8F5', grass='#DCEED6',
                  text='#8A8A90', water_text='#3C7FC0', credit='#A0A0A6', bridge='#FFFFFF', bridge_edge='#C9C9CF'),
    'dark':  dict(water='#132C4F', land='#232326', city='#2E2E32', ground='#2C2C2F', grass='#1F3324',
                  text='#9A9AA0', water_text='#5C9BE0', credit='#6E6E74', bridge='#48484C', bridge_edge='#58585C'),
}


def load(path):
    root = ET.parse(path).getroot()
    nodes = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in root.iter('node')}
    ways = {}
    for w in root.findall('way'):
        tags = {t.get('k'): t.get('v') for t in w.findall('tag')}
        pts = [nodes[nd.get('ref')] for nd in w.findall('nd') if nd.get('ref') in nodes]
        ways[w.get('id')] = (tags, pts)
    rels = []
    for r in root.findall('relation'):
        tags = {t.get('k'): t.get('v') for t in r.findall('tag')}
        rels.append((tags, [m.get('ref') for m in r.findall('member') if m.get('type') == 'way']))
    return ways, rels


def metres(p):
    lat, lon = p
    x = (lon - LON0) * 111320 * math.cos(math.radians(LAT0))
    y = (lat - LAT0) * 110540
    a = math.radians(ROTATE_DEG)
    return (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a))


class Frame:
    """Da metri (già ruotati) a pixel, con il campus centrato e tutta la striscia dentro."""
    def __init__(self, campus):
        minx, miny, maxx, maxy = campus.bounds
        self.s = min(W * 0.84 / (maxx - minx), H * 0.80 / (maxy - miny))
        self.cx, self.cy = (minx + maxx) / 2, (miny + maxy) / 2

    def px(self, p):
        x, y = p
        return (W / 2 + (x - self.cx) * self.s, H / 2 - (y - self.cy) * self.s)

    def _xy(self, x, y, z=None):
        return (W / 2 + (x - self.cx) * self.s, H / 2 - (y - self.cy) * self.s)

    def poly(self, g):
        return transform(self._xy, g)

    def line(self, g):
        return transform(self._xy, g)


def svg_path(g):
    parts = []
    geoms = getattr(g, 'geoms', [g])
    for p in geoms:
        if p.is_empty or p.geom_type != 'Polygon':
            continue
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)
            parts.append('M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in c) + ' Z')
    return ' '.join(parts)


def path(g, fill, stroke=None, sw=0):
    d = svg_path(g)
    if not d:
        return ''
    s = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    return f'<path d="{d}" fill="{fill}" fill-rule="evenodd"{s}/>'


def text(x, y, s, size, fill, weight=600, angle=0):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="Inter" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="middle" dominant-baseline="middle" '
            f'transform="rotate({angle:.1f} {x:.1f} {y:.1f})">{s}</text>')


def upright(angle):
    """Angolo di un testo lungo una linea, senza che venga a testa in giù."""
    while angle > 90:
        angle -= 180
    while angle < -90:
        angle += 180
    return angle


def label_on_line(line, s, size, fill, weight=600, at=0.5):
    p = line.interpolate(at, normalized=True)
    a = line.interpolate(max(0, at - 0.05), normalized=True)
    b = line.interpolate(min(1, at + 0.05), normalized=True)
    ang = upright(math.degrees(math.atan2(b.y - a.y, b.x - a.x)))
    return text(p.x, p.y, s, size, fill, weight, ang)


def build(osm_path):
    ways, rels = load(osm_path)

    def poly_m(wid):
        return Polygon([metres(p) for p in ways[wid][1]]).buffer(0)

    campus_m = unary_union([poly_m(w) for w in CAMPUS_AREAS])
    fr = Frame(unary_union([campus_m, *[poly_m(w) for w in RESIDENCE]]))
    frame = box(0, 0, W, H)

    # Terra e acqua: le linee di costa (isola di Venezia e laguna) più il bordo della tela
    # dividono la tela in pezzi; è terra il pezzo che contiene edifici.
    coast_ids = set()
    for tags, members in rels:
        if tags.get('name') in ('Venezia', 'Laguna di Venezia'):
            coast_ids.update(members)
    lines = [frame.exterior]
    for wid in coast_ids:
        if wid in ways and len(ways[wid][1]) > 1:
            lines.append(LineString([fr.px(metres(p)) for p in ways[wid][1]]))
    faces = list(polygonize(unary_union(lines)))
    centroids = [fr.poly(poly_m(w)).centroid for w, (t, pts) in ways.items()
                 if 'building' in t and len(pts) > 3]
    land = unary_union([f for f in faces if sum(f.contains(c) for c in centroids) >= 3]).intersection(frame)

    canals = unary_union([fr.poly(poly_m(w)) for w, (t, pts) in ways.items()
                          if t.get('natural') == 'water' and len(pts) > 3]).intersection(frame)
    land = land.difference(canals)

    campus = fr.poly(campus_m)
    grass = unary_union([fr.poly(poly_m(w)) for w, (t, pts) in ways.items()
                         if t.get('landuse') == 'grass' and len(pts) > 3]).intersection(campus)

    buildings = {'city': [], 'campus': [], 'bec': [], 'residence': []}
    bec_area = fr.poly(poly_m('492743857'))
    for wid, (t, pts) in ways.items():
        if 'building' not in t or len(pts) < 4:
            continue
        g = fr.poly(poly_m(wid))
        if not g.intersects(frame):
            continue
        if wid in RESIDENCE:
            buildings['residence'].append(g)
        elif bec_area.contains(g.representative_point()):
            buildings['bec'].append(g)
        elif campus.contains(g.representative_point()):
            buildings['campus'].append(g)
        else:
            buildings['city'].append(g.intersection(frame))

    bridges = [fr.poly(poly_m(w)) for w, (t, pts) in ways.items() if t.get('man_made') == 'bridge' and len(pts) > 3]

    # Il pin della BEC: il punto più "dentro" l'edificio della biblioteca.
    bec = unary_union(buildings['bec'])
    from shapely.ops import polylabel
    bec_main = max(getattr(bec, 'geoms', [bec]), key=lambda g: g.area)
    pin = polylabel(bec_main, 1)

    def named_line(name):
        cands = [fr.line(LineString([metres(p) for p in pts])) for w, (t, pts) in ways.items()
                 if t.get('name') == name and len(pts) > 1]
        return max(cands, key=lambda l: l.length) if cands else None

    def draw(theme):
        th = THEMES[theme]
        out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
               f'<rect width="{W}" height="{H}" fill="{th["water"]}"/>',
               path(land, th['land']),
               path(unary_union(buildings['city']), th['city']),
               path(campus, th['ground']),
               path(grass, th['grass'])]
        for b in bridges:
            out.append(path(b, th['bridge'], th['bridge_edge'], 3))
        # Ogni edificio col suo contorno: molti si toccano (il "pettine" lungo la laguna e i
        # padiglioni attaccati), e unendoli si perderebbe dove finisce uno e comincia l'altro.
        for group in ('campus', 'bec', 'residence'):
            fill, stroke = GROUP_COLORS[group][theme]
            for g in buildings[group]:
                out.append(path(g, fill))
            for g in buildings[group]:
                out.append(path(g, 'none', stroke, 4))
        # Nomi dell'acqua e delle strade.
        for name, size, colour, weight, at in [
            ('Canale di Cannaregio', 46, th['water_text'], 500, 0.5),
            ('Rio di San Giobbe', 34, th['water_text'], 500, 0.45),
            ('Fondamenta San Giobbe', 30, th['text'], 600, 0.5),
            ('Calle delle Beccarie', 30, th['text'], 600, 0.5),
        ]:
            ln = named_line(name)
            inner = frame.buffer(-90)   # i nomi stanno lontani dal bordo, non tagliati
            if ln is not None and ln.intersects(inner):
                ln = ln.intersection(inner)
                if ln.geom_type == 'MultiLineString':
                    ln = max(ln.geoms, key=lambda l: l.length)
                out.append(label_on_line(ln, name, size, colour, weight, at))
        # La laguna: a sinistra della striscia, in verticale come il Canal Salso dello scientifico.
        lx = max(60, campus.bounds[0] - 150)
        out.append(text(lx, H * 0.42, 'Laguna', 56, th['water_text'], 500, -90))
        sol = [b for w, (t, pts) in ways.items() if t.get('name') == 'Ponte Valeria Solesin'
               and t.get('man_made') == 'bridge' for b in [fr.poly(poly_m(w))]]
        if sol:
            c = sol[0].centroid
            out.append(text(c.x + 250, c.y + 70, 'Ponte Valeria Solesin', 32, th['text'], 600))
            out.append(text(c.x + 250, c.y + 112, 'Stazione Santa Lucia', 26, th['text'], 500))
        out.append(f'<text x="{W - 24}" y="{H - 24}" font-family="Inter" font-size="22" fill="{th["credit"]}" '
                   f'text-anchor="end">© OpenStreetMap contributors</text>')
        out.append('</svg>')
        return '\n'.join(out)

    return draw, (pin.x / W, pin.y / H)


if __name__ == '__main__':
    osm, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    draw, (px, py) = build(osm)
    for theme in THEMES:
        with open(os.path.join(outdir, f'{theme}.svg'), 'w') as f:
            f.write(draw(theme))
    print(f'Pin BEC: map_x = {px:.4f}, map_y = {py:.4f}')
