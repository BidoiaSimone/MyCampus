"""Delta: coordinate prese dal PDF dei piani di evacuazione (02_Piano_Emergenza_CampusDELTA_Planimetrie),
pagine rasterizzate a 200 dpi (3309x2339 px): ogni funzione usa i pixel della sua pagina.

Ogni livello è diviso in due piani, come sui cartelli e in building_floors:
- AULE: la parte tonda (a ventaglio), con le scale centrali, che servono solo le aule;
- LAB: la parte a punta, dalle scale in poi.
Il piano interrato (Delta -1) è uno solo; sul PDF è disegnato ruotato di 180° rispetto agli
altri piani: lo giriamo, così ha lo stesso verso dei piani sopra.
"""
import math

from plans import Plan, arc, rotated_180


# --- geometria ---------------------------------------------------------------------------

def pol(c, r, a):
    return (c[0] + r * math.cos(math.radians(a)), c[1] + r * math.sin(math.radians(a)))


def ang_at_x(c, r, x):
    """Angolo (metà alta del cerchio, 180–360) in cui il cerchio passa per l'ascissa x."""
    return 360 - math.degrees(math.acos((x - c[0]) / r))


def y_at_x(c, r, x):
    """Ordinata della metà alta del cerchio all'ascissa x."""
    return c[1] - math.sqrt(r * r - (x - c[0]) ** 2)


def hit(c, r, p, q):
    """Punto in cui la retta da q verso p (prolungata oltre p) incontra il cerchio di raggio r."""
    dx, dy = p[0] - q[0], p[1] - q[1]
    fx, fy = q[0] - c[0], q[1] - c[1]
    a = dx * dx + dy * dy
    b = 2 * (fx * dx + fy * dy)
    cc = fx * fx + fy * fy - r * r
    t = (-b + math.sqrt(b * b - 4 * a * cc)) / (2 * a)
    return (q[0] + t * dx, q[1] + t * dy)


def angle(c, p):
    return math.degrees(math.atan2(p[1] - c[1], p[0] - c[0])) % 360


def sector(c, r0, r1, a0, a1, n=24):
    return arc(*c, r1, a0, a1, n) + arc(*c, r0, a1, a0, n)


class Slant:
    """Il muro inclinato della parte LAB, da (x0, y0) alla punta (x1, y1)."""

    def __init__(self, x0, y0, x1, y1, inset=9):
        self.x0, self.y0, self.k = x0, y0, (y1 - y0) / (x1 - x0)
        self.inset = inset

    def __call__(self, x, inset=None):
        return self.y0 + (x - self.x0) * self.k + (self.inset if inset is None else inset)

    def room(self, x0, x1, ybot):
        return [(x0, self(x0)), (x1, self(x1)), (x1, ybot), (x0, ybot)]


# --- parte AULE ----------------------------------------------------------------------------

def aule_core(p, x_wc, x_east, wc_top, wc_lines, wc_split, wc_bot, lifts, filtro, stairs,
              extra=()):
    """Colonna di servizi a est delle aule (bagni, ascensori, filtro) e le scale centrali."""
    x0, x1 = x_wc, x_east - 10
    p.room((x0, wc_top, x1, wc_bot), "wc")
    p.lines([(x0, y, x1, y) for y in wc_lines] + [(wc_split, wc_lines[-1], wc_split, wc_bot)],
            style="wc")
    p.icon("wc", (x0 + x1) / 2, (wc_top + wc_lines[0]) / 2 + 4)
    p.icon("wc", (x0 + x1) / 2, (wc_lines[-1] + wc_bot) / 2)
    for name, box in extra:
        p.room(box, "room", name, size=4.2)
    ly0, ly1 = lifts
    mid = (ly0 + ly1) / 2
    p.room((x0, ly0, x1, mid - 2), "lift")
    p.room((x0, mid + 2, x1, ly1), "lift")
    p.icon("lift", (x0 + x1) / 2, mid, 5.5)
    p.room(filtro, "light", hatch=True)
    (sx0, sx1), (u0, u1), (l0, l1) = stairs
    p.stairs((sx0 + 6, u0, sx1 - 6, u1), n=12, direction="h")
    p.stairs((sx0 + 6, l0, sx1 - 6, l1), n=12, direction="h")
    p.icon("stairs", (sx0 + sx1) / 2, (u1 + l0) / 2, 6.5)


def delta_aule_0() -> Plan:
    # pagina 1 del PDF ("Piano terra"): parte tonda a sinistra
    p = Plan("Delta — Delta AULE 0", "delta")
    C, R, Ri, bot, east = (786, 1862), 728, 344, 1865, 990
    a_east = ang_at_x(C, R, east)
    p.outline(arc(*C, R, 180, a_east, 48) + [
        (east, 1230), (1145, 1230), (1145, 1700), (east, 1700), (east, bot), (C[0] - R, bot)])

    # aula 120 posti (F.0.23)
    a0 = 210
    p.room(arc(*C, R, a0, ang_at_x(C, R, 760), 32) + [(760, y_at_x(C, Ri, 760))]
           + arc(*C, Ri, ang_at_x(C, Ri, 760), a0, 24),
           "room", "AULA 120\nF.0.23", at=pol(C, 520, 240), size=6.2)
    p.seat_arcs(*C, range(395, 700, 30), 215, 262)
    # aula professori 2 (F.0.13)
    p.room(sector(C, 470, R, 196, a0), "room", "AULA\nPROFESSORI 2\nF.0.13",
           at=pol(C, 600, 203), size=4.6)
    # aula 28 posti (F.0.9)
    p.room(arc(*C, R, 180, 196, 12) + [pol(C, 340, 197), (460, bot), (C[0] - R, bot)],
           "room", "AULA 28\nF.0.9", at=(240, 1810), size=5.2)
    p.seats((100, 1745, 330, 1800), n=7, direction="v")
    # atrio
    p.text(660, 1745, "ATRIO", "neutral", 7)

    aule_core(p, x_wc=865, x_east=east, wc_top=y_at_x(C, R, 980) + 14,
              wc_lines=(1225, 1300, 1335, 1400, 1450), wc_split=922, wc_bot=1550,
              lifts=(1565, 1690), filtro=(880, 1700, 965, 1750),
              stairs=((east, 1145), (1236, 1462), (1478, 1694)))
    p.room((870, 1795, east - 10, bot - 6), "service")
    return p


def delta_aule_1() -> Plan:
    # pagina 3 del PDF ("Piano primo")
    p = Plan("Delta — Delta AULE 1", "delta")
    C, R, Ri, bot, east = (784, 1848), 726, 342, 1860, 990
    p.outline(arc(*C, R, 180, ang_at_x(C, R, east), 48) + [
        (east, 1220), (1145, 1220), (1145, 1690), (east, 1690), (east, bot), (C[0] - R, bot)])

    # aula 90 posti (F.1.19)
    a0 = 225.4
    p.room(arc(*C, R, a0, ang_at_x(C, R, 760), 32) + [(760, y_at_x(C, Ri, 760))]
           + arc(*C, Ri, ang_at_x(C, Ri, 760), a0, 24),
           "room", "AULA 90\nF.1.19", at=pol(C, 540, 248), size=6.2)
    # saletta ausiliari (F.1.22) e bagni (F.1.20, F.1.21)
    a1 = 208.5
    p.room(sector(C, 610, R, a1, a0), "room", "SALETTA\nAUSILIARI\nF.1.22",
           at=pol(C, 668, 217), size=4.2)
    p.room(sector(C, 480, 605, 210, 221.5, 8), "wc")
    p.icon("wc", *pol(C, 542, 215.7))
    # aula 60 posti (F.1.6)
    p.room(arc(*C, R, 180, a1, 16) + [pol(C, 450, a1)] + arc(*C, 345, a1, 180, 16)
           + [(C[0] - 345, bot), (C[0] - R, bot)],
           "room", "AULA 60\nF.1.6", at=(250, 1770), size=6)
    p.text(670, 1720, "ATRIO", "neutral", 7)

    aule_core(p, x_wc=865, x_east=east, wc_top=y_at_x(C, R, 980) + 14,
              wc_lines=(1220, 1295, 1335, 1395, 1445), wc_split=922, wc_bot=1545,
              lifts=(1552, 1670), filtro=(875, 1685, 960, 1740),
              stairs=((east, 1145), (1226, 1438), (1468, 1684)))
    p.room((870, 1745, east - 10, 1775), "service")
    return p


def _aule_upper(p, C, R, Ri, bot, east):
    """Piani 2 e 3: stesso guscio, stessi muri radiali."""
    p.outline(arc(*C, R, 180, ang_at_x(C, R, east), 48) + [
        (east, 1220), (1170, 1220), (1170, 1690), (east, 1690), (east, bot), (C[0] - R, bot)])
    w1 = ((320, 1355), (575, 1625))     # aula grande / aula sotto
    w2 = ((225, 1485), (488, 1596))     # muro seguente
    w3 = ((155, 1640), (415, 1695))     # muro seguente
    big = ([hit(C, R, w1[0], w1[1])] + arc(*C, R, angle(C, hit(C, R, w1[0], w1[1])),
                                             ang_at_x(C, R, 800), 32)
           + [(800, y_at_x(C, Ri, 800))]
           + arc(*C, Ri, ang_at_x(C, Ri, 800), angle(C, hit(C, Ri, w1[0], w1[1])), 24))
    return big, w1, w2, w3


def _east_upper(p, C, R, extra=()):
    aule_core(p, x_wc=905, x_east=1020, wc_top=y_at_x(C, R, 1005) + 14,
              wc_lines=(1225, 1300, 1325, 1405, 1445), wc_split=952, wc_bot=1515,
              lifts=(1550, 1670), filtro=(905, 1680, 990, 1730),
              stairs=((1020, 1170), (1226, 1442), (1468, 1686)), extra=extra)
    p.room((905, 1735, 1010, 1758), "service")


def delta_aule_2() -> Plan:
    # pagina 4 del PDF ("Piano secondo")
    p = Plan("Delta — Delta AULE 2", "delta")
    C, R, Ri, bot, east = (824, 1834), 698, 330, 1848, 1020
    big, w1, w2, w3 = _aule_upper(p, C, R, Ri, bot, east)
    p.room(big, "room", "AULA 90\nF.2.23", at=pol(C, 520, 250), size=6.2)
    a1, a2, a3 = (angle(C, hit(C, R, *w)) for w in (w1, w2, w3))
    # aula 28 posti (F.2.12)
    p.room(arc(*C, R, a2, a1, 12) + [w1[1], w2[1]], "room", "AULA 28\nF.2.12",
           at=(350, 1505), size=5.4)
    # aula 20 posti (F.2.11)
    p.room(arc(*C, R, a3, a2, 12) + [w2[1], w3[1]], "room", "AULA 20\nF.2.11",
           at=(265, 1610), size=5.2)
    # aula 28 posti (F.2.7)
    p.room(arc(*C, R, 180, a3, 16) + [w3[1], pol(C, Ri, 200)] + arc(*C, Ri, 200, 180, 8)
           + [(C[0] - Ri, bot), (C[0] - R, bot)],
           "room", "AULA 28\nF.2.7", at=(270, 1775), size=5.6)
    p.text(735, 1700, "ATRIO", "neutral", 7)
    _east_upper(p, C, R)
    return p


def delta_aule_3() -> Plan:
    # pagina 5 del PDF ("Piano terzo")
    p = Plan("Delta — Delta AULE 3", "delta")
    C, R, Ri, bot, east = (822, 1830), 694, 326, 1848, 1020
    big, w1, w2, w3 = _aule_upper(p, C, R, Ri, bot, east)
    p.room(big, "room", "CLEAN ROOM\nF.3.19", at=pol(C, 520, 250), size=6)
    a1, a2 = (angle(C, hit(C, R, *w)) for w in (w1, w2))
    # aula 15 posti (F.3.20)
    p.room(arc(*C, R, a2, a1, 12) + [w1[1], w2[1]], "room", "AULA 15\nF.3.20",
           at=(350, 1505), size=5.4)
    # laboratorio F3LabR3 (F.3.8)
    p.room(arc(*C, R, 180, a2, 20) + [w2[1], pol(C, Ri, 205)] + arc(*C, Ri, 205, 180, 8)
           + [(C[0] - Ri, bot), (C[0] - R, bot)],
           "room", "LABORATORIO\nF3LabR3\nF.3.8", at=(290, 1730), size=5.2)
    p.text(735, 1700, "ATRIO", "neutral", 7)
    _east_upper(p, C, R, extra=[("SALA\nBILANCE", (905, 1445, 1010, 1515))])
    return p


# --- parte LAB -------------------------------------------------------------------------------

def _lab(p, s, left, tip, bot_studi, bot_east, step_x, rooms):
    p.outline([(left, s.y0 + (left - s.x0) * s.k), tip, (step_x, bot_east), (step_x, bot_studi),
               (left, bot_studi)])
    for kind, *args in rooms:
        if kind == "slant":
            x0, x1, yb, style, label, size = args
            p.room(s.room(x0, x1, yb), style, label, at=((x0 + x1) / 2, yb - 40), size=size)
        elif kind == "room":
            box, style, label, size = args
            p.room(box, style, label, size=size)
        elif kind == "hatch":
            p.room(args[0], "light", hatch=True)
        elif kind == "lifts":
            (x0, y0, x1, y1) = args[0]
            mid = (x0 + x1) / 2
            p.room((x0, y0, mid - 3, y1), "lift")
            p.room((mid + 3, y0, x1, y1), "lift")
            p.icon("lift", mid, (y0 + y1) / 2, 5.5)
        elif kind == "lift":
            p.room(args[0], "lift")
        elif kind == "stairs":
            p.stairs(args[0], n=10, direction="v")
            x0, y0, x1, y1 = args[0]
            p.icon("stairs", (x0 + x1) / 2, (y0 + y1) / 2, 6.5)
        elif kind == "wc":
            x0, x1, yb, splits, hsplit = args
            p.room(s.room(x0, x1, yb), "wc")
            p.lines([(x, s(x), x, yb) for x in splits] + [hsplit], style="wc")
            p.icon("wc", (x0 + splits[0]) / 2, yb - 22)
            p.icon("wc", (splits[0] + x1) / 2, yb - 22)


def _studi(y_top, y_bot, xs, codes, first_top=None):
    out = []
    for i, code in enumerate(codes):
        yt = first_top if (i == 0 and first_top) else y_top
        out.append(("room", (xs[i], yt, xs[i + 1], y_bot), "office", f"STUDIO\n{code}", 4.6))
    return out


def delta_lab_0() -> Plan:
    # pagina 1 del PDF ("Piano terra"): parte a punta a destra
    p = Plan("Delta — Delta LAB 0", "delta")
    s = Slant(1145, 1205, 2810, 1778)
    _lab(p, s, 1150, (2810, 1778), 1865, 1783, 1835, [
        ("slant", 1160, 1400, 1550, "room", "LABORATORIO\nF.0.19", 5.2),
        ("room", (1165, 1570, 1335, 1695), "service", "IMPIANTI", 4.4),
        ("slant", 1400, 1825, 1590, "room", "LABORATORIO\nF.0.18", 5.6),
        ("wc", 1825, 2040, 1585, (1890, 1960), (1825, 1525, 1890, 1525)),
        *_studi(1670, 1859, (1160, 1400, 1540, 1680, 1830), ("F.0.5", "F.0.4", "F.0.3", "F.0.2"),
                first_top=1700),
        ("lifts", (1835, 1675, 2000, 1762)),
        ("hatch", (2140, 1595, 2235, 1680)),
        ("room", (2130, 1685, 2260, 1777), "light", None, 4),
        ("stairs", (2272, 1668, 2470, 1774)),
        ("lift", (2482, 1712, 2550, 1772)),
    ])
    p.text(1560, 1628, "CORRIDOIO", "neutral", 5)
    return p


def delta_lab_1() -> Plan:
    # pagina 3 del PDF ("Piano primo")
    p = Plan("Delta — Delta LAB 1", "delta")
    s = Slant(1145, 1170, 2810, 1762)
    _lab(p, s, 1150, (2810, 1762), 1840, 1765, 1835, [
        ("slant", 1160, 1395, 1535, "room", "LABORATORIO\nF.1.16", 5.2),
        ("room", (1165, 1555, 1335, 1680), "service", "IMPIANTI", 4.4),
        ("slant", 1400, 1830, 1560, "room", "LABORATORIO\nF.1.15", 5.6),
        ("wc", 1830, 2060, 1565, (1890, 1960), (1830, 1495, 1890, 1495)),
        *_studi(1660, 1834, (1160, 1400, 1540, 1680, 1830), ("F.1.5", "F.1.4", "F.1.3", "F.1.2"),
                first_top=1685),
        ("lifts", (1835, 1665, 1995, 1750)),
        ("hatch", (2135, 1560, 2210, 1759)),
        ("stairs", (2265, 1622, 2435, 1756)),
        ("lift", (2485, 1697, 2555, 1757)),
    ])
    p.text(1560, 1612, "CORRIDOIO", "neutral", 5)
    return p


def delta_lab_2() -> Plan:
    # pagina 4 del PDF ("Piano secondo")
    p = Plan("Delta — Delta LAB 2", "delta")
    s = Slant(1170, 1210, 2765, 1750)
    _lab(p, s, 1175, (2765, 1750), 1835, 1752, 1822, [
        ("slant", 1185, 1400, 1550, "room", "LABORATORIO\nF.2.18", 5.2),
        ("room", (1185, 1558, 1345, 1670), "service", "IMPIANTI", 4.4),
        ("slant", 1400, 1815, 1570, "room", "LABORATORIO\nF.2.17", 5.6),
        ("wc", 1815, 2040, 1565, (1870, 1950), (1815, 1510, 1870, 1510)),
        *_studi(1652, 1829, (1185, 1400, 1545, 1680, 1816), ("F.2.5", "F.2.4", "F.2.3", "F.2.2"),
                first_top=1676),
        ("lifts", (1822, 1655, 1980, 1740)),
        ("hatch", (2120, 1560, 2190, 1746)),
        ("stairs", (2237, 1600, 2400, 1742)),
        ("lift", (2452, 1666, 2515, 1746)),
    ])
    p.text(1600, 1612, "CORRIDOIO", "neutral", 5)
    return p


def delta_lab_3() -> Plan:
    # pagina 5 del PDF ("Piano terzo")
    p = Plan("Delta — Delta LAB 3", "delta")
    s = Slant(1170, 1210, 2765, 1750)
    _lab(p, s, 1175, (2765, 1750), 1835, 1752, 1822, [
        ("slant", 1185, 1400, 1550, "room", "LABORATORIO\nF3LabR2\nF.3.16", 4.8),
        ("room", (1235, 1558, 1345, 1670), "service", "IMPIANTI", 4.2),
        ("slant", 1400, 1550, 1570, "room", "LABORATORIO\nF3LabR1B", 4.4),
        ("slant", 1550, 1815, 1570, "room", "LABORATORIO\nF3LabR1A\nF.3.15", 4.8),
        ("wc", 1815, 2040, 1565, (1870, 1950), (1815, 1510, 1870, 1510)),
        ("hatch", (1185, 1682, 1285, 1730)),
        *_studi(1652, 1829, (1185, 1400, 1545, 1680, 1816), ("F.3.5", "F.3.4", "F.3.3", "F.3.2"),
                first_top=1748),
        ("lifts", (1822, 1655, 1980, 1740)),
        ("hatch", (2120, 1560, 2190, 1746)),
        ("stairs", (2237, 1600, 2400, 1742)),
        ("lift", (2452, 1666, 2515, 1746)),
    ])
    p.text(1600, 1612, "CORRIDOIO", "neutral", 5)
    return p


# --- piano interrato -------------------------------------------------------------------------

def delta_m1() -> Plan:
    p = _delta_m1_traced()
    return rotated_180(p, p.title)


def _delta_m1_traced() -> Plan:
    # pagina 1 del PDF ("Piano interrato"), disegnata ruotata di 180°: la tracciamo così com'è e
    # la giriamo alla fine. Solo l'impronta di Delta (sotto il corridoio distributivo): i locali
    # sotto il cortile (centrali, depositi, collegamento con Epsilon) restano fuori.
    p = Plan("Delta — Delta -1", "delta")
    C, R, Ri = (2022, 1478), 745, 345
    s = Slant(40, 1595, 1817, 2197, inset=-8)          # muro inclinato in basso a sinistra
    a_end = angle(C, (1817, 2197))
    a_top = math.degrees(math.asin((1690 - C[1]) / R))   # dove il muro est incontra l'arco
    p.outline([(40, 1575), (40, s(40, 0)), (1817, 2197)] + arc(*C, R, a_end, a_top, 40)
              + [(2735, 1480), (955, 1480), (955, 1575)])

    def cut(x0, y0, x1):                                  # stanza chiusa dal muro inclinato
        return [(x0, y0), (x1, y0), (x1, s(x1)), (x0, s(x0))]

    p.room((190, 1580, 275, 1630), "service")             # montacarichi
    p.stairs((360, 1582, 500, 1638), n=8, direction="v")
    p.icon("stairs", 430, 1610, 6.5)
    p.room((560, 1580, 630, 1745), "light", hatch=True)   # filtro F.IN.1
    p.room((690, 1580, 785, 1670), "service")
    p.room((790, 1582, 866, 1665), "lift")
    p.room((872, 1582, 950, 1665), "lift")
    p.icon("lift", 869, 1623, 5.5)
    p.room(cut(740, 1765, 900), "service", "PULIZIE", at=(820, 1805), size=4.2)
    p.room((960, 1486, 1385, 1760), "service", "QUADRO\nGENERALE\nF.IN.3", size=5)
    p.room((1390, 1486, 1560, 1760), "service", "IMPIANTI\nSPECIALI\nF.IN.4", size=4.4)
    p.room(cut(945, 1766, 1390), "light", "MAGAZZINO\nF.IN.14", at=(1170, 1860), size=5)
    p.room(cut(1400, 1766, 1640), "light", "MAGAZZINO\nF.IN.15", at=(1520, 1920), size=4.6)
    p.room((1565, 1486, 1640, 1760), "service")
    p.room((1648, 1486, 1815, 1580), "light", hatch=True)  # filtro F.IN.7
    p.stairs((1648, 1652, 1815, 1875), n=12, direction="h")
    p.icon("stairs", 1731, 1763, 6.5)
    p.room(cut(1648, 1902, 1820), "light", "MAGAZZINO", at=(1745, 2060), size=4.2)
    p.room((1650, 1940, 1700, 2000), "wc")
    p.icon("wc", 1675, 1970)
    p.room((1822, 1590, 1940, 1650), "service")
    p.room((1830, 1656, 1930, 1720), "lift")
    p.room((1830, 1726, 1930, 1790), "lift")
    p.icon("lift", 1880, 1723, 5.5)
    p.room((1830, 1800, 1935, 1900), "service")
    p.room((1830, 1930, 1930, 2015), "service", "PULIZIE", size=4)
    def y_arc(x):                                         # metà bassa dell'arco esterno
        return C[1] + math.sqrt(R * R - (x - C[0]) ** 2) - 10

    p.room([(1830, 2020), (1930, 2020), (1930, y_arc(1930)), (1830, y_arc(1830))], "service", "PULIZIE",
           at=(1880, 2100), size=4)
    # i locali nel cerchio interno e fra i due archi
    a_in0 = math.degrees(math.asin((1480 - C[1]) / Ri)) + 0.5
    p.room([(2020, 1486), (2120, 1486), (2120, 1570), pol(C, Ri, 45)] + arc(*C, Ri, 45, 90.3, 12)
           + [(2020, 1823)], "service", "LOCALE\nTECNICO\nF.IN.6", at=(2075, 1700), size=4.6)
    p.room([(2126, 1486)] + arc(*C, Ri, a_in0, 45, 12) + [(2126, 1570)], "light",
           "DISIMPEGNO", at=(2230, 1540), size=4.2)
    p.room([(2372, 1486), (2729, 1486)] + arc(*C, R - 8, a_top, 45, 12) + arc(*C, Ri + 8, 45, a_in0, 12),
           "service", "ACCUMULO\nGHIACCIO\nF.IN.9", at=(2560, 1640), size=5)
    p.room(arc(*C, R - 8, 45, 90.4, 16) + arc(*C, Ri + 8, 90.4, 45, 12),
           "service", "SOTTOCENTRALE\nTERMICA\nF.IN.21", at=(2180, 2010), size=5)
    return p
