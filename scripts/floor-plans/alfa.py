"""Alfa: coordinate prese dai piani di evacuazione (ritagli ingranditi delle foto)."""
from plans import Plan, arc, rect


def alfa_0() -> Plan:
    # Piano di emergenza ufficiale "Edificio Alfa – Piano terra" (2025, pag. 2), reso a 200 dpi,
    # girato in orizzontale e poi di 180° (3309x2339), così è nello stesso verso dei piani -1 e 1.
    # Vuoti sul piano -1 e gradinata dell'auditorium: correzioni di Simone (14/12).
    p = Plan("Alfa — piano 0", "alfa")
    p.under(rect(1260, 100, 2990, 705))                                 # schermatura in facciata
    p.outline([
        (1315, 190), (2865, 190), (2865, 715), (3030, 715), (3030, 900), (2700, 910),
        (2605, 925), (2605, 1110), (2390, 1158), (2350, 1150), (1872, 1335), (1872, 990),
        (1690, 995), (1680, 1012), (1625, 1250), (1460, 1215), (1435, 1022), (1285, 1032),
        (1085, 1060), (1085, 705), (1315, 705),
    ])
    # nucleo ovest: Acquario grande, disimpegno, scala con l'ascensore D.ASC4
    p.room([(1320, 195), (1548, 195), (1562, 440), (1320, 440)], "study", "ACQUARIO\nGRANDE", size=5)
    p.stairs((1345, 530, 1570, 690), n=10, direction="v")
    p.room((1420, 555, 1490, 630), "lift")
    p.icon("lift", 1455, 592, 5.5)
    # vuoto sul piano -1 tra il nucleo ovest e la scala principale
    p.room([(1562, 195), (1760, 195), (1760, 700), (1600, 700)], "light", "VUOTO", hatch=True, size=4)
    p.stairs((1765, 330, 1842, 700), n=14, direction="h")
    p.icon("stairs", 1803, 515)
    p.room((1850, 240, 1985, 450), "service", "SALA\nTRADUZIONI", size=3.8)
    p.room((1850, 450, 1985, 700), "service", "CABINA\nREGIA", size=3.8)
    # auditorium: gradinata che scende verso il palco, che è al piano -1
    p.room((1990, 240, 2665, 700), "room", "AUDITORIUM\n(GRADINATA)", at=(2330, 660), size=6.5)
    p.seats((2010, 290, 2650, 640), n=18, direction="v")
    p.room((2665, 240, 2850, 700), "light", "PALCO\n(PIANO -1)", hatch=True, size=4)
    p.room((1650, 706, 2470, 740), "light", hatch=True)                  # vuoto davanti all'auditorium
    # stecca: nucleo ovest con scala e due ascensori
    p.stairs((1090, 755, 1280, 1050), n=12, direction="v")
    p.icon("stairs", 1185, 900)
    p.room((1380, 745, 1645, 882), "service")                          # vano ascensori D.Asc1/2
    p.room((1390, 800, 1460, 875), "lift")
    p.room((1470, 800, 1540, 875), "lift")
    p.icon("lift", 1465, 838)
    p.room((1525, 890, 1615, 1008), "light", hatch=True)                 # filtro
    p.room([(1440, 1022), (1678, 1014), (1624, 1248), (1462, 1214)], "wc")
    p.icon("wc", 1515, 1090)
    p.icon("wc", 1600, 1110)
    # ingresso principale e front office
    p.text(2080, 850, "INGRESSO", "neutral", 7)
    p.icon("entrance", 1780, 1065, 6.5)
    p.room([(1872, 988), (2330, 942), (2350, 1150), (1872, 1332)], "help", "FRONT OFFICE",
           at=(2090, 1060), size=6)
    # nucleo est
    p.room((2475, 800, 2575, 920), "light", hatch=True)                  # filtro
    p.room((2490, 745, 2560, 790), "service")
    p.room((2590, 745, 2650, 790), "lift")
    p.icon("lift", 2620, 768, 5)
    p.room([(2372, 1010), (2600, 1002), (2600, 1110), (2392, 1155)], "wc")
    p.lines([(2470, 1006, 2470, 1135), (2470, 1070, 2600, 1065)], style="wc")
    p.icon("wc", 2420, 1050)
    p.icon("wc", 2540, 1040)
    p.stairs((2750, 745, 3020, 900), n=14, direction="v")
    p.icon("stairs", 2885, 822)
    return p


def alfa_m1() -> Plan:
    # Piano di emergenza ufficiale di Ca' Foscari, "Edificio Alfa – Piano interrato" (2025, pag. 1
    # del PDF delle planimetrie), reso a 200 dpi e girato in orizzontale (3309x2339): coordinate
    # in pixel di quell'immagine. Stesso verso dei cartelli dei piani -1 e 1.
    p = Plan("Alfa — piano -1", "alfa")

    def south(x):          # muro sud della parte est (foyer)
        return 1995 - (x - 1400) * 25 / 320

    # piazza interrata: spazio scoperto. La caffetteria è il locale subito a est del muro della
    # piazza (due porte sulla piazza), con i bagni che si aprono su di essa (Simone, 14/12)
    p.room([(955, 1000), (2000, 1000), (2000, 1466), (930, 1372), (925, 1205), (955, 1205)],
           "plaza", "PIAZZA", at=(1420, 1200), size=7)
    p.outline([
        (45, 990), (1200, 990), (1200, 1095), (955, 1100), (955, 1205), (925, 1205), (925, 1372),
        (2003, 1468), (2003, 1055), (2105, 1055), (2290, 1590), (2345, 1795), (2003, 1800),
        (2003, 1852),
        (1736, 1940), (1720, 1970), (1470, 2000), (1460, 2050), (1135, 2150), (665, 2300),
        (560, 2300), (470, 2260), (410, 2190), (385, 2075), (385, 1910), (330, 1850),
        (103, 1205), (100, 1140),
    ])
    # locali tecnici a nord
    p.room((50, 993, 265, 1203), "service", "CABINA\nELETTRICA", size=4.6)
    p.room((265, 993, 520, 1203), "service", "LOCALE\nTECNICO", size=4.6)
    p.room((520, 993, 800, 1203), "service", "LOCALE\nTECNICO", size=4.6)
    p.room((800, 993, 955, 1145), "service", "LOCALE\nTECNICO", size=4.2)
    p.room((960, 993, 1100, 1098), "service")
    p.stairs((1100, 993, 1200, 1092), n=8, direction="v")
    p.icon("stairs", 1150, 1042)
    # BAS: deposito, biblioteca, segreteria
    p.room([(103, 1205), (500, 1205), (540, 1540), (225, 1540)], "light", "DEPOSITO",
           at=(330, 1440), size=4.6)
    p.shelves((150, 1218, 425, 1288), n=2, direction="h")
    p.shelves((185, 1328, 465, 1412), n=2, direction="h")
    p.shelves((230, 1458, 505, 1532), n=2, direction="h")
    p.room([(500, 1205), (655, 1205), (705, 1600), (560, 1660)], "study", "BIBLIOTECA\nBAS",
           at=(600, 1470), size=5.4)
    p.room((650, 1600, 720, 1680), "light", hatch=True)                  # filtro biblioteca
    # ingresso della BAS dal foyer (il filtro è la porta)
    p.room((660, 1205, 925, 1330), "study", "INGRESSO\nBAS", at=(800, 1268), size=5)
    p.room((780, 1332, 845, 1378), "light", hatch=True)                  # filtro
    p.room([(225, 1545), (540, 1545), (560, 1700), (555, 1850), (330, 1850)], "service",
           "LOCALE\nTECNICO", at=(400, 1700), size=4.6)
    # nucleo con l'ascensore D.ASC4
    p.stairs((555, 1700, 720, 1870), n=10, direction="v")
    p.room((600, 1745, 665, 1800), "lift")
    p.icon("lift", 632, 1772, 5.5)
    # nucleo ovest: scala, due ascensori, cavedio
    p.stairs((385, 1910, 490, 2070), n=8, direction="h")
    p.icon("stairs", 437, 1990)
    p.room((545, 1850, 735, 1985), "service")                          # vano ascensori D.Asc1/2
    p.room((555, 1910, 610, 1970), "lift")
    p.room((615, 1910, 670, 1970), "lift")
    p.icon("lift", 612, 1940)
    p.room((600, 2070, 665, 2300), "light", hatch=True)                  # filtro verso l'uscita
    p.room([(400, 2075), (600, 2070), (600, 2300), (560, 2300), (470, 2260), (410, 2190)],
           "service", "LOCALE\nTECNICO", at=(505, 2160), size=4.4)
    # scala principale verso il piano terra
    p.stairs((800, 1600, 905, 1890), n=14, direction="h")
    p.icon("stairs", 852, 1745)
    # auditorium: blocco tecnico a ovest, sala, palco
    p.room((925, 1545, 1080, 1850), "service")
    p.lines([(925, 1620, 1080, 1620), (925, 1700, 1080, 1700), (925, 1780, 1080, 1780)])
    p.room((1080, 1545, 1480, 1850), "room", "AUDITORIUM\nDANILO MAINARDI", at=(1280, 1800), size=6)
    p.seats((1100, 1595, 1460, 1760), n=14, direction="v")
    p.room((1480, 1545, 1555, 1850), "room", "PALCO", size=4, vertical=True)
    p.room((1065, 1465, 1195, 1530), "service")
    p.room((1230, 1465, 1310, 1530), "service")
    p.room((1100, 1855, 1200, 1910), "service")
    p.room((1225, 1855, 1320, 1910), "service")
    p.room((1355, 1855, 1440, 1910), "service")
    p.text(1250, 1955, "FOYER", "neutral", 7)
    # aula studio e bagni a est
    p.room([(1662, 1434), (2000, 1465), (2000, 1704), (1716, 1752)], "study", "AULA STUDIO",
           at=(1850, 1560), size=5.2)
    p.tables([(1745, 1475, 1830, 1500), (1820, 1525, 1870, 1590), (1880, 1495, 1925, 1560),
              (1740, 1620, 1810, 1645), (1860, 1650, 1960, 1680)])
    p.room([(1716, 1756), (2000, 1708), (2000, 1790), (1726, 1808)], "wc")
    p.room([(1728, 1830), (2000, 1800), (2000, 1852), (1736, 1938)], "wc")
    p.room([(2005, 1058), (2103, 1058), (2287, 1588), (2005, 1588)], "food", "CAFFETTERIA",
           at=(2090, 1400), size=5.2)
    p.room((2050, 1058, 2100, 1110), "service")
    p.room([(2008, 1595), (2290, 1595), (2340, 1792), (2008, 1792)], "wc")
    p.icon("wc", 1860, 1772)
    p.icon("wc", 1880, 1850)
    p.icon("wc", 2120, 1695)
    # sala conferenze e guardaroba
    p.room([(665, 2080), (980, 2040), (1130, 2020), (1135, 2150), (665, 2300)], "room",
           "SALA CONFERENZE\nZANETTO", at=(880, 2210), size=5.2)
    p.seats((745, 2065, 1000, 2160), n=13, direction="v")
    p.room([(1135, 2015), (1470, 2002), (1460, 2050), (1135, 2150)], "service", "GUARDAROBA",
           at=(1270, 2060), size=4.4)
    return p


# --- Piani 1 e 2 ------------------------------------------------------------------------------
# Dai piani di emergenza ufficiali (2025): in alto il volume della biblioteca (BAS), in basso la
# "stecca" della torre Alfa con il lato sud obliquo.

def alfa_1() -> Plan:
    # Piano di emergenza ufficiale "Edificio Alfa – Piano primo" (2025, pag. 3), reso a 200 dpi e
    # girato in orizzontale (3309x2339). È lo stesso disegno del cartello fotografato al piano 1.
    p = Plan("Alfa — piano 1", "alfa")

    def south(x):
        return 1951 - 0.0998 * (x - 346)

    def bottom(x0, y0, x1):
        return [(x0, y0), (x1, y0), (x1, south(x1) - 8), (x0, south(x0) - 8)]

    p.under(rect(560, 935, 2380, 1595))                                  # schermatura in facciata
    p.outline([(666, 1030), (2365, 1030), (2365, 1595), (2452, 1595), (2452, south(2452)),
               (346, south(346)), (346, 1595), (666, 1595)])
    # volume BAS: biblioteca
    p.room((1250, 1035, 2240, 1592), "study", "SALA LETTURA · BIBLIOTECA", at=(1810, 1345), size=6.5)
    p.tables([(1319, 1153, 1372, 1237), (1442, 1137, 1500, 1300), (1574, 1137, 1626, 1300),
              (1705, 1137, 1763, 1300), (1837, 1137, 1889, 1300), (1968, 1137, 2021, 1300),
              (2100, 1137, 2147, 1300)])
    p.shelves((1837, 1380, 2153, 1585), n=5, direction="v")
    p.stairs((1521, 1305, 1605, 1395), n=6, direction="h")              # scala interna verso il 2
    p.icon("stairs", 1563, 1350, 5)
    p.room((1416, 1326, 1510, 1395), "service")                          # banco
    outer = arc(1515, 1622, 118, 200, 340)
    inner = arc(1515, 1622, 84, 340, 200)
    p.room(outer + inner, "help")
    p.text(1515, 1555, "INFO", "help", 4.4)
    p.room([(668, 1035), (870, 1035), (895, 1290), (668, 1290)], "office", "UFFICIO", size=4.6)
    p.room((910, 1058, 1240, 1270), "light", hatch=True)                # vuoti a tutta altezza
    p.room([(924, 1362), (1250, 1362), (1250, 1572), (956, 1572)], "light", hatch=True)
    p.stairs((700, 1395, 920, 1580), n=10, direction="h")               # D.Sc.c
    p.room((772, 1414, 845, 1488), "lift")
    p.icon("lift", 808, 1451, 5.5)
    p.stairs((2245, 1126, 2305, 1590), n=18, direction="h")             # D.Sc.d
    p.icon("stairs", 2275, 1358)
    # stecca Alfa
    p.stairs((362, 1600, 609, 1830), n=10, direction="h")               # D.Sc.a
    p.icon("stairs", 485, 1715)
    p.room((609, 1600, 677, 1746), "service")
    p.room((698, 1600, 972, 1756), "service")                            # vano ascensori D.Asc1/2
    p.room((704, 1683, 767, 1756), "lift")
    p.room((788, 1683, 856, 1756), "lift")
    p.icon("lift", 780, 1720)
    p.room(bottom(635, 1777, 772), "service")
    p.room(bottom(772, 1777, 919), "service")
    p.room((972, 1598, 1209, 1651), "service")
    p.room(bottom(972, 1653, 1209), "office", "LEARNING\nCENTER", size=4.4)
    p.room(bottom(1209, 1653, 1419), "office", "UFFICIO /\nLEARNING\nCENTER", size=4.2)
    p.room(bottom(1420, 1653, 1690), "office", "UFFICIO", size=4.6)
    p.room((1863, 1600, 1947, 1683), "wc")
    p.icon("wc", 1905, 1642, 5)
    p.room((1863, 1688, 1968, 1798), "light", hatch=True)              # filtro D.1.13
    p.room((1968, 1600, 2042, 1672), "lift")
    p.icon("lift", 2005, 1636, 5)
    p.stairs((2137, 1600, 2442, 1775), n=12, direction="v")             # D.Sc.b
    p.icon("stairs", 2290, 1688)
    return p


def alfa_2() -> Plan:
    # Piano di emergenza ufficiale "Edificio Alfa – Piano secondo" (2025, pag. 4), reso a 200 dpi,
    # girato in orizzontale e poi di 180° (3309x2339): stesso verso dei piani -1, 0 e 1.
    p = Plan("Alfa — piano 2", "alfa")

    def south(x):          # muro sud obliquo della stecca
        return 1366 - 0.0745 * (x - 800)

    p.under(rect(1005, 355, 2815, 1000))                                # schermatura in facciata
    p.outline([(1030, 375), (2790, 375), (2790, 1000), (2929, 1000), (2929, south(2929)),
               (792, south(792)), (792, 1000), (1030, 1000)])
    # biblioteca: sala lettura con il vuoto sulla scala interna
    p.room((1115, 465, 2665, 1000), "study", "SALA LETTURA · BIBLIOTECA", at=(1890, 505), size=6.5)
    p.tables([(1255, 507, 1313, 744), (1470, 507, 1523, 744),
              (2343, 576, 2385, 734), (2443, 576, 2485, 734), (2569, 576, 2617, 734)])
    p.shelves((1185, 560, 1640, 745), n=3, direction="v")
    p.shelves((2275, 786, 2606, 990), n=5, direction="v")
    p.room([(1700, 625), (2135, 575), (2170, 835), (1700, 835)], "light", "VUOTO", hatch=True, size=4)
    p.stairs((1705, 770, 2060, 835), n=12, direction="v")
    p.room((1650, 842, 2185, 998), "wc")
    p.lines([(1850, 842, 1850, 998), (2000, 842, 2000, 998), (1650, 890, 1850, 890),
             (2000, 890, 2185, 890)], style="wc")
    p.icon("wc", 1750, 945)
    p.icon("wc", 2095, 945)
    p.stairs((2690, 570, 2750, 998), n=18, direction="h")              # D.Sc.d
    p.icon("stairs", 2720, 785)
    p.stairs((1115, 830, 1390, 995), n=10, direction="v")              # D.Sc.c
    p.room((1215, 845, 1325, 925), "lift")
    p.icon("lift", 1270, 885, 5.5)
    # stecca
    p.stairs((830, 1030, 1035, south(1035) - 10), n=12, direction="h")  # D.Sc.a
    p.icon("stairs", 932, 1160)
    p.room((1044, 1027, 1107, 1206), "service")
    p.room((1120, 1008, 1395, 1205), "service")                        # vano ascensori D.Asc1/2
    p.room((1176, 1127, 1234, 1196), "lift")
    p.room((1249, 1127, 1307, 1196), "lift")
    p.icon("lift", 1242, 1162)
    p.room((1339, 1217, 1434, 1322), "light", hatch=True)              # filtro D.2.03
    p.room((1612, 1010, 1828, 1190), "study", "SALA\nSTUDIO", size=5)
    p.room((1832, 1010, 2010, 1175), "study", "SALA\nSTUDIO", size=5)
    p.room((2014, 1010, 2185, 1160), "study", "SALA\nSTUDIO", size=5)
    p.room((2189, 1010, 2300, 1132), "relax", "AREA\nRELAX", size=4.6)
    p.room((2310, 1010, 2380, 1118), "service")
    p.room((2322, 1122, 2406, 1248), "light", hatch=True)              # filtro D.2.06
    p.room((2417, 1027, 2512, 1122), "lift")
    p.icon("lift", 2464, 1074, 5.5)
    p.stairs((2617, 1017, 2900, 1225), n=14, direction="v")            # D.Sc.b
    p.icon("stairs", 2758, 1121)
    return p


# --- Piani 3–9 ---------------------------------------------------------------------------------
# Dai piani di emergenza ufficiali (2025, pag. 5–11), resi a 200 dpi e girati di 270° (3309x2339):
# stesso verso degli altri piani (blocco in alto, stecca in basso). I piani 3–6 hanno la stessa
# pianta: cambiano solo i codici dei locali. Le piantine non hanno luoghi, solo i locali.

def alfa_office(n: int) -> Plan:
    p = Plan(f"Alfa — piano {n}", "alfa")

    def south(x):
        return 1370 - 0.0876 * (x - 760)

    p.under(rect(1010, 340, 2780, 990))                                  # schermatura in facciata
    p.outline([(1110, 436), (2650, 436), (2650, 540), (2730, 540), (2730, 990), (2930, 990),
               (2930, south(2930)), (760, south(760)), (760, 990), (1110, 990)])
    c = f"D.{n}."
    for box, code in [((1116, 440, 1410, 730), "02"), ((1410, 440, 1580, 680), "06"),
                      ((1580, 440, 1830, 790), "03"), ((1830, 440, 2090, 790), "04"),
                      ((2090, 440, 2240, 680), "07"), ((2240, 440, 2648, 988), "05"),
                      ((1116, 730, 1480, 988), "01")]:
        p.room(box, "office", f"UFFICIO\n{c}{code}", size=4.4)
    p.room((1570, 820, 1810, 988), "wc")
    p.room((1810, 820, 1900, 988), "light", hatch=True)
    p.room((1900, 820, 2140, 988), "wc")
    p.icon("wc", 1690, 905)
    p.icon("wc", 2020, 905)
    p.stairs((2655, 545, 2725, 985), n=18, direction="h")              # D.Sc.d
    p.icon("stairs", 2690, 765)
    # stecca
    p.stairs((770, 1000, 1010, 1240), n=10, direction="h")             # D.Sc.a
    p.icon("stairs", 890, 1120)
    p.room((1010, 1000, 1110, 1160), "service")
    p.room((1140, 1000, 1410, 1185), "service")                        # vano ascensori D.Asc1/2
    p.room((1150, 1100, 1220, 1180), "lift")
    p.room((1240, 1100, 1310, 1180), "lift")
    p.icon("lift", 1230, 1140)
    p.room((1320, 1190, 1400, 1290), "light", hatch=True)              # filtro
    p.room((1415, 1000, 2300, 1200), "relax", "SPAZIO DI SOSTA", size=5.2)
    p.room((2310, 1000, 2380, 1080), "service")
    p.room((2410, 1010, 2490, 1080), "lift")
    p.icon("lift", 2450, 1045, 5)
    p.room((2310, 1100, 2410, 1210), "light", hatch=True)              # filtro
    p.stairs((2600, 1000, 2920, 1200), n=14, direction="v")            # D.Sc.b
    p.icon("stairs", 2760, 1100)
    return p


def alfa_7() -> Plan:
    p = Plan("Alfa — piano 7", "alfa")

    def south(x):
        return 1370 - 0.0933 * (x - 720)

    p.under(rect(1090, 330, 2790, 980))
    p.outline([(1180, 420), (2660, 420), (2660, 980), (2970, 980), (2970, south(2970)),
               (720, south(720)), (720, 980), (1180, 980)])
    # terrazza praticabile (scoperta) al centro del blocco
    p.room((1570, 550, 2290, 978), "plaza", "TERRAZZA", size=6)
    p.room((1190, 430, 1400, 548), "office", "SEGRETERIA", size=4.4)
    p.room((1190, 552, 1400, 698), "office", "DIREZIONE\nSEGRETERIA", size=4.2)
    p.room((1190, 702, 1480, 788), "office", "RAPPRESENTANTI\nSTUDENTI", size=4.2)
    p.room((1330, 792, 1480, 975), "wc")
    p.icon("wc", 1405, 885)
    p.text(1480, 490, "RICEVIMENTO STUDENTI", "neutral", 4.4)
    p.room((2360, 425, 2655, 628), "office", "SALA\nRIUNIONI", size=4.6)
    p.room((2450, 632, 2655, 798), "office", "PRESIDE", size=4.6)
    p.room((2450, 802, 2655, 975), "office", "SEGRETERIA", size=4.4)
    # stecca
    p.stairs((750, 990, 980, 1220), n=10, direction="h")
    p.icon("stairs", 865, 1105)
    p.room((980, 990, 1190, 1160), "service")
    p.room((1200, 990, 1480, 1155), "service")                         # vano ascensori
    p.room((1220, 1070, 1290, 1150), "lift")
    p.room((1310, 1070, 1380, 1150), "lift")
    p.icon("lift", 1300, 1110)
    p.room((1400, 1170, 1490, 1280), "light", hatch=True)
    p.text(1925, 1110, "BALLATOIO", "neutral", 5.5)
    p.room((2380, 1120, 2470, 1180), "light", hatch=True)
    p.room((2490, 1000, 2570, 1060), "lift")
    p.icon("lift", 2530, 1030, 5)
    p.stairs((2680, 990, 2960, 1180), n=14, direction="v")
    p.icon("stairs", 2820, 1085)
    return p


def alfa_8() -> Plan:
    p = Plan("Alfa — piano 8", "alfa")

    def south(x):
        return 1370 - 0.0815 * (x - 670)

    p.under(rect(1080, 330, 2780, 985))                                  # copertura del blocco
    p.text(1930, 700, "COPERTURA", "outside", 6)
    p.outline([(670, 990), (3000, 990), (3000, south(3000)), (670, south(670))])
    p.stairs((680, 995, 930, 1220), n=10, direction="h")
    p.icon("stairs", 805, 1105)
    p.room((930, 995, 1160, 1140), "service")
    p.room((1160, 995, 1440, 1175), "service")                         # vano ascensori
    p.room((1200, 1090, 1270, 1170), "lift")
    p.room((1280, 1090, 1350, 1170), "lift")
    p.icon("lift", 1275, 1130)
    p.room((970, 1180, 1410, 1285), "light", hatch=True)               # filtro
    p.room((1445, 995, 2995, south(2995) - 12), "service", "PIANO TECNICO IMPIANTI", size=5.2)
    return p


def alfa_9() -> Plan:
    p = Plan("Alfa — piano 9", "alfa")

    def south(x):
        return 1370 - 0.0818 * (x - 620)

    p.under(rect(1060, 330, 2760, 985))                                  # copertura del blocco
    p.text(1910, 700, "COPERTURA", "outside", 6)
    p.room([(1450, 990), (3000, 990), (3000, south(3000)), (1450, south(1450))], "plaza",
           "TERRAZZA", at=(2200, 1110), size=6)
    p.outline([(620, 975), (1450, 975), (1450, south(1450)), (620, south(620))])
    p.stairs((650, 990, 900, 1230), n=10, direction="h")
    p.icon("stairs", 775, 1110)
    p.room((900, 990, 1150, 1180), "service")
    p.room((1160, 990, 1420, 1165), "service")                         # vano ascensori
    p.room((1180, 1080, 1250, 1160), "lift")
    p.room((1260, 1080, 1340, 1160), "lift")
    p.icon("lift", 1260, 1120)
    return p
