"""Beta: coordinate prese dal PDF dei piani di evacuazione dell'Edificio Beta (Campus Scientifico),
pagine rasterizzate a 200 dpi (3309x2339 px): ogni funzione usa i pixel della sua pagina.

Verso: quello del piano terra (pagina 2), con la facciata lunga e dritta in alto e il lato
inclinato a ovest (a sinistra), come la planimetria con il nord in alto.
- I piani 1, 2 e 3 (pagine 3–5) sul PDF sono disegnati ruotati di 180° (anche la planimetria ha
  il nord in basso): li tracciamo così come sono e li giriamo con rotated_180.
- Il piano interrato (pagina 1) è disegnato in verticale: lo tracciamo così e lo giriamo di 90° in
  senso orario con rotated_cw (gli ascensori C.Asc2 / C.Asc1 e la scala C.Sc1 tornano al loro
  posto rispetto al piano terra).
"""
from plans import Plan, rotated_180, rotated_cw


def lifts_pair(p, a, b):
    """Due ascensori (riquadri a e b) con un'icona fra i due."""
    p.room(a, "lift")
    p.room(b, "lift")
    p.icon("lift", (a[0] + b[2]) / 2, (a[1] + b[3]) / 2, 5.5)


# --- piano terra ---------------------------------------------------------------------------

def beta_0() -> Plan:
    # pagina 2 del PDF ("Piano terra")
    p = Plan("Beta — Beta 0", "beta")

    def slant(y):                       # muro esterno inclinato dell'ala ovest
        return 600 - (y - 1082) * 195 / 638

    p.outline([(600, 1082), (690, 1082), (690, 1143), (2365, 1143), (2365, 1105), (2455, 1105),
               (2455, 1675), (2545, 1675), (2545, 1900), (228, 1900), (296, 1722), (slant(1722), 1722)])

    # ala ovest inclinata: due laboratori stretti, la scala C.Sc3 e il filtro
    p.room([(slant(1150), 1150), (655, 1150), (655, 1525), (slant(1525), 1525)], "room",
           "LABORATORIO\nCOLabD4B", at=(575, 1400), size=4)
    p.room([(slant(1532), 1532), (655, 1532), (655, 1728), (slant(1728), 1728)], "room",
           "LABORATORIO\nCOLabD4A", at=(545, 1650), size=4)
    p.room((552, 1732, 650, 1895), "light", hatch=True)              # filtro
    p.stairs((355, 1815, 445, 1875), n=8, direction="v")             # scala C.Sc3
    p.icon("stairs", 400, 1780, 6.5)

    # laboratorio grande COLabD4
    p.room((660, 1143, 1065, 1900), "room",
           "DIDATTICA-CHIMICA\nANALITICA\nLABORATORIO\nCOLabD4", at=(862, 1515), size=5.2)

    # scala C.Sc2 e deposito C.0.07
    p.room((1070, 1230, 1195, 1530), "light")
    p.stairs((1078, 1240, 1188, 1380), n=8, direction="h")
    p.icon("stairs", 1133, 1455, 6.5)
    p.room((1095, 1640, 1180, 1900), "service", "DEPOSITO\nC.0.07", size=3.8, vertical=True)

    # blocco bagni, con il muro curvo verso la scala principale
    p.room([(1240, 1290), (1300, 1295), (1350, 1308), (1400, 1330), (1450, 1352), (1500, 1366),
            (1570, 1375), (1570, 1640), (1240, 1640)], "wc")
    p.lines([(1240, 1455, 1460, 1455), (1460, 1372, 1460, 1530), (1240, 1530, 1570, 1530)],
            style="wc")
    p.icon("wc", 1340, 1385)
    p.icon("wc", 1515, 1450)
    p.icon("wc", 1400, 1590)

    # aula COLabD3
    p.room((1180, 1640, 1615, 1900), "room", "DIDATTICA-GEO\nMINERALOGIA\nAULA COLabD3",
           at=(1400, 1790), size=5.2)

    # scala principale e ascensori
    p.stairs((1465, 1292, 1785, 1368), n=24, direction="v")
    p.stairs((1625, 1372, 1785, 1520), n=10, direction="h")
    p.icon("stairs", 1600, 1445, 6.5)
    p.room((1660, 1615, 1770, 1670), "service")
    lifts_pair(p, (1700, 1535, 1770, 1612), (1700, 1675, 1770, 1752))

    # atrio e ingresso
    p.text(1855, 1450, "ATRIO\nC.0.04", "neutral", 6)
    p.icon("entrance-down", 1820, 1185, 6.5)

    # parte est: laboratorio COLabD1, vano strumentazioni, aula COLabD2, montacarichi
    p.room((1925, 1235, 2455, 1530), "room",
           "DIDATTICA-CHIMICA\nFISICA\nLABORATORIO\nCOLabD1", at=(2190, 1380), size=5.2)
    p.room((2085, 1530, 2455, 1665), "service", "VANO\nSTRUMENTAZIONI\nSTR1", size=4.4)
    p.room([(1925, 1665), (2455, 1665), (2455, 1675), (2545, 1675), (2545, 1900), (1925, 1900)],
           "room", "DIDATTICA-FISICA\nAULA COLabD2", at=(2235, 1790), size=5.4)
    p.room((2370, 1110, 2450, 1195), "lift")                          # montacarichi
    return p


# --- piani superiori (sul PDF ruotati di 180°) --------------------------------------------------

def _slant(x_top, y_top, x_bot, y_bot):
    """Muro inclinato a est (sul PDF), come funzione x(y)."""
    return lambda y: x_top + (y - y_top) * (x_bot - x_top) / (y_bot - y_top)


def _shell(p, left, top, bot, s, walk_x, walk_bot, outer, lift, ext_stair, l_tecnico, xt=None):
    """Guscio dei piani 1–3: interno, ballatoio esterno (a sud e a ovest sul PDF), montacarichi,
    scala esterna, locale tecnico nell'angolo."""
    lx0, ly0, lx1, ly1 = lift
    tx0, ty0, tx1, ty1 = l_tecnico
    xt = s(top) if xt is None else xt      # angolo in alto a est (il muro ha un piccolo gomito)
    p.under([(walk_x, ty1), (left, ty1), (left, ly0), (left, bot), (s(bot), bot), (s(top + 180), top + 180), (xt, top),
             (outer(top), top), (outer(walk_bot), walk_bot), (walk_x, walk_bot)])
    p.stairs(ext_stair, n=18, direction="h")
    p.outline([(tx0, top), (xt, top), (s(top + 180), top + 180), (s(bot), bot), (lx1, bot), (lx1, ly1), (lx0, ly1),
               (lx0, ty1), (tx0, ty1)])
    p.room((lx0 + 5, ly0 + 5, lx1 - 5, ly1 - 5), "lift")               # montacarichi
    p.room((tx0 + 5, ty0 + 5, tx1, ty1 - 5), "service")


def beta_1() -> Plan:
    p = _beta_1_traced()
    return rotated_180(p, p.title)


def _beta_1_traced() -> Plan:
    # pagina 3 del PDF ("Piano primo"), disegnata ruotata di 180° rispetto al piano terra
    p = Plan("Beta — Beta 1", "beta")
    s = _slant(2725, 1058, 2378, 1815)
    _shell(p, 500, 1060, 1812, s, walk_x=412, walk_bot=1935,
           outer=_slant(2738, 1050, 2405, 1935), lift=(500, 1760, 595, 1855),
           ext_stair=(350, 1405, 400, 1840), l_tecnico=(412, 1060, 500, 1275))

    # laboratorio C1LabD1 e guardaroba / deposito C.1.03
    p.room([(505, 1065), (965, 1065), (965, 1812), (595, 1812), (595, 1760), (505, 1760)], "room",
           "DIDATTICA-ORGANICA\nLABORATORIO\nC1LabD1", at=(735, 1440), size=5.4)
    p.room((970, 1200, 1085, 1720), "service", "GUARDAROBA / DEPOSITO\nC.1.03", size=4.4,
           vertical=True)
    p.text(1135, 1470, "CORRIDOIO", "neutral", 4.2, vertical=True)

    # ascensori, cavedio, scale
    lifts_pair(p, (1190, 1210, 1255, 1275), (1190, 1350, 1255, 1440))
    p.room((1190, 1295, 1290, 1345), "service")
    p.stairs((1190, 1445, 1295, 1518), n=6, direction="v")             # scala C.Sc1
    p.stairs((1300, 1200, 1375, 1630), n=16, direction="h")
    p.icon("stairs", 1338, 1415, 6.5)
    p.stairs((1495, 1200, 1550, 1430), n=10, direction="h")            # scala C.Sc2
    p.icon("stairs", 1522, 1315, 6)

    # bagni C.1.07
    p.room((1185, 1520, 1365, 1812), "wc")
    p.lines([(1270, 1520, 1270, 1812), (1185, 1630, 1270, 1630), (1185, 1720, 1270, 1720)],
            style="wc")
    p.icon("wc", 1228, 1675)
    p.icon("wc", 1318, 1665)

    # laboratori C1LabD2, C1LabD3, C1LabD4 e vani strumentazioni
    p.room([(1550, 1200), (1800, 1200), (1800, 1812), (1375, 1812), (1375, 1635), (1550, 1635)],
           "room", "DIDATTICA-CHIMICA\nINDUSTRIALE\nLABORATORIO\nC1LabD2", at=(1675, 1520), size=4.8)
    p.room([(1805, 1200), (1900, 1200), (1900, 1350), (2080, 1350), (2080, 1812), (1805, 1812)],
           "room", "DIDATTICA-ECO BIO\nLABORATORIO\nC1LabD3", at=(1942, 1560), size=4.8)
    p.room((1905, 1200, 1995, 1345), "service", "VANO STRUMEN-\nTAZIONI\nC1STR1", size=3.8,
           vertical=True)
    p.room((2000, 1200, 2080, 1345), "service", "VANO STRUMEN-\nTAZIONI\nC1STR2", size=3.8,
           vertical=True)
    p.room((2200, 1200, 2300, 1330), "service", "LOCALE\nSUPPORTO\nC1STR3", size=3.8)
    p.room([(2085, 1335), (2300, 1335), (2300, 1275), (s(1275), 1275), (s(1812), 1812),
            (2085, 1812)], "room", "DIDATTICA-CHIMICA\nGENERALE INORG.\nLABORATORIO\nC1LabD4",
           at=(2240, 1560), size=4.8)

    # filtro e scala est
    p.room((2310, 1070, 2375, 1225), "light", hatch=True)              # filtro C.1.11
    p.stairs((2450, 1080, 2640, 1225), n=14, direction="v")
    p.icon("stairs", 2545, 1152, 6.5)
    p.text(1900, 1130, "CORRIDOIO", "neutral", 5)
    return p


def beta_2() -> Plan:
    p = _beta_2_traced()
    return rotated_180(p, p.title)


def _beta_2_traced() -> Plan:
    # pagina 4 del PDF ("Piano secondo"), disegnata ruotata di 180° rispetto al piano terra
    p = Plan("Beta — Beta 2", "beta")
    s = _slant(2682, 1058, 2300, 1812)
    _shell(p, 425, 1058, 1812, s, walk_x=342, walk_bot=1945,
           outer=_slant(2662, 1050, 2330, 1935), lift=(425, 1770, 520, 1860),
           ext_stair=(255, 1405, 335, 1835), l_tecnico=(342, 1058, 425, 1270), xt=2655)
    p.text(384, 1165, "L.TECNICO", "neutral", 3.8, vertical=True)

    # parte ovest (sul PDF): vani strumentazioni e laboratori R2, R3, R4
    p.room((430, 1062, 700, 1198), "service", "VANO STRUMENTAZIONI\nC2STR2", size=4.4)
    p.room((430, 1202, 700, 1330), "service", "VANO STRUMENTAZIONI\nC2STR1", size=4.4)
    p.room((705, 1062, 1000, 1330), "room", "LABORATORIO C2LabR2\nCATALISI OMOGENEA", size=4.6)
    p.room([(430, 1435), (680, 1435), (680, 1812), (520, 1812), (520, 1770), (430, 1770)], "room",
           "LABORATORIO\nC2LabR3\nCATALISI\nINDUSTRIALE", at=(555, 1600), size=4.6)
    p.room((685, 1435, 1000, 1812), "room", "LABORATORIO\nC2LabR4\nGREEN ORGANIC\nSYNTHESIS",
           at=(842, 1620), size=4.8)
    p.text(1050, 1600, "CORRIDOIO", "neutral", 4.2, vertical=True)

    # ascensori, cavedio, scale, bagni C.2.07
    lifts_pair(p, (1115, 1210, 1210, 1285), (1115, 1350, 1210, 1415))
    p.room((1115, 1295, 1210, 1345), "service")                        # cavedio tecnico
    p.stairs((1220, 1198, 1295, 1515), n=14, direction="h")
    p.icon("stairs", 1258, 1360, 6.5)
    p.stairs((1115, 1422, 1215, 1515), n=6, direction="v")             # scala C.Sc1
    p.room((1100, 1520, 1285, 1812), "wc")
    p.lines([(1190, 1520, 1190, 1812), (1100, 1640, 1190, 1640), (1100, 1720, 1190, 1720)],
            style="wc")
    p.icon("wc", 1145, 1680)
    p.icon("wc", 1238, 1665)

    # laboratori R5, R6, R7–R8 e vani strumentazioni
    p.room((1420, 1200, 1525, 1425), "service", "VANO\nSTRUMEN-\nTAZIONI", size=4)
    p.room([(1310, 1430), (1525, 1430), (1525, 1812), (1310, 1812)], "room",
           "LABORATORIO\nC2LabR5\nCHIMICA\nORGANICA\nINDUSTRIALE", at=(1418, 1640), size=4.4)
    p.room([(1535, 1200), (1725, 1200), (1725, 1330), (1700, 1330), (1700, 1478), (1870, 1478),
            (1870, 1812), (1535, 1812)], "room", "LABORATORIO\nC2LabR6\nCATALISI\nETEROGENEA",
           at=(1680, 1640), size=4.6)
    p.room((1728, 1200, 1910, 1328), "service", "VANO\nSTRUMENTAZIONI\nC2STR3", size=3.8)
    p.room((1703, 1333, 1910, 1475), "service", "VANO\nSTRUMENTAZIONI\nC2STR4", size=4)
    p.room([(1915, 1210), (2190, 1210), (2190, 1812), (1875, 1812), (1875, 1478), (1915, 1478)],
           "room", "CHIMICA INDUSTRIALE\nLABORATORI\nC2LabR7 - C2LabR8", at=(2030, 1560), size=4.4)
    p.room([(2195, 1240), (s(1240), 1240), (s(1812), 1812), (2195, 1812)], "room",
           "LABORATORIO", at=(2290, 1420), size=4.6)

    # filtro e scala est
    p.room((2235, 1070, 2295, 1225), "light", hatch=True)              # filtro
    p.stairs((2375, 1080, 2575, 1225), n=14, direction="v")
    p.icon("stairs", 2475, 1152, 6.5)
    p.text(1600, 1130, "CORRIDOIO", "neutral", 5)
    return p


def beta_3() -> Plan:
    p = _beta_3_traced()
    return rotated_180(p, p.title)


def _beta_3_traced() -> Plan:
    # pagina 5 del PDF ("Piano terzo"), disegnata ruotata di 180° rispetto al piano terra
    p = Plan("Beta — Beta 3", "beta")
    s = _slant(2490, 1290, 2285, 1845)
    _shell(p, 410, 1110, 1845, s, walk_x=325, walk_bot=2000,
           outer=_slant(2650, 1100, 2320, 2005), lift=(410, 1820, 505, 1900),
           ext_stair=(258, 1450, 322, 1890), l_tecnico=(325, 1110, 410, 1320), xt=2555)
    p.text(367, 1215, "L.TECNICO\nC.3.01", "neutral", 3.8, vertical=True)

    # parte ovest (sul PDF): laboratori R1–R4 e vani strumentazioni
    p.room((415, 1115, 670, 1415), "room", "INTERFEROMETRO\nLABORATORIO\nC3LabR1", size=5)
    p.room([(675, 1115), (995, 1115), (995, 1287), (900, 1287), (900, 1415), (675, 1415)], "room",
           "ECOLOGIA APPLICATA\nBIOCHIMICA\nLABORATORIO\nC3LabR2", at=(785, 1270), size=4.4)
    p.room((903, 1292, 995, 1415), "service", "VANO\nSTRUMEN-\nTAZIONI\nC3STR1", size=3.8)
    p.room([(415, 1490), (670, 1490), (670, 1845), (505, 1845), (505, 1820), (415, 1820)], "room",
           "ELETTROANALITICA 1\nLABORATORIO\nC3LabR3", at=(542, 1660), size=4.6)
    p.room((675, 1490, 900, 1845), "room", "MICROSCOPIA\nELETTROCHIMICA\nLABORATORIO\nC3LabR4",
           at=(788, 1660), size=4.6)
    p.room((903, 1490, 995, 1760), "service", "VANO\nSTRUMEN-\nTAZIONI\nC3STR2", size=3.8)
    p.text(1030, 1660, "CORRIDOIO", "neutral", 4.2, vertical=True)

    # ascensori, scale, bagni C.3.07
    lifts_pair(p, (1105, 1270, 1190, 1335), (1105, 1405, 1190, 1470))
    p.room((1105, 1340, 1205, 1400), "service")                        # cavedio
    p.stairs((1210, 1255, 1285, 1570), n=14, direction="h")
    p.icon("stairs", 1248, 1410, 6.5)
    p.stairs((1102, 1497, 1208, 1573), n=6, direction="v")             # scala C.Sc1
    p.room((1095, 1580, 1275, 1845), "wc")
    p.lines([(1185, 1580, 1185, 1845), (1095, 1680, 1185, 1680), (1095, 1760, 1185, 1760)],
            style="wc")
    p.icon("wc", 1140, 1720)
    p.icon("wc", 1230, 1715)

    # parte est (sul PDF): laboratori R5–R6, vano strumentazioni, laboratorio, R7–R8
    p.room((1300, 1250, 1585, 1845), "room", "SINTESI\nORGANICA-INORGANICA\nLABORATORIO\nC3LabR5\nC3LabR6",
           at=(1442, 1570), size=4.6)
    p.room((1590, 1250, 1680, 1845), "service", "VANO STRUMENTAZIONI", size=4, vertical=True)
    p.room((1685, 1270, 1895, 1845), "room", "LABORATORIO", at=(1790, 1570), size=4.8)
    p.room([(1900, 1250), (2215, 1250), (2215, 1285), (s(1285), 1285), (s(1845), 1845),
            (1900, 1845)], "room", "CHIMICA INORGANICA\nE METALLORGANICA\nC3LabR7 - C3LabR8",
           at=(2080, 1570), size=4.6)

    # filtro C.3.13 e scala C.Sc3
    p.room((2220, 1108, 2280, 1245), "light", hatch=True)
    p.stairs((2365, 1120, 2555, 1270), n=14, direction="v")
    p.icon("stairs", 2460, 1195, 6.5)
    p.text(1500, 1180, "CORRIDOIO", "neutral", 5)
    return p


# --- piano interrato ---------------------------------------------------------------------------

def beta_m1() -> Plan:
    p = _beta_m1_traced()
    return rotated_cw(p, p.title)


def _beta_m1_traced() -> Plan:
    # pagina 1 del PDF ("Piano interrato"), disegnata in verticale: la tracciamo così e la giriamo
    # di 90° in senso orario (la cima della pagina diventa il lato est). In fondo alla pagina gli
    # archivi sono tagliati dalla cornice: il disegno si ferma lì. Restano fuori il cunicolo impianti
    # e le prese d'aria (AERAZIONE) che stanno fuori dal muro est (a destra sul PDF).
    p = Plan("Beta — Beta -1", "beta")
    p.outline([(1715, 168), (2295, 168), (2295, 80), (2505, 80), (2505, 2297), (1755, 2297),
               (1755, 335), (1715, 335)])

    # montacarichi e locali tecnici in cima (lato est)
    p.room((1722, 172, 1798, 268), "lift")                             # montacarichi
    p.room((1802, 172, 1912, 330), "service", "MACCHINA\nMONTA-\nCARICHI\nC.IN.06", size=3.8)
    p.room((1760, 272, 1800, 332), "light", hatch=True)                # filtro
    p.room([(1760, 336), (1800, 336), (1800, 334), (1916, 334), (1916, 172), (2120, 172),
            (2120, 700), (1760, 700)], "service", "SOTTOCENTRALE\nTERMICA\nC.IN.03", at=(1940, 520),
           size=5)
    p.room([(2125, 172), (2297, 172), (2297, 84), (2500, 84), (2500, 440), (2125, 440)], "service",
           "QUADRI ELETTRICI\nGENERALI\nC.IN.02", at=(2310, 300), size=5)
    p.room((2125, 445, 2368, 700), "service", "IMPIANTI\nELETTRICI\nSPECIALI\nC.IN.21", size=4.6)
    p.room((2372, 445, 2500, 845), "light", hatch=True)                # filtro C.IN.07

    # corridoio di ingresso ai laboratori didattici
    p.room((1760, 710, 1860, 848), "light", hatch=True)                # filtro C.IN.10
    p.text(2100, 775, "INGRESSO\nLABORATORI\nDIDATTICA", "neutral", 5)

    # scala C.Sc1, ascensori, ripostiglio
    p.room((1760, 852, 1860, 1050), "service", "LOC. TECNICO\nUTA\nC.IN.11", size=3.8)
    p.room((1865, 852, 1925, 1052), "light", hatch=True)               # filtro C.IN.12
    p.stairs((1940, 855, 2135, 975), n=10, direction="h")
    p.icon("stairs", 2035, 1012, 6.5)
    lifts_pair(p, (2155, 855, 2225, 935), (2295, 855, 2365, 935))
    p.room((2230, 855, 2290, 935), "service")
    p.room([(2380, 852), (2500, 852), (2500, 1050), (2145, 1050), (2145, 985), (2380, 985)],
           "service", "RIPOSTIGLIO\nC.IN.04", at=(2440, 950), size=4.2)

    # spogliatoio, bagni, vani macchinari
    p.room((1760, 1055, 1860, 1205), "office", "SPOGLIATOIO\nDOCENTI\nC.IN.18", size=3.8)
    p.room((1760, 1210, 1865, 1300), "wc")                             # C.IN.19a
    p.icon("wc", 1812, 1255)
    p.room([(1925, 1055), (2500, 1055), (2500, 1300), (2095, 1300), (2095, 1240), (1925, 1240)],
           "service", "VANO MACCHINARI\nNMR\nC.IN.16", at=(2270, 1170), size=5)
    p.room((1928, 1240, 2095, 1300), "wc")                             # C.IN.15a / C.IN.15b
    p.lines([(2025, 1240, 2025, 1300)], style="wc")
    p.icon("wc", 2060, 1270)
    p.room((1760, 1305, 1920, 1470), "service", "STANZA\nSTRUMENTI", size=4.2)
    p.room((1925, 1305, 2500, 1470), "service", "VANO\nMACCHINARI\nOTTICO LASER\nC.IN.14",
           at=(2250, 1390), size=4.6)

    # archivi (scaffali compattabili) e filtri
    p.room([(1760, 1475), (2405, 1475), (2405, 1630), (2500, 1630), (2500, 2292), (1905, 2292),
            (1905, 2098), (1760, 2052)], "service", "ARCHIVIO", at=(2200, 2180), size=6)
    p.shelves((1810, 1550, 1985, 1710), n=4, direction="h")
    p.shelves((1825, 1720, 1995, 2045), n=7, direction="h")
    p.shelves((2055, 1500, 2400, 1655), n=8, direction="v")
    p.shelves((2060, 1795, 2495, 1965), n=10, direction="v")
    p.shelves((2185, 1972, 2335, 2070), n=4, direction="v")
    p.shelves((2412, 1990, 2495, 2280), n=7, direction="h")
    p.room((2410, 1492, 2500, 1625), "light", hatch=True)              # filtro pressurizzato
    p.room([(1760, 2056), (1900, 2100), (1900, 2292), (1760, 2292)], "light", hatch=True)  # filtro
    return p
