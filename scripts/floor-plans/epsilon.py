"""Epsilon: coordinate prese dal PDF dei piani di evacuazione dell'edificio Epsilon
(5 pagine: interrato, terra, primo, secondo, terzo), rasterizzate a 200 dpi (2339x3309 px):
ogni funzione usa i pixel della sua pagina.

Sul PDF l'edificio è disegnato in verticale (testi ruotati): la stecca lunga va dall'alto (testata
est, col muro inclinato) al basso (testata ovest). La tracciamo così com'è e la giriamo di 90° in
senso orario con rotated_cw: il nord (freccia della planimetria, a sinistra sulla pagina) finisce
in alto e la piantina è orizzontale, come vuole il riquadro dell'app. Tutti i piani hanno lo
stesso verso.
"""
from plans import Plan, rotated_cw


# --- geometria comune ---------------------------------------------------------------------------

def slant_y(x, x0=1005, y0=102, k=2.82):
    """Muro inclinato della testata est: ordinata alla x data (x = x0 - k * (y - y0))."""
    return y0 + (x0 - x) / k


def portico_up(x):
    """Muro alto (verso est) del portico esterno che taglia l'edificio al piano terra."""
    return 1945 + 0.326 * (1010 - x)


def portico_low(x):
    """Muro basso (verso ovest) del portico esterno."""
    return 2145 + 0.34 * (1010 - x)


def lifts(p, boxes, icon_at=None):
    for b in boxes:
        p.room(b, "lift")
    if icon_at:
        p.icon("lift", *icon_at, 5.5)


def stair(p, box, n=10, direction="h", icon=True):
    p.stairs(box, n=n, direction=direction)
    if icon:
        p.icon("stairs", (box[0] + box[2]) / 2, (box[1] + box[3]) / 2, 6.5)


def done(p: Plan) -> Plan:
    """Gira il piano tracciato nel verso dell'app (nord in alto, stecca orizzontale)."""
    return rotated_cw(p, p.title)


# --- piano terra ---------------------------------------------------------------------------------

def _epsilon_0_traced() -> Plan:
    # pagina 2 del PDF ("Piano terra")
    p = Plan("Epsilon — Epsilon 0", "epsilon")
    p.outline([(1008, 100), (1008, 3104), (206, 3104), (206, slant_y(206)), (455, slant_y(455)),
               (455, 350), (556, 350), (556, slant_y(556))])   # rientro all'uscita del corridoio
    # ascensore esterno sulla facciata sud
    p.room((1008, 2440, 1031, 2560), "lift")

    # lato sud (x alte sulla pagina): aule e laboratori
    p.room([(994, 106), (994, 714), (562, 714), (562, slant_y(562))], "room", "AULA\nINFORMATICA",
           at=(800, 420), size=6)
    p.room((562, 717, 994, 1754), "room", "AULE\nDIDATTICHE", size=7)
    p.lines([(562, 1240, 710, 1240)], style="room")          # parete mobile fra le due aule
    p.room([(994, 1761), (994, portico_up(994) - 8), (620, portico_up(620) - 8), (620, 1790),
            (562, 1790), (562, 1761)], "room", "LABORATORIO DI\nARCHEOLOGIA", at=(700, 1895), size=4.8)
    p.room([(994, portico_low(994) + 12), (994, 3098), (608, 3098), (608, 2490), (559, 2490),
            (559, portico_low(559) + 12)], "room", "LABORATORIO DI\nRESTAURO", at=(800, 2700), size=6.5)

    # lato nord (x basse sulla pagina): uffici, servizi, nuclei scale
    p.room([(450, slant_y(450)), (450, 454), (216, 454), (216, slant_y(216))], "office", "UFFICIO",
           at=(330, 410), size=4.4)
    p.room((216, 458, 450, 580), "office", "UFFICIO", size=4.4)
    p.room((216, 587, 450, 710), "office", "UFFICIO", size=4.4)
    p.room((216, 717, 450, 1098), "study", "SALA\nSTUDENTI", size=6)
    p.room((216, 1105, 450, 1228), "service", "LOCALE\nTECNICO", size=4.4)
    p.room((216, 1234, 450, 1486), "help", "FRONT OFFICE\nSERVIZI\nDI CAMPUS", size=5)
    # nucleo est: scala, due ascensori, filtro
    stair(p, (220, 1500, 355, 1690), n=12, direction="h")
    lifts(p, [(369, 1497, 444, 1604), (369, 1618, 444, 1693)], icon_at=(406, 1611))
    p.room((390, 1703, 450, 1797), "light", hatch=True)
    # bagni fra il nucleo e il portico
    p.room([(216, 1800), (450, 1800), (450, portico_up(450) - 8), (216, portico_up(216) - 8)], "wc")
    p.lines([(216, 1927, 450, 1927), (216, 2054, 450, 2054)], style="wc")
    p.icon("wc", 333, 1863)
    p.icon("wc", 333, 1990)
    p.icon("wc", 300, 2110)

    # portico esterno aerato, con la scala esterna
    p.under([(1008, portico_up(1008)), (1008, portico_low(1008)), (206, portico_low(206)),
             (206, portico_up(206))])
    p.room([(1000, portico_up(1000) + 8), (700, portico_up(700) + 8), (700, portico_up(700) + 140),
            (1000, portico_up(1000) + 140)], "service")
    p.lines([(x, portico_up(x) + 8, x, portico_up(x) + 140) for x in range(715, 1000, 20)]
            + [(700, portico_up(700) + 74, 1000, portico_up(1000) + 74)])
    p.icon("stairs", 850, portico_up(850) + 74, 6.5)
    p.text(450, 2235, "PORTICO\nESTERNO", "outside", 5.5)
    p.icon("entrance", 505, 2095, 6.5)        # ingresso nel corridoio est dal portico
    p.icon("entrance-down", 505, 2330, 6.5)   # ingresso nel corridoio ovest dal portico

    # nucleo ovest
    stair(p, (220, 2440, 365, 2690), n=12, direction="h")
    p.room((380, 2441, 450, 2546), "service")                 # ripostiglio
    lifts(p, [(370, 2558, 444, 2633)], icon_at=(407, 2595))
    p.room((410, 2661, 450, 2722), "light", hatch=True)
    p.room((216, 2734, 450, 2827), "wc")
    p.icon("wc", 333, 2780)
    p.room((216, 2853, 450, 3098), "light", "MAGAZZINO\nLAB. RESTAURO", size=4.6)

    p.text(505, 1000, "CORRIDOIO", "neutral", 5)
    p.text(530, 2900, "CORRIDOIO", "neutral", 5)
    return p


def epsilon_0() -> Plan:
    return done(_epsilon_0_traced())


# --- piano primo ---------------------------------------------------------------------------------

def _slant(x0, y0, k):
    """Muro inclinato della testata est dei piani alti: y in funzione di x."""
    return lambda x: y0 + (x0 - x) / k


def _band(x0, y0, x1, y1):
    """Retta inclinata (muri del vano scala che sale dal portico): y in funzione di x."""
    return lambda x: y0 + (x - x0) * (y1 - y0) / (x1 - x0)


def _stair_hall(p, A, B, xs, x_land, step=20):
    """Vano scala inclinato fra le rette A e B: rampe da xs[0] a xs[1], pianerottolo verso il corridoio."""
    xa, xb = xs
    p.room([(xb, A(xb) + 6), (xa, A(xa) + 6), (xa, B(xa) - 6), (xb, B(xb) - 6)], "service")
    mid = lambda x: (A(x) + B(x)) / 2
    p.lines([(x, A(x) + 6, x, B(x) - 6) for x in range(int(xa) + step, int(xb), step)]
            + [(xa, mid(xa), xb, mid(xb))])
    p.icon("stairs", (xa + xb) / 2, mid((xa + xb) / 2), 6.5)


def _epsilon_1_traced() -> Plan:
    # pagina 3 del PDF ("Piano primo"). Il muro sud delle stanze è a x=905: oltre ci sono la
    # doppia facciata e la passerella di manutenzione (fascia scura), che lasciamo fuori.
    p = Plan("Epsilon — Epsilon 1", "epsilon")
    S = _slant(857, 200, 2.92)
    p.outline([(905, S(905)), (905, 3176), (107, 3176), (107, S(107)), (357, S(357)), (357, 387),
               (457, 387), (457, S(457))])                 # rientro all'uscita del corridoio
    p.room((910, 2512, 975, 2631), "lift")                     # ascensore esterno (facciata sud)

    # lato sud (x alte sulla pagina)
    p.room([(899, S(899)), (899, 525), (463, 525), (463, S(463))], "office", "UFFICIO",
           at=(700, 410), size=5)
    p.room((463, 529, 899, 781), "office", "STUDIO", at=(760, 655), size=5)
    p.room((463, 629, 600, 781), "service", "LOCALE\nSTRUMENTI", size=3.9)
    p.room((463, 787, 899, 1040), "office", "STUDIO", size=5)
    p.room((463, 1046, 899, 1558), "room", "LABORATORIO\nRICERCA", at=(740, 1300), size=5.6)
    p.room((463, 1288, 600, 1488), "service", "LOCALE\nSTRUMENTI", size=4.2)
    p.room((463, 1564, 899, 1826), "room", "LABORATORIO\nRICERCA", size=5)
    A = _band(906, 2000, 470, 2153)
    B = _band(906, 2219, 487, 2394)
    p.room([(463, 1832), (899, 1832), (899, A(899) - 6), (463, A(463) - 6)], "room",
           "LABORATORIO\nRICERCA", at=(690, 1940), size=5)
    _stair_hall(p, A, B, (600, 899), 463)
    p.room([(899, B(899) + 6), (899, 2644), (463, 2644), (463, B(463) + 6)], "room",
           "LABORATORIO\nRICERCA", at=(690, 2500), size=5)
    p.room((463, 2651, 899, 2903), "room", "LABORATORIO\nRICERCA", size=5)
    p.room((463, 2909, 899, 3169), "room", "LABORATORIO", at=(760, 3040), size=5)
    p.room((463, 2978, 600, 3169), "service", "LOCALE\nSTRUMENTI", size=4)

    # lato nord (x basse sulla pagina)
    p.room([(350, S(350)), (350, 652), (114, 652), (114, S(114))], "office", "SPAZI\nATENEO",
           at=(232, 545), size=4.6)
    p.room((114, 658, 350, 781), "office", "SPAZI\nATENEO", size=4.4)
    p.room((114, 787, 350, 911), "office", "SPAZI\nATENEO", size=4.4)
    p.room((114, 917, 350, 1170), "office", "SPAZI\nATENEO", size=5)
    p.room((114, 1176, 350, 1299), "service", "LOCALE\nTECNICO", size=4.4)
    p.room((114, 1305, 350, 1557), "office", "SPAZI\nATENEO", size=5)
    stair(p, (118, 1567, 270, 1764), n=12, direction="h")
    lifts(p, [(282, 1567, 350, 1678), (282, 1689, 350, 1764)], icon_at=(316, 1683))
    p.room((282, 1774, 350, 1840), "light", hatch=True)
    p.room([(114, 1870), (350, 1870), (350, 2190), (114, 2225)], "wc")
    p.lines([(114, 1996, 350, 1996), (114, 2124, 350, 2124)], style="wc")
    p.icon("wc", 232, 1933)
    p.icon("wc", 232, 2060)
    p.icon("wc", 232, 2165)
    p.room([(114, 2232), (350, 2200), (350, 2355), (114, 2355)], "office", "STUDIO",
           at=(232, 2290), size=4.4)
    p.room((114, 2359, 350, 2476), "office", "STUDIO", size=4.4)
    stair(p, (114, 2495, 270, 2720), n=12, direction="h")
    p.room((282, 2489, 350, 2618), "service")                 # ripostiglio
    lifts(p, [(282, 2629, 350, 2704)], icon_at=(316, 2666))
    p.room((290, 2714, 350, 2794), "light", hatch=True)
    p.room((114, 2805, 350, 2903), "wc")
    p.icon("wc", 232, 2854)
    p.room((114, 2910, 350, 3033), "office", "STUDIO", size=4.4)
    p.room((114, 3039, 350, 3169), "office", "STUDIO", size=4.4)

    p.text(407, 1000, "CORRIDOIO", "neutral", 5)
    p.text(407, 2950, "CORRIDOIO", "neutral", 5)
    return p


def epsilon_1() -> Plan:
    return done(_epsilon_1_traced())


# --- piano secondo -------------------------------------------------------------------------------

def _epsilon_2_traced() -> Plan:
    # pagina 4 del PDF ("Piano secondo"). Come al primo piano, la doppia facciata e la passerella
    # oltre il muro sud (x=880) restano fuori. Il muro inclinato ha un piccolo scalino al corridoio.
    p = Plan("Epsilon — Epsilon 2", "epsilon")
    N, Sd, E = 880, 87, 3210
    SN = _slant(817, 250, 2.92)                        # tratto verso le aule del muro inclinato
    SS = lambda x: 403 + (300 - x) * 0.34              # tratto verso gli uffici
    p.outline([(N, SN(N)), (N, E), (Sd, E), (Sd, SS(Sd)), (335, SS(335)), (335, 450),
               (441, 450), (441, SN(441))])                # rientro all'uscita del corridoio
    p.room((885, 2530, 955, 2625), "lift")                     # ascensore esterno (facciata sud)

    # lato sud: laboratori, ognuno col suo locale strumenti verso il corridoio
    n0, n1 = 441, 874
    p.room([(n1, SN(n1)), (n1, 816), (n0, 816), (n0, SN(n0))], "room", "LABORATORIO",
           at=(690, 560), size=5.6)
    labs = [(822, 1075, (832, 1000)), (1081, 1333, (1150, 1321)), (1340, 1592, (1350, 1516)),
            (1598, 1856, (1672, 1853))]
    for y0, y1, (b0, b1) in labs:
        p.room((n0, y0, n1, y1), "room", "LABORATORIO", at=(740, (y0 + y1) / 2), size=5)
        p.room((n0, b0, 578, b1), "service", "LOCALE\nSTRUMENTI", size=3.9)
    A = _band(850, 2040, 441, 2040 + 409 * 0.38)
    B = _band(850, 2262, 441, 2262 + 409 * 0.338)
    p.room([(n0, 1862), (n1, 1862), (n1, A(n1) - 6), (n0, A(n0) - 6)], "room", "LABORATORIO",
           at=(770, 1935), size=5)
    p.room([(n0, 1881), (578, 1881), (578, A(578) - 6), (n0, A(n0) - 6)], "service",
           "LOCALE\nSTRUMENTI", at=(510, 1990), size=3.9)
    _stair_hall(p, A, B, (580, n1), n0)
    p.room([(n1, B(n1) + 6), (n1, 2436), (n0, 2436), (n0, B(n0) + 6)], "service",
           "LOCALE\nSTRUMENTI", at=(800, 2360), size=3.9)
    p.room((n0, 2440, n1, 2938), "room", "LABORATORIO", size=6)
    p.room((n0, 2942, n1, 3204), "room", "LABORATORIO", size=5.6)

    # lato nord (x basse sulla pagina)
    s0, s1 = 93, 329
    p.room([(s1, SS(s1)), (s1, 557), (s0, 557), (s0, SS(s0))], "office", "STUDIO",
           at=(211, 500), size=4.4)
    walls = [561, 688, 818, 947, 1077, 1206, 1335, 1465, 1592]
    for i, (y0, y1) in enumerate(zip(walls[:-1], walls[1:])):
        if i == 6:
            p.room((s0, y0 + 3, s1, y1 - 3), "service", "LOCALE\nTECNICO", size=4.2)
        else:
            p.room((s0, y0 + 3, s1, y1 - 3), "office", "STUDIO", size=4.4)
    stair(p, (95, 1600, 245, 1850), n=12, direction="h")
    lifts(p, [(250, 1600, 335, 1685), (250, 1710, 335, 1795)], icon_at=(292, 1697))
    p.room((265, 1825, 329, 1895), "light", hatch=True)
    p.room((s0, 1903, s1, 2027), "office", "STUDIO", size=4.4)
    p.room([(s0, 2033), (s1, 2033), (s1, 2215), (210, 2255), (s0, 2255)], "wc")
    p.lines([(s0, 2160, 250, 2160)], style="wc")
    p.icon("wc", 211, 2095)
    p.icon("wc", 170, 2208)
    p.room([(s0, 2260), (210, 2260), (s1, 2222), (s1, 2385)], "office", "STUDIO",
           at=(211, 2325), size=4.4)
    p.room((s0, 2391, s1, 2507), "office", "STUDIO", size=4.4)
    stair(p, (95, 2520, 248, 2762), n=12, direction="h")
    p.room((252, 2520, 329, 2650), "service")                 # ripostiglio
    lifts(p, [(252, 2655, 329, 2760)], icon_at=(290, 2707))
    p.room((265, 2767, 329, 2825), "light", hatch=True)
    p.room((s0, 2830, s1, 2932), "wc")
    p.icon("wc", 211, 2881)
    p.room((s0, 2938, s1, 3066), "office", "STUDIO", size=4.4)
    p.room((s0, 3070, s1, 3204), "office", "STUDIO", size=4.4)

    p.text(385, 1000, "CORRIDOIO", "neutral", 5)
    p.text(385, 2950, "CORRIDOIO", "neutral", 5)
    return p


def epsilon_2() -> Plan:
    return done(_epsilon_2_traced())


# --- piano terzo ---------------------------------------------------------------------------------

def _epsilon_3_traced() -> Plan:
    # pagina 5 del PDF ("Piano terzo"). Muro sud a x=914 (oltre: doppia facciata e passerella).
    p = Plan("Epsilon — Epsilon 3", "epsilon")
    N, Sd, E = 914, 122, 3192
    SN = lambda x: 240 + (880 - x) * 0.34              # tratto verso le aule del muro inclinato
    SS = lambda x: 404 + (300 - x) * 0.34              # tratto verso gli uffici
    p.outline([(N, SN(N)), (N, E), (Sd, E), (Sd, SS(Sd)), (371, SS(371)), (371, 412),
               (471, 412), (471, SN(471))])                # rientro all'uscita del corridoio
    p.room((918, 2545, 985, 2650), "lift")                     # ascensore esterno (facciata sud)

    # lato sud: laboratori con i locali strumenti verso il corridoio
    n0, n1 = 477, 910
    p.room([(n1, SN(n1)), (n1, 540), (n0, 540), (n0, SN(n0))], "room", "LABORATORIO",
           at=(740, 420), size=5.6)
    p.room([(n0, SN(n0) + 6), (614, SN(614) + 6), (614, 474), (n0, 474)], "service",
           "LOCALE\nSTRUMENTI", at=(545, 430), size=3.8)
    labs = [(545, 798, (609, 791)), (804, 1057, (803, 991)), (1063, 1316, (1132, 1306)),
            (1322, 1575, (1330, 1500)), (1580, 1843, (1653, 1840))]
    for y0, y1, (b0, b1) in labs:
        p.room((n0, y0, n1, y1), "room", "LABORATORIO", at=(770, (y0 + y1) / 2), size=5)
        p.room((n0, b0, 614, b1), "service", "LOCALE\nSTRUMENTI", size=3.9)
    A = _band(850, 2045, 520, 2150)
    B = _band(850, 2232, 520, 2382)
    p.room([(n0, 1848), (n1, 1848), (n1, A(n1) - 6), (n0, A(n0) - 6)], "room", "LABORATORIO",
           at=(770, 1950), size=5)
    p.room([(n0, 1941), (614, 1941), (614, A(614) - 6), (n0, A(n0) - 6)], "service",
           "LOCALE\nSTRUMENTI", at=(545, 2030), size=3.9)
    _stair_hall(p, A, B, (614, n1), n0)
    p.room([(n1, B(n1) + 6), (n1, 2662), (n0, 2662), (n0, B(n0) + 6)], "office",
           "UFFICIO PERSONALE\nNON STRUTTURATO", at=(690, 2520), size=4)
    p.room((n0, 2667, n1, 2920), "office", "UFFICIO PERSONALE\nNON STRUTTURATO", size=4)
    # tre uffici del personale T.A. dietro un piccolo disimpegno
    p.room((751, 2985, n1, 3186), "office", "UFFICIO\n(PERSONALE T.A.)", size=4)
    p.room((605, 2985, 748, 3186), "office", "UFFICIO\n(PERSONALE T.A.)", size=4)
    p.room((n0, 2985, 600, 3186), "office", "UFFICIO\n(PERSONALE T.A.)", size=4)

    # lato nord (x basse sulla pagina)
    s0, s1 = 128, 365
    p.room([(s1, SS(s1)), (s1, 538), (s0, 538), (s0, SS(s0))], "office", "STUDIO",
           at=(246, 490), size=4.4)
    walls = [541, 671, 800, 930, 1059, 1189, 1318, 1448, 1576]
    for i, (y0, y1) in enumerate(zip(walls[:-1], walls[1:])):
        if i == 5:
            p.room((s0, y0 + 3, s1, y1 - 3), "service", "LOCALE\nTECNICO", size=4.2)
        else:
            p.room((s0, y0 + 3, s1, y1 - 3), "office", "STUDIO", size=4.4)
    stair(p, (130, 1590, 272, 1860), n=12, direction="h")
    lifts(p, [(285, 1584, 365, 1694), (285, 1705, 365, 1780)], icon_at=(325, 1700))
    p.room((300, 1791, 365, 1863), "light", hatch=True)
    p.room((s0, 1886, s1, 2010), "office", "STUDIO", size=4.4)
    p.room([(s0, 2016), (s1, 2016), (s1, 2205), (s0, 2240)], "wc")
    p.lines([(s0, 2143, s1, 2143)], style="wc")
    p.icon("wc", 246, 2080)
    p.icon("wc", 246, 2185)
    p.room([(s0, 2252), (s1, 2220), (s1, 2370), (s0, 2370)], "office", "STUDIO",
           at=(246, 2305), size=4.4)
    p.room((s0, 2375, s1, 2492), "office", "STUDIO", size=4.4)
    stair(p, (130, 2510, 272, 2775), n=12, direction="h")
    p.room((285, 2505, 365, 2634), "service")                 # ripostiglio
    lifts(p, [(285, 2645, 365, 2720)], icon_at=(325, 2682))
    p.room((300, 2731, 365, 2803), "light", hatch=True)
    p.room((s0, 2821, s1, 2919), "wc")
    p.icon("wc", 246, 2870)
    p.room((s0, 2926, s1, 3047), "office", "UFFICIO", size=4.4)
    p.room((s0, 3053, s1, 3186), "office", "UFFICIO", size=4.4)

    p.text(421, 1000, "CORRIDOIO", "neutral", 5)
    p.text(421, 2950, "CORRIDOIO", "neutral", 5)
    return p


def epsilon_3() -> Plan:
    return done(_epsilon_3_traced())


# --- piano interrato -----------------------------------------------------------------------------

def _epsilon_m1_traced() -> Plan:
    # pagina 1 del PDF ("Piano interrato"), nello stesso verso dei piani sopra. Semplificato: la
    # fila di magazzini e locali tecnici a sud, il corridoio, gli spogliatoi a est, l'autorimessa
    # e i due locali tecnici in testata ovest (sotto il muro inclinato della rampa). Restano fuori
    # l'intercapedine lungo il muro est e la rampa esterna.
    p = Plan("Epsilon — Epsilon -1", "epsilon")
    Y = lambda x: 2893 + (1050 - x) * 0.29             # muro inclinato in testata ovest
    p.outline([(1069, 285), (1069, Y(1069)), (490, Y(490)), (490, 3013), (263, 3013), (263, 2811),
               (141, 2811), (141, 285)])

    # autorimessa: tutto il grande spazio a nord
    p.room([(141, 285), (300, 285), (300, 680), (489, 680), (489, 870), (770, 870), (770, 2556),
            (557, 2556), (557, 2811), (141, 2811)], "light", "AUTORIMESSA", at=(450, 1700), size=9)

    # fila sud (x alte sulla pagina)
    n0, n1 = 835, 1052
    p.room((n0, 290, n1, 430), "light", "MAGAZZINO", at=(943, 365), size=4)
    p.room((890, 436, n1, 540), "light", "MAGAZZINO", size=4.2)
    stair(p, (900, 560, n1, 800), n=12, direction="h")
    p.room((840, 600, 895, 840), "service")                  # ripostiglio
    p.room((n0, 856, n1, 1080), "service", "LOCALE\nCISTERNE\nREFLUI", size=4.4)
    p.room((985, 1085, n1, 1180), "wc")
    p.icon("wc", 1018, 1132)
    p.room((n0, 1085, 980, 1230), "service", "SPOGLIATOIO\nPULIZIE", size=3.8)
    p.room((n0, 1235, n1, 1338), "light", "MAGAZZINO", at=(900, 1286), size=3.8)
    p.room((n0, 1345, n1, 1469), "light", "MAGAZZINO", at=(990, 1407), size=3.8)
    p.room((838, 1487, 894, 1544), "light", hatch=True)
    stair(p, (950, 1560, n1, 1770), n=12, direction="h")
    lifts(p, [(862, 1562, 937, 1637), (862, 1700, 937, 1768)], icon_at=(900, 1668))
    p.room((n0, 1787, n1, 1900), "light", "MAGAZZINO", size=4.2)
    p.room((905, 1907, n1, 2032), "light", "MAGAZZINO", size=4.2)
    p.room((n0, 1907, 900, 2032), "light", "DISIMPEGNO", size=3.8)
    p.room((n0, 2038, n1, 2161), "service", "IMPIANTI\nELETTRICI", size=4.2)
    p.room((n0, 2166, n1, 2291), "light", "MAGAZZINO", size=4.2)
    p.room((n0, 2297, n1, 2550), "service", "LOCALE\nAPPARECCHIATURE\nELETTRONICHE ED\nIMPIANTISTICHE\nSPECIALI",
           size=3.9)
    p.room((563, 2556, n1, 2805), "service")
    p.room((775, 2297, 830, 2380), "light", hatch=True)       # filtro in fondo al corridoio

    # spogliatoi a est
    p.room((489, 290, 742, 456), "relax", "SPOGLIATOIO\nSTUDENTI", size=4.4)
    p.room((565, 462, 742, 550), "wc")
    p.icon("wc", 653, 506)
    p.room((565, 605, 742, 680), "wc")
    p.icon("wc", 653, 642)
    p.room((489, 685, 742, 868), "relax", "SPOGLIATOIO\nSTUDENTI", size=4.4)
    p.room((306, 290, 489, 362), "wc")
    p.icon("wc", 397, 326)
    p.room((306, 368, 489, 497), "relax", "SPOGLIATOIO\nDOCENTI", size=4.2)
    p.room((400, 550, 489, 673), "wc")
    p.icon("wc", 444, 611)

    # testata ovest
    p.room([(830, 2815), (n1, 2815), (n1, Y(n1) - 6), (830, Y(830) - 6)], "service",
           "LOCALE\nSOCCORRITORE", at=(870, 2878), size=3.8)
    p.room([(495, 2815), (826, 2815), (826, Y(826) - 6), (495, Y(495) - 6)], "service",
           "LOCALE\nQUADRO\nGENERALE", at=(660, 2885), size=4)
    p.room((277, 2847, 377, 3008), "light", hatch=True)

    p.text(800, 1200, "CORRIDOIO", "neutral", 4.6)
    return p


def epsilon_m1() -> Plan:
    return done(_epsilon_m1_traced())
