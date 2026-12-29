"""Zeta.

- Zeta A (piano terra): pianta CAD del piano di evacuazione, con le correzioni di Simone (14/12).
- Zeta A 1, Zeta B, Zeta C: coordinate prese dal PDF ufficiale dei piani di emergenza
  (Edificio Zeta), pagine rasterizzate a 200 dpi (3309x2339 px): ogni funzione usa i pixel della
  sua pagina (pag. 2 = Zeta C, pag. 3 = Zeta A 1, pag. 4 = Zeta B). Nomi dei locali dai cartelli.
"""
from plans import Plan, arc, rect, rotated_180


# --- Zeta B ---------------------------------------------------------------------------------

B_OFFICES = [
    # lato nord del PDF (= lato sud sull'app, dopo il giro di 180°)
    ("Z.B02", [(1142, 918), (1338, 918), (1338, 978), (1290, 978), (1290, 1030), (1142, 1030)]), ("Z.B04", (1345, 918, 1488, 1030)),
    ("Z.B05", (1494, 918, 1640, 1030)), ("Z.B06", (1647, 918, 1792, 1030)),
    ("Z.B07", (1797, 918, 1945, 1030)),
    ("Z.B01", (1142, 1033, 1248, 1145)), ("Z.B03", (1345, 1033, 1488, 1145)),
    ("Z.B17", (1545, 1033, 1742, 1145)), ("Z.B08", (1797, 1033, 1945, 1145)),
    # lato sud del PDF
    ("Z.B12", (1347, 1380, 1488, 1488)), ("Z.B11", (1542, 1380, 1640, 1488)),
    ("Z.B10", (1647, 1380, 1742, 1488)), ("Z.B09", (1797, 1380, 1945, 1488)),
    ("Z.B13", (1347, 1494, 1490, 1595)), ("Z.B14", (1497, 1494, 1640, 1595)),
    ("Z.B15", (1647, 1494, 1790, 1595)), ("Z.B16", (1797, 1494, 1945, 1595)),
]

# centri delle stanze (pixel del PDF) per i luoghi del DB
B_PLACES = {
    "Aula A": (3005, 1070), "Aula B": (3005, 1450), "Aula C": (2552, 1450),
    "Aula D": (2705, 1070), "Break room": (2325, 1450), "Bathroom": (2198, 1500),
}


def zeta_b_pdf(markers=False) -> Plan:
    # pagina 4 del PDF ("Piano primo": Zeta B con la rotonda); nel verso del PDF
    p = Plan("Zeta — Zeta B (primo piano)", "zeta")
    # passerella e torre scale/ascensore che scendono a Zeta A
    p.under([(915, 1192), (1105, 1192), (1105, 1222), (1137, 1222), (1137, 1288), (1105, 1288),
             (1105, 1316), (915, 1316)])
    # scala esterna a sud della rotonda
    p.under([(2042, 1603), (2150, 1603), (2140, 1772), (2055, 1772)])
    p.under([(2055, 1772), (2098, 1772), (2010, 1868), (1962, 1842)])
    p.under([(2098, 1772), (2140, 1772), (2228, 1842), (2180, 1868)])
    p.outline(rect(1137, 908, 3160, 1600))
    p.ellipse(815, 1254, 108, 108)
    p.room((780, 1212, 855, 1305), "lift")
    p.stairs((728, 1178, 778, 1330), n=8, direction="h")
    p.icon("lift", 817, 1258, 5.5)
    p.icon("stairs", 753, 1254, 4.5)
    p.text(1010, 1360, "DA ZETA A", "outside", 4.2)

    # rotonda centrale (atrio)
    p.ellipse(2095, 1252, 228, 142, "hall")
    p.text(2095, 1300, "ATRIO", "neutral", 4.6)

    # ala con gli studi (ovest sul PDF)
    for name, box in B_OFFICES:
        p.room(box, "office", name, size=4.0, at=(1205, 974) if name == "Z.B02" else None)
    p.room((1142, 1380, 1340, 1595), "office", "SALA\nRIUNIONI B", size=4.2)
    # scaletta verso la zona soppalcata
    p.stairs((1292, 982, 1336, 1145), n=8, direction="h")
    # laboratori a nord della rotonda
    p.room([(1952, 918), (2095, 918), (2095, 1080), (2040, 1080), (2040, 1143), (1952, 1143)],
           "room", "LAB\nACADIA", at=(2010, 1010), size=4.4)
    p.room([(2100, 918), (2245, 918), (2245, 1140), (2165, 1140), (2165, 1080), (2100, 1080)],
           "room", "LAB\nKIIS", at=(2178, 1010), size=4.4)
    # bagni a sud della rotonda, ai lati della scala esterna
    p.room((1952, 1400, 2043, 1595), "wc")
    p.room((2152, 1400, 2243, 1595), "wc")
    p.icon("wc", 1997, 1500)
    p.icon("wc", 2198, 1500)

    # ala con le aule (est sul PDF)
    p.room((2252, 918, 2395, 1140), "office")
    p.room((2402, 918, 2550, 1140), "office")
    p.room((2555, 918, 2855, 1218), "room", "AULA D")
    p.room((2862, 918, 3150, 1218), "room", "AULA A")
    p.room((2260, 1300, 2398, 1595), "relax", "SALA\nRISTORO", size=4.4)
    p.room((2405, 1300, 2700, 1595), "room", "AULA C")
    p.room((2706, 1300, 2855, 1595), "office")
    p.room((2862, 1300, 3150, 1595), "room", "AULA B")

    # zona soppalcata (Z.B18): sul PDF disegnata a parte, con la sua scala
    p.room([(1163, 512), (1355, 512), (1355, 600), (1316, 600), (1316, 630), (1268, 630),
            (1268, 742), (1163, 742)], "office", "ZONA\nSOPPALCATA\nZ.B18", at=(1240, 570), size=4.0)
    p.stairs((1318, 602, 1355, 745), n=7, direction="h")
    if markers:
        for name, (x, y) in B_PLACES.items():
            p.text(x, y, "@" + name, "neutral", 1)
    return p


def zeta_b(markers=False) -> Plan:
    # girata di 180°: lo stesso verso del cartello (aule a ovest, torre scale a est)
    return rotated_180(zeta_b_pdf(markers), "Zeta — Zeta B (primo piano)")


def zeta_a(horizontal: bool = False) -> Plan:
    """horizontal=True: posizioni dei testi pensate per la versione ruotata (rotated_cw)."""
    # Pianta CAD "Piano terra" (piano di evacuazione allegato al piano operativo del concorso
    # del 21/12/2021, pag. 26, catturata a 1138x1064). Nomi dei locali dal cartello in Zeta A.
    p = Plan("Zeta — Zeta A (piano terra)", "zeta")
    # corpo principale + corridoio est + blocco sud con l'ingresso
    p.outline(arc(487, 232, 26, 128, 412) + [
        (503, 372), (540, 363), (575, 359), (610, 363), (650, 372), (670, 372),
        (670, 786), (746, 786), (746, 933), (808, 933), (808, 1004),
    ] + arc(693, 970, 48, 45, 135) + [
        (576, 1004), (576, 933), (648, 933), (648, 645), (471, 645),
    ])
    # torre scale verso il primo piano (Zeta B)
    p.icon("stairs", 487, 232)
    p.text(487, 305, "PRIMO PIANO", "outside", 4.2, vertical=True)
    # verso Zeta C (porta sul portico ovest)
    p.under(rect(447, 402, 471, 420))
    p.text(440, 380, "ZETA C", "outside", 4.2) if horizontal else p.text(432, 392, "ZETA C", "outside", 4.2)

    # laboratori sotto la volta
    p.room([(505, 374), (540, 365), (575, 361), (610, 365), (648, 374), (648, 409), (505, 409)],
           "room", "LABORATORIO\nINFORMATICO 5", at=(576, 391))
    p.room((505, 411, 560, 466), "room", "LAB.\nINFORMATICO 3", size=4.4)
    p.room((562, 411, 589, 466), "light", hatch=True)
    p.room((591, 411, 648, 466), "office", "UFFICIO TECNICI\nINFORMATICI", size=4.2)
    # bagni al centro
    p.room((519, 495, 557, 526), "wc")
    p.room((557, 495, 594, 526), "light", hatch=True)
    p.room((594, 495, 632, 526), "wc")
    p.icon("wc", 538, 511)
    p.icon("wc", 613, 511)
    # aule
    p.room((473, 528, 501, 643), "room", "AULA 8", vertical=True)
    p.room((505, 528, 574, 643), "room", "AULA 2")
    p.room((577, 528, 646, 643), "room", "AULA 1")
    # blocco sud
    p.room((669, 806, 717, 930), "study", "AULE\nSTUDIO", size=4.6)
    p.room((669, 932, 717, 952), "wc")
    p.icon("wc", 693, 942, 5)
    p.room((578, 936, 601, 1002), "office", "Z.A02", size=4.0)
    p.room((601, 936, 625, 1002), "office", "Z.A01", size=4.0)
    p.stairs((627, 960, 647, 1002), n=6, direction="h")
    # caffetteria (ala est dell'ingresso) e area fumatori davanti
    if horizontal:
        p.room((737, 936, 806, 1002), "food", "CAFFET-\nTERIA", at=(760, 969), size=4.4)
        p.icon("cup", 790, 969, 5.5)
    else:
        p.room((737, 936, 806, 1002), "food", "CAFFETTERIA", at=(771, 955), size=4.4)
        p.icon("cup", 771, 982, 5.5)
    p.room((750, 906, 806, 931), "garden")
    p.icon("smoking", 778, 918, 5)
    # ingresso principale (sud)
    p.icon("entrance", 693, 1045)
    p.text(663, 1040, "INGRESSO", "outside", 4.2) if horizontal else p.text(693, 1030, "INGRESSO", "outside", 4.2)

    # SPPR: corpo a sé, ingresso da nord
    p.room((650, 212, 722, 335), "office", "UFFICIO\nPREVENZIONE\nE PROTEZIONE\nRISCHI (SPPR)", size=4.0)
    p.icon("entrance-down", 686, 196, 5)
    p.room((765, 365, 835, 475), "garden", "GIARDINO\nSTUDIO", size=4.6)
    return p


def zeta_a1() -> Plan:
    # pagina 3 del PDF ("Piano primo", la manica stretta di Zeta A sopra le aule)
    p = Plan("Zeta — Zeta A, primo piano", "zeta")
    p.outline(rect(805, 957, 3168, 1428))
    # bagni: dietro il muro curvo, aperti verso il corridoio
    curve = [(1075, 1152), (1110, 1140), (1150, 1114), (1190, 1080), (1230, 1053), (1270, 1040), (1305, 1037)]
    p.room([(830, 984), (1305, 984)] + curve[::-1] + [(830, 1152)], "wc")
    p.lines([(830, 1066, 1078, 1066), (940, 984, 940, 1012), (1075, 984, 1075, 1012),
             (940, 1122, 940, 1152), (1075, 1122, 1075, 1152)], style="wc")
    p.icon("wc", 960, 1110)
    p.room([(830, 1158)] + [(x, y + 6) for x, y in curve] + [(1305, 1043), (1305, 1402), (830, 1402)],
           "office", "SALA RIUNIONI A", at=(1060, 1290))
    # scala verso il piano terra di Zeta A
    p.room((1327, 1147, 1541, 1402), "service")
    p.stairs((1332, 1150, 1405, 1375), n=10, direction="h")
    p.stairs((1462, 1150, 1537, 1375), n=10, direction="h")
    p.icon("stairs", 1434, 1262)
    # studi Z.A11–Z.A17, lato sud
    xs = [1558, 1745, 1948, 2138, 2340, 2572, 2778, 2968]
    for i, n in enumerate(["Z.A11", "Z.A12", "Z.A13", "Z.A14", "Z.A15", "Z.A16", "Z.A17"]):
        p.room((xs[i], 1103, xs[i + 1] - 10, 1402), "office", n, vertical=True)
    return p


def zeta_c() -> Plan:
    # pagina 2 del PDF ("Piano terra C"); stesso verso del cartello (laboratori a nord)
    p = Plan("Zeta — Zeta C (piano rialzato)", "zeta")
    # ballatoio a nord con le due scale, portico a nord-est con la sua scala
    p.under(rect(925, 600, 1680, 697))
    p.stairs((928, 605, 1048, 680), n=8, direction="v")
    p.stairs((1452, 605, 1582, 680), n=8, direction="v")
    p.under(rect(1765, 690, 2800, 838))
    p.stairs((2800, 682, 2890, 845), n=8, direction="v")
    # marciapiede rialzato a sud, con l'ingresso e la scala verso Zeta A
    p.under(rect(995, 2005, 2795, 2170))
    p.stairs((2795, 2010, 2892, 2168), n=8, direction="h")
    p.icon("entrance", 1900, 2060, 5.5)
    p.text(1900, 2125, "INGRESSO ZETA C", "outside", 4.6)
    p.text(2843, 2205, "DA ZETA A", "outside", 4.2)

    p.outline([(995, 697), (1765, 697), (1765, 838), (2868, 838), (2868, 2005), (995, 2005)])
    # corridoio nord (loggia) dietro ai primi tre laboratori
    p.lines([(1002, 845, 1755, 845), (1249, 700, 1249, 845), (1490, 700, 1490, 845)])

    # laboratori (nomi dal cartello)
    p.room((1002, 848, 1238, 1180), "room", "LABORATORIO\nECOTOSSICOLOGIA", size=4.4)
    p.room((1260, 848, 1480, 1180), "room", "LABORATORIO\nZOOLOGIA", size=4.4)
    p.room((1500, 850, 1755, 1180), "room", "LABORATORIO\nECOLOGIA\nANIMALE", size=4.4)
    # disimpegni fra i primi tre laboratori e il corridoio
    for x0, x1 in [(1002, 1238), (1260, 1480), (1500, 1755)]:
        p.room((x0, 1186, x1, 1265), "light")
    p.room([(1775, 850), (1938, 850), (1938, 968), (2032, 968), (2032, 1265), (1775, 1265)],
           "room", "LABORATORIO\nECOLOGIA\nMARINA", at=(1900, 1110), size=4.4)
    p.room((1943, 850, 2077, 962), "light")
    p.room([(2082, 850), (2275, 850), (2275, 1265), (2042, 1265), (2042, 968), (2082, 968)],
           "room", "LABORATORIO\nECOLOGIA\nVEGETALE", at=(2160, 1110), size=4.4)
    # blocco a nord-est: sala riunioni e studi
    p.room((2382, 850, 2515, 975), "light", hatch=True)
    p.room((2382, 980, 2515, 1262), "office", "SALA\nRIUNIONI", size=4.0)
    p.room((2542, 850, 2780, 1042), "office")
    p.room((2787, 850, 2860, 1042), "light", hatch=True)
    p.room((2542, 1050, 2860, 1243), "office")
    p.room((2542, 1255, 2850, 1425), "office")

    # fascia centrale
    p.room((1002, 1388, 1132, 1630), "wc")
    p.icon("wc", 1067, 1509)
    p.room((1142, 1372, 1395, 1630), "room", "CAMERE\nCLIMATICHE", size=4.4)
    p.room((1402, 1375, 1612, 1625), "room", "HERBARIUM", size=4.4)
    p.room((1620, 1372, 1758, 1630), "room", "SALA\nCOLLEZIONI", size=4.2)
    p.room((1870, 1372, 2000, 1632), "relax", "SALA\nD'ATTESA", size=4.2)
    p.room((2010, 1372, 2182, 1632), "wc")
    p.room([(2190, 1372), (2292, 1372), (2292, 1460), (2430, 1460), (2430, 1600), (2190, 1600)], "wc")
    p.icon("wc", 2096, 1502)
    p.icon("wc", 2290, 1530)
    p.room((2298, 1372, 2392, 1455), "office")
    p.room((2437, 1437, 2685, 1595), "office")
    p.room((2697, 1437, 2850, 1635), "office")

    # studi a sud (Z.C..) e laboratorio didattico
    xs = [(1002, 1135, "Z.C28"), (1145, 1270, "Z.C27"), (1280, 1415, "Z.C26"),
          (1425, 1560, "Z.C25"), (1570, 1700, "Z.C24"), (1710, 1837, "Z.C23")]
    for x0, x1, n in xs:
        p.room((x0, 1722, x1, 2000), "office", n, vertical=True, size=4.2)
    p.room((1952, 1722, 2275, 2000), "office", "Z.C22", size=4.2)
    p.room((2292, 1645, 2858, 1998), "room", "LABORATORIO\nDIDATTICO BIO-ECO", size=4.4)
    return p
