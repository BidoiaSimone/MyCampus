"""La mappa del campus San Giobbe: un SVG per tema, ricalcato dalla piantina Mappa_Campus.pdf.

Per cambiare i colori degli edifici basta GROUP_COLORS qui sotto, poi:
    python3 scripts/san-giobbe-map.py /tmp/sg
    rsvg-convert -w 1440 -h 2560 /tmp/sg/light.svg -o supabase/storage/campus-maps/san-giobbe/light.png
    rsvg-convert -w 1440 -h 2560 /tmp/sg/dark.svg  -o supabase/storage/campus-maps/san-giobbe/dark.png
(rsvg-convert su Mac: `brew install librsvg`; serve il font Inter installato.)
e si ricaricano i file con `bunx supabase seed buckets --linked`.

Le coordinate sono in pixel della piantina PDF (827 di larghezza); X() e Y() le portano sulla
tela 1440x2560, la stessa dimensione della mappa dello scientifico."""
import sys

W, H = 1440, 2560
S = 2.2
def X(x): return (x - 62) * S + 73
def Y(y): return (y - 175) * S + 200
def R(x, y, w, h):  # rect in PDF px -> canvas
    return (X(x), Y(y), w * S, h * S)

# Buildings grouped by complex. Colours are placeholders until we see the campus sign:
# change only the GROUP_COLORS table below.
GROUPS = {
    # The complex next to Ponte Solesin, on the side away from the lagoon: on the satellite view
    # that is where "Biblioteca Area Economica (BEC)" sits.
    'north-west': [R(78,197,60,213), R(138,255,232,35), R(330,208,40,47), R(348,290,22,85),
                   R(160,375,210,35)],
    'north-west-inner': [R(165,297,95,28), R(267,297,61,28), R(165,335,95,28), R(267,335,61,28)],
    'north': [R(382,459,229,34), R(382,493,55,54), R(437,503,18,35), R(382,547,230,35)],
    'middle-row': [R(382,596,69,44), R(467,596,21,44), R(500,596,49,44), R(561,596,62,44)],
    'east-head': [R(482,648,107,54)],
    'west-pavilions': [R(384,y0,77,y1-y0) for y0,y1 in
                       [(665,703),(713,757),(767,803),(818,858),(868,907),(922,962),(977,1030)]],
    'east-pavilions': [R(482,y0,88,y1-y0) for y0,y1 in
                       [(712,755),(765,803),(818,858),(868,907),(922,962),(977,1030)]],
}
# (fill, stroke) light, (fill, stroke) dark — same palette as the Scientifico map.
GROUP_COLORS = {
    'north-west':       (('#FDD5DE', '#F2577A'), ('#7E3343', '#F0365E')),
    'north-west-inner': (('#FDD5DE', '#F2577A'), ('#7E3343', '#F0365E')),
    'north':            (('#DEDCFB', '#8D86F0'), ('#43477D', '#7A7AF0')),
    'middle-row':       (('#FEE6D8', '#F7A35E'), ('#7D5631', '#F08A30')),
    'east-head':        (('#C9F3EE', '#3DD2C2'), ('#1C6E66', '#21D8C4')),
    'west-pavilions':   (('#CDE6FB', '#3FA0EE'), ('#1D4F7D', '#1E8CF0')),
    'east-pavilions':   (('#D8F3DF', '#5FCF7E'), ('#2F6B40', '#36C95E')),
}
THEMES = {
    'light': dict(bg='#E4E4E9', ground='#F9F8F5', street='#FFFFFF', edge='#D6D6DC',
                  water='#B3D6F2', water_text='#3C7FC0', text='#8A8A90', strong='#1C1C1E',
                  route='#34A853', idx=0),
    'dark':  dict(bg='#1E1E21', ground='#2C2C2F', street='#48484C', edge='#3A3A3E',
                  water='#132C4F', water_text='#5C9BE0', text='#9A9AA0', strong='#F2F2F5',
                  route='#34C759', idx=1),
}

def rect(r, fill, stroke=None, sw=0, rx=0):
    x, y, w, h = r
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}"{s}/>'

def poly(points, fill, stroke=None, sw=0):
    pts = ' '.join(f'{X(x):.1f},{Y(y):.1f}' for x, y in points)
    s = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    return f'<polygon points="{pts}" fill="{fill}"{s}/>'

def text(x, y, s, size, fill, weight=600, rotate=None, anchor='middle', spacing=0):
    t = f' transform="rotate({rotate} {x:.1f} {y:.1f})"' if rotate is not None else ''
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="Inter" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" letter-spacing="{spacing}"{t}>{s}</text>')

def build(theme):
    t = THEMES[theme]; i = t['idx']; out = []
    out.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
    out.append(f'<rect width="{W}" height="{H}" fill="{t["bg"]}"/>')
    # Water beyond Fondamenta San Giobbe (a fondamenta always runs along a canal).
    out.append(f'<rect x="0" y="{Y(1065):.1f}" width="{W}" height="{H - Y(1065):.1f}" fill="{t["water"]}"/>')
    # Lagoon on the right: on the satellite view the campus faces the lagoon on its north-west
    # side, which is the right side here (the PDF has the station at the top, i.e. south-west up).
    # The diagonal cut of the PDF's campus outline is the shoreline.
    out.append(poly([(650,0),(900,0),(900,1065),(598,1065),(598,715),(650,645)], t['water']))
    # Campus ground: north-west complex, the square by Ponte Solesin, the main complex.
    out.append(poly([(70,190),(372,190),(372,410),(70,410)], t['ground']))
    out.append(poly([(372,80),(650,80),(650,645),(598,715),(598,1030),(382,1030),(382,437),(372,437)], t['ground']))
    # Streets and walkways, white with a thin edge like the Scientifico map.
    streets = [R(20,410,630,27), R(358,437,24,593), R(0,1030,598,35)]
    for r in streets: out.append(rect(r, t['street'], t['edge'], 3))
    for r in streets: out.append(rect((r[0]+3, r[1]+3, r[2]-6, r[3]-6), t['street']))
    # Route from the station over Ponte Solesin to the north entrance (dashed, like the cycle path).
    out.append(f'<line x1="{X(408):.1f}" y1="0" x2="{X(408):.1f}" y2="{Y(425):.1f}" stroke="{t["route"]}" '
               f'stroke-width="7" stroke-dasharray="22 16" stroke-linecap="round"/>')
    # Buildings.
    # Two passes per group: outline (stroke 8, half of it outside), then fills on top. Pieces that
    # touch merge into one building with a single outline; separate pieces keep their own.
    for g, rects in GROUPS.items():
        fill, stroke = GROUP_COLORS[g][i]
        for r in rects: out.append(rect(r, fill, stroke, 8, rx=0))
        for r in rects: out.append(rect(r, fill, rx=0))
    # Labels.
    out.append(text(X(408) + 30, 90, 'Ponte Solesin', 40, t['text'], 600, anchor='start'))
    out.append(text(X(408) + 30, 140, 'Stazione Santa Lucia', 32, t['text'], 500, anchor='start'))
    out.append(text(X(370), Y(740), 'Calle delle Beccarie', 40, t['text'], 600, rotate=-90))
    out.append(text(W / 2, Y(1048) + 14, 'Fondamenta San Giobbe', 40, t['text'], 600))
    out.append(text(W / 2, Y(1065) + 170, 'Canale di Cannaregio', 52, t['water_text'], 500))
    out.append(text(X(624) + 18, Y(860), 'Laguna', 52, t['water_text'], 500, rotate=90))
    out.append('</svg>')
    return '\n'.join(out)

if __name__ == '__main__':
    import os
    outdir = sys.argv[1]
    os.makedirs(outdir, exist_ok=True)
    for theme in THEMES:
        open(f'{outdir}/{theme}.svg', 'w').write(build(theme))
