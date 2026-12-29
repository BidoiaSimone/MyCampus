"""Gamma: coordinate prese dal PDF del piano di evacuazione di Gamma (due pagine, entrambe
"Piano terra"), rasterizzate a 200 dpi (2339x3309 px): ogni funzione usa i pixel della sua pagina.

Gamma sono due stecche affiancate, entrambe al piano terra (level 0):
- Gamma OFF = pagina 2: le officine (OFFICINA, FALEGNAMERIA, SALDATURA, SOFFIERIA, LAB. ELETTRICO);
  sulla planimetria della pagina è tratteggiata la stecca verso via Torino;
- Gamma LAB = pagina 1: i laboratori G0LabR1–R5 (microbiologia, diodo laser), gli uffici G0Uff1–4
  e i locali tecnici (CIS, cabine); sulla planimetria è tratteggiata l'altra stecca.

Verso: le due stecche sul PDF sono disegnate ruotate di 90° l'una rispetto all'altra (la pagina 1
nel verso della planimetria, la pagina 2 di traverso). Teniamo la pagina 2 così com'è (orizzontale)
e giriamo la pagina 1 di 90° in senso antiorario: così tutte e due sono orizzontali, nello stesso
verso, e i lati che si guardano (la corte esterna di LAB e la rientranza di OFF) stanno uno in
basso (LAB) e uno in alto (OFF), come nella realtà.
"""
from plans import Plan, rect, rotated_180, rotated_cw


# --- Gamma LAB (pagina 1) ---------------------------------------------------------------------

def gamma_lab() -> Plan:
    p = _gamma_lab_traced()
    # 180° + 90° in senso orario = 90° in senso antiorario
    return rotated_cw(rotated_180(p, p.title), p.title)


def _gamma_lab_traced() -> Plan:
    # pagina 1 del PDF, tracciata così com'è (stecca verticale, corte esterna a ovest)
    p = Plan("Gamma — Gamma LAB", "gamma")
    # a forma di C: la corte esterna è aperta verso il passaggio fra le due stecche
    p.outline([(188, 551), (906, 551), (906, 2108), (188, 2108), (188, 1522), (505, 1522),
               (505, 988), (188, 988)])
    p.under(rect(188, 988, 505, 1522))
    p.text(320, 1255, "CORTE\nESTERNA", "outside", 5.5)

    # blocco nord: laboratori di microbiologia
    p.room((198, 562, 336, 713), "room")                                 # annesso di G0LabR3
    p.room((198, 720, 336, 818), "service", "AERAZ.\nFORZATA\nMACCHINARI", size=3.9)
    p.room((198, 825, 336, 976), "office", "UFFICIO\nG0Uff1", size=4.8)
    p.room((346, 562, 484, 858), "room", "MICROBIOLOGIA 3\nLABORATORIO\nG0LabR3", size=4.6)
    p.room((491, 562, 756, 858), "room", "MICROBIOLOGIA 1\nLABORATORIO\nG0LabR4", size=5.2)
    p.room((764, 562, 889, 724), "room", "MICROBIOLOGIA 2\nLABORATORIO\nG0LabR5", size=4.2)
    p.room((764, 731, 889, 858), "room", "LOCALE\nREGISTRAZIONE\nMISURE\nCOMPUTERIZZATO",
           size=3.8)
    p.room((607, 870, 734, 975), "wc")                                   # anti + WC
    p.lines([(668, 915, 734, 915), (668, 915, 668, 975)], style="wc")
    p.icon("wc", 650, 925)
    p.room((741, 870, 889, 975), "light", "SPOGLIATOIO", size=4.2)

    # stecca est: uffici e locali CIS lungo il corridoio
    p.room((611, 983, 889, 1112), "office", "UFFICIO\nG0Uff2", size=5)
    p.room((611, 1121, 889, 1253), "office", "UFFICIO\nG0Uff3", size=5)
    p.room((611, 1261, 889, 1399), "service", "CIS\nLOCALE CONTROLLO\nTELEGESTIONE", size=4)
    p.room((611, 1467, 714, 1625), "wc")                                 # anti-bagno + bagno
    p.lines([(611, 1545, 714, 1545)], style="wc")
    p.icon("wc", 662, 1590)
    p.room((619, 1630, 714, 1770), "wc")                                 # WC + anti
    p.icon("wc", 666, 1700)
    p.room((724, 1408, 889, 1680), "service", "CIS\nLOCALE IMPIANTI\nTELEGESTIONE", size=4.4)
    p.room((724, 1688, 792, 1823), "light", "SPOGL.", size=3.8)
    p.room((798, 1688, 889, 1823), "wc")                                 # WC + anti
    p.icon("wc", 844, 1755)
    p.room((535, 1584, 613, 1769), "light", "SPOGLIATOIO", size=3.8)
    p.text(567, 1180, "CORRIDOIO", "neutral", 5)

    # blocco sud: laboratorio diodo laser, ufficio, cabine
    p.room((198, 1534, 339, 1658), "office", "UFFICIO\nG0Uff4", size=4.8)
    p.room([(198, 1666), (339, 1666), (339, 1534), (525, 1534), (525, 2094), (198, 2094)],
           "room", "DIODO LASER\nLABORATORIO\nG0LabR1", at=(360, 1880), size=5.6)
    p.room((533, 1832, 757, 2094), "service", "CABINA\nSMISTAMENTO", size=5)
    p.room((765, 1832, 889, 1934), "service", "LOCALE\nTECNICO", size=4.4)
    p.room((765, 1941, 889, 2094), "service", "CABINA\nENEL", size=4.4)
    return p


# --- Gamma OFF (pagina 2) ---------------------------------------------------------------------

def gamma_off() -> Plan:
    # pagina 2 del PDF, già orizzontale: la teniamo così. Rientranza in alto (verso LAB),
    # ingresso dell'officina in basso, sul fronte che sporge.
    p = Plan("Gamma — Gamma OFF", "gamma")
    p.outline([(172, 1698), (720, 1698), (720, 1810), (1386, 1810), (1386, 1698), (2118, 1698),
               (2118, 2618), (1490, 2618), (1490, 2656), (800, 2656), (800, 2618), (172, 2618)])

    # ala ovest: falegnameria con l'ufficio, saldatura
    p.room([(190, 1712), (476, 1712), (476, 1972), (711, 1972), (711, 2179), (190, 2179)],
           "room", "FALEGNAMERIA", at=(330, 1945), size=6)
    p.room((481, 1712, 711, 1966), "office", "UFFICIO", size=5.2)
    p.room((190, 2188, 711, 2602), "room", "SALDATURA", size=6.5)

    # officina, al centro (con la parete divisoria libera nel mezzo)
    p.room([(721, 1823), (1480, 1823), (1480, 2644), (808, 2644), (808, 2604), (721, 2604)],
           "room", "OFFICINA", at=(1270, 2230), size=8)
    p.room((1086, 2042, 1104, 2388), "service")
    p.icon("entrance", 980, 2610, 6.5)

    # ala est: servizi, spogliatoi, laboratori
    p.room((1482, 1712, 1520, 1838), "service")                         # cavedio
    p.room((1522, 1712, 1658, 1972), "wc")                               # WC + anti-bagno
    p.lines([(1522, 1840, 1658, 1840), (1595, 1712, 1595, 1840)], style="wc")
    p.icon("wc", 1558, 1775)
    p.icon("wc", 1590, 1905)
    p.room((1665, 1712, 1782, 1836), "light", "SPOGLIATOIO", size=4)
    p.room((1788, 1712, 1900, 1836), "light", "LOCALE\nDOCCE", size=4.6)
    p.room((1665, 1844, 1782, 1972), "light", "DISBRIGO", size=4.6)
    p.room((1788, 1844, 1900, 1972), "light", "SPOGLIATOIO\nLOCALE DOCCE", size=3.8)
    p.room((1912, 1712, 2104, 1985), "office", "UFFICIO", size=5.5)
    p.text(1610, 2060, "SPAZIO\nCOMUNE", "neutral", 5)
    p.text(1920, 2060, "DISBRIGO", "neutral", 5)
    p.room((1491, 2153, 1718, 2376), "room", "LAB.\nELETTRICO", size=6)
    p.room((1491, 2386, 1660, 2602), "light", "DEPOSITO\nPRONTO\nINTERVENTO", size=4.6)
    p.room([(1727, 2153), (2104, 2153), (2104, 2602), (1668, 2602), (1668, 2386), (1727, 2386)],
           "room", "SOFFIERIA", at=(1890, 2380), size=7)
    return p
