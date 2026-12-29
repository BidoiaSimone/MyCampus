"""Eta: coordinate prese dal PDF dei piani di evacuazione di Eta (Campus Scientifico - ETA),
pagine rasterizzate a 200 dpi (2339x3309 px, verticali): ogni funzione usa i pixel della sua pagina.

Sul PDF la pianta è disegnata ruotata di 90° (i testi si leggono girando il foglio in senso
antiorario): tracciamo così com'è e alla fine giriamo di 90° in senso antiorario, così la
piantina ha il verso dei cartelli (ingresso principale in alto) ed è orizzontale.

Il PDF non scrive nomi né codici dei locali: le stanze restano senza etichetta (stile neutro);
si riconoscono solo bagni (dai sanitari), scale, ascensore e ingresso (il "Voi siete qui").
La terza pagina ("ETA RISERVETTE") è un corpo di soli depositi esterno: non è un piano di Eta.
"""
import math

from plans import Plan, rotated_180, rotated_cw


# --- geometria ---------------------------------------------------------------------------

def x_on_circle(c, r, y):
    """Ascissa del lato destro del cerchio all'ordinata y."""
    return c[0] + math.sqrt(r * r - (y - c[1]) ** 2)


def curve(c, r, y0, y1, n=24):
    """Punti del lato destro del cerchio fra le ordinate y0 e y1."""
    return [(x_on_circle(c, r, y0 + (y1 - y0) * i / n), y0 + (y1 - y0) * i / n)
            for i in range(n + 1)]


def turned(p: Plan) -> Plan:
    """Giro di 90° in senso antiorario (= orario + 180°): il verso dei cartelli."""
    return rotated_180(rotated_cw(p, p.title), p.title)


# Facciata curva vetrata a est (cerchio stimato ai minimi quadrati sui montanti / pilastri).
C0, R0 = (-9.2, 2223.7), 1866.0     # pagina 1, piano terra
C1, R1 = (-296.5, 2106.2), 2134.1   # pagina 2, piano primo


def core_0(p):
    """Scala a tre rampe attorno all'ascensore (piano terra)."""
    p.stairs((782, 1290, 975, 1362), n=10, direction="v")
    p.stairs((782, 1368, 850, 1480), n=6, direction="h")
    p.stairs((960, 1368, 1048, 1440), n=5, direction="h")
    p.room((857, 1370, 953, 1473), "lift")
    p.icon("lift", 905, 1421, 6)
    p.icon("stairs", 815, 1330, 6)


# --- piano terra -------------------------------------------------------------------------

def _eta_0_traced() -> Plan:
    # pagina 1 del PDF ("Piano terra")
    p = Plan("Eta — Eta 0", "eta")
    y_glass = lambda x: 1995 - (x - 1530) * (70 / 305)       # vetrata inclinata sotto la serra
    x_end = x_on_circle(C0, R0, 1925)
    p.outline([(388, 1165), (1443, 1165), (1443, 1285), (1603, 1285)]
              + curve(C0, R0, 1290, 1925)[1:]
              + [(1530, 1995), (1530, 2222), (1305, 2222), (1355, 2412), (1443, 2412),
                 (1443, 2690), (388, 2690)])
    # portico aperto sotto la serra (fra la vetrata inclinata e la fine della curva)
    p.under([(1530, 1998), (x_end, 1928)] + curve(C0, R0, 1930, 2225)[1:] + [(1530, 2225)])

    # colonna ovest
    p.room([(402, 1180), (548, 1180), (548, 1290), (695, 1290), (695, 1497), (402, 1497)], "office")
    p.room((548, 1180, 695, 1290), "wc")
    p.lines([(620, 1228, 620, 1290), (620, 1228, 695, 1228)], style="wc")
    p.icon("wc", 584, 1240)
    p.room((700, 1180, 768, 1278), "wc")                      # lavabi
    p.room((402, 1502, 695, 1705), "office")
    p.room((402, 1715, 695, 2000), "office")
    p.room((402, 2008, 695, 2270), "office")
    p.room((402, 2278, 695, 2675), "office")
    p.room((600, 2328, 695, 2540), "office")
    p.room((457, 2615, 555, 2675), "service")

    # bagni e scale al centro, in alto
    p.room([(920, 1180), (1050, 1180), (1050, 1362), (980, 1362), (980, 1280), (920, 1280)], "wc")
    p.icon("wc", 985, 1230)
    core_0(p)

    # sala a nord-est col muro inclinato, e le stanze accanto
    p.room([(1062, 1180), (1283, 1180), (1283, 1292), (1318, 1292), (1318, 1450),
            (1135, 1525), (1135, 1480), (1062, 1480)], "office")
    p.room((1287, 1180, 1437, 1286), "office")
    p.room((1322, 1294, 1595, 1440), "office")
    p.room([(1603, 1294)] + curve(C0, R0, 1300, 1440, 8)[1:] + [(1603, 1440)], "office")
    p.lines([(1518, 1445, 1518, 1570), (1518, 1615, 1518, 1995)])   # muro della serra

    # blocco centrale
    p.room((780, 1637, 1058, 1782), "office")
    p.room((1065, 1637, 1158, 1728), "wc")
    p.icon("wc", 1111, 1683)
    p.room((780, 1788, 912, 2075), "office")
    p.room((780, 2083, 912, 2322), "office")
    p.room((920, 1788, 988, 2220), "service")                 # cavedio / cunicolo
    p.room((995, 1788, 1158, 2003), "office")
    p.room((995, 2010, 1158, 2218), "office")
    p.room((918, 2226, 1128, 2412), "office")

    # blocco est
    p.room((1248, 1637, 1437, 1928), "office")
    p.room((1248, 1932, 1437, 2216), "office")

    # fila in basso
    p.room((930, 2418, 985, 2675), "service")
    p.room([(990, 2418), (1128, 2418), (1128, 2462), (1203, 2462), (1203, 2675), (990, 2675)],
           "office")
    p.room([(1208, 2462), (1285, 2462), (1285, 2418), (1437, 2418), (1437, 2675), (1208, 2675)],
           "office")

    # ingresso principale (porta vetrata a est, il "Voi siete qui" del cartello)
    p.icon("entrance-left", 1375, 2317, 7)
    p.text(1230, 2317, "INGRESSO", "neutral", 5.6)
    return p


def eta_0() -> Plan:
    return turned(_eta_0_traced())


# --- piano primo -------------------------------------------------------------------------

def _eta_1_traced() -> Plan:
    # pagina 2 del PDF ("Piano primo"): il piano è più piccolo del terra (attorno c'è il tetto)
    p = Plan("Eta — Eta 1", "eta")
    p.outline([(420, 1080), (1337, 1080), (1337, 1068), (1497, 1068), (1497, 1340),
               (1572, 1340), (x_on_circle(C1, R1, 1340), 1340)]
              + curve(C1, R1, 1345, 1557, 8)[1:]
              + [(1572, 1562), (1572, 1445), (1337, 1445), (1337, 2375), (420, 2375)])
    # cavedio al centro (con il lucernario del cunicolo del piano terra)
    p.under(rect_(895, 1445, 1016, 2025))

    # colonna ovest
    p.room([(435, 1095), (745, 1095), (745, 1245), (663, 1245), (663, 1295), (435, 1295)], "office")
    p.room((435, 1300, 663, 1437), "office")
    p.room((435, 1442, 663, 1585), "office")
    p.room((435, 1590, 663, 1728), "office")
    p.room((435, 1733, 663, 1950), "office")
    p.room([(435, 1955), (663, 1955), (663, 2150), (520, 2150), (520, 2225), (435, 2225)], "office")
    p.room([(435, 2228), (520, 2228), (520, 2155), (745, 2155), (745, 2362), (435, 2362)], "office")
    p.room((672, 2158, 740, 2225), "service")

    # scale e ascensore
    p.stairs((850, 1095, 1020, 1160), n=9, direction="v")
    p.stairs((945, 1163, 1020, 1240), n=5, direction="h")
    p.room((820, 1170, 940, 1288), "lift")
    p.icon("lift", 880, 1229, 6)
    p.room((822, 1292, 868, 1350), "service")
    p.stairs((748, 1358, 880, 1432), n=8, direction="v")
    p.icon("stairs", 812, 1395, 6)

    # blocco centrale
    p.room((1028, 1095, 1322, 1340), "office")
    p.room((750, 1445, 880, 1650), "office")
    p.room((750, 1655, 880, 1870), "office")
    p.room((750, 1875, 880, 2150), "office")
    p.room((750, 2155, 885, 2362), "office")
    p.room((885, 2030, 1028, 2150), "wc")
    p.icon("wc", 956, 2090)

    # colonna est
    p.room((1105, 1445, 1322, 1655), "office")
    p.room((1105, 1660, 1322, 1810), "office")
    p.room((1105, 1815, 1322, 2080), "office")
    p.room((1105, 2085, 1322, 2362), "office")

    # ala est: bagno, collegamento verso la passerella e la stanza sulla facciata curva
    p.room((1402, 1248, 1495, 1338), "wc")
    p.icon("wc", 1448, 1293)
    p.room([(1580, 1345), (x_on_circle(C1, R1 - 8, 1345), 1345)]
           + curve(C1, R1 - 8, 1350, 1552, 8)[1:] + [(1580, 1552)], "office")
    return p


def rect_(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def eta_1() -> Plan:
    return turned(_eta_1_traced())
