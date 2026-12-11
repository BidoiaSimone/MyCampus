"""Alfa: coordinate prese dai piani di evacuazione (ritagli ingranditi delle foto)."""
from plans import Plan, rect


def alfa_0() -> Plan:
    # ritaglio a0.png (1360x760) del piano di evacuazione "Piano terra"
    p = Plan("Alfa — piano 0", "alfa")
    # cavedio / intercapedine attorno all'auditorium
    p.under([(60, 410), (185, 410), (185, 700), (950, 700), (950, 735), (1000, 735), (1000, 760), (110, 760)])
    p.outline([
        (30, 285), (300, 255), (300, 150), (785, 30), (785, 240), (945, 240), (945, 35),
        (1080, 90), (1080, 215), (1320, 215), (1320, 440), (1130, 440), (1130, 740),
        (950, 740), (950, 700), (185, 700), (185, 410), (30, 410),
    ])
    # scale ovest
    p.stairs((40, 290, 225, 400), n=10, direction="v")
    p.icon("stairs", 132, 345)
    p.room((280, 290, 380, 345), "light", hatch=True)          # filtro
    p.room((272, 355, 326, 398), "lift")
    p.icon("lift", 299, 377, 5.5)
    p.room((332, 355, 385, 398), "service")
    # bagni / spogliatoio
    p.room([(300, 150), (440, 115), (440, 255), (300, 255)], "wc")
    p.lines([(300, 200, 395, 200), (395, 140, 395, 255)], style="wc")
    p.icon("wc", 348, 228)
    p.icon("wc", 418, 228)
    # front office
    p.room([(440, 115), (785, 30), (785, 245), (440, 245)], "help", "FRONT OFFICE", at=(612, 195), size=6)
    # atrio
    p.text(610, 320, "INGRESSO", "neutral", 7)
    p.icon("entrance-down", 865, 215, 6.5)
    # auditorium (livello alto: ingresso dall'atrio)
    p.room((190, 410, 722, 695), "room", "AUDITORIUM", at=(456, 660), size=7)
    p.seats((265, 445, 395, 640), n=6, direction="v")
    p.seats((405, 445, 505, 640), n=5, direction="v")
    p.seats((530, 420, 670, 640), n=8, direction="v")
    p.room((728, 430, 795, 560), "service", "CABINA\nREGIA", size=3.8)
    p.room((728, 560, 795, 690), "service", "SALA\nTRADUZIONI", size=3.8)
    # scala verso il piano -1
    p.stairs((805, 400, 860, 630), n=12, direction="h")
    p.icon("stairs", 832, 515)
    # nucleo est
    p.room([(952, 45), (1075, 96), (1075, 225), (952, 225)], "wc")
    p.lines([(1000, 65, 1000, 225), (1000, 145, 1075, 145)], style="wc")
    p.icon("wc", 975, 150)
    p.icon("wc", 1040, 185)
    p.room((950, 232, 1012, 300), "light", hatch=True)        # filtro
    p.room((1005, 310, 1052, 362), "lift")
    p.room((1058, 310, 1105, 362), "lift")
    p.icon("lift", 1055, 336)
    p.room([(950, 320), (1000, 415), (950, 415)], "light")      # vuoto
    p.stairs((1140, 225, 1310, 425), n=10, direction="v")
    p.icon("stairs", 1225, 325)
    p.stairs((960, 440, 1120, 580), n=10, direction="v")
    p.room((1012, 470, 1068, 525), "lift")
    p.icon("lift", 1040, 497, 5.5)
    p.room((990, 585, 1125, 735), "office", "OFFICE", at=(1058, 708))
    return p


def alfa_m1() -> Plan:
    # ritaglio am1.png (1800x1140) del piano di evacuazione "Piano interrato"
    p = Plan("Alfa — piano -1", "alfa")
    p.outline([
        (60, 50), (830, 50), (830, 80), (1680, 80), (1680, 560), (1790, 560), (1790, 730),
        (1677, 730), (1677, 830), (1245, 880), (1245, 995), (975, 995), (590, 1100), (390, 1100),
        (360, 930), (360, 770), (225, 500), (120, 240), (60, 235),
    ])
    # locali tecnici a nord
    p.room((62, 52, 240, 232), "service", "CABINA\nELETTRICA", size=4.6)
    p.room((240, 52, 460, 232), "service", "LOCALE\nTECNICO", size=4.6)
    p.room((460, 52, 690, 232), "service", "LOCALE\nTECNICO", size=4.6)
    p.stairs((700, 52, 828, 190), n=8, direction="v")
    p.icon("stairs", 764, 120)
    # piazza coperta
    p.room((835, 85, 1675, 450), "plaza", "PIAZZA COPERTA", size=7)
    p.stairs((955, 85, 1030, 150), n=6, direction="v")
    # BAS: deposito e biblioteca
    p.room([(120, 240), (460, 240), (460, 500), (225, 500)], "light", "DEPOSITO", at=(330, 465), size=4.6)
    p.shelves((150, 255, 380, 300), n=2, direction="h")
    p.shelves((180, 330, 410, 390), n=2, direction="h")
    p.shelves((220, 430, 455, 445), n=1, direction="h")
    p.room((460, 240, 612, 660), "study", "BIBLIOTECA\nBAS", at=(536, 600), size=6)
    p.tables([(475, 300, 500, 360), (555, 440, 585, 500)])
    p.shelves((470, 400, 500, 470), n=1, direction="v")
    p.room((612, 245, 805, 380), "office", "SEGRETERIA", at=(700, 320))
    p.room((680, 340, 740, 385), "light", hatch=True)          # filtro
    p.room([(225, 500), (460, 500), (460, 760), (355, 760)], "service", "LOCALE\nTECNICO", at=(400, 630), size=4.6)
    p.stairs((500, 665, 625, 760), n=8, direction="v")
    p.room((535, 680, 590, 728), "lift")
    p.icon("lift", 562, 704, 5.5)
    p.room((498, 800, 548, 852), "lift")
    p.room((552, 800, 602, 852), "lift")
    p.icon("lift", 550, 826)
    p.stairs((365, 805, 448, 930), n=8, direction="h")
    p.icon("stairs", 406, 868)
    p.room((540, 925, 582, 1095), "light", hatch=True)        # filtro verso l'uscita
    p.room((395, 935, 535, 1095), "service")
    # foyer
    p.text(1100, 840, "FOYER", "neutral", 7)
    p.stairs((715, 580, 790, 780), n=12, direction="h")
    p.icon("stairs", 752, 680)
    # auditorium
    p.room((805, 505, 915, 770), "service")
    p.lines([(805, 575, 915, 575), (805, 640, 915, 640), (805, 705, 915, 705)])
    p.room((918, 500, 1245, 785), "room", "AUDITORIUM\nDANILO MAINARDI", at=(1082, 735), size=6)
    p.seats((935, 530, 1225, 690), n=14, direction="v")
    p.room((1245, 505, 1310, 775), "service")
    # caffetteria e aula studio a est
    p.room((1425, 445, 1672, 565), "food", "CAFFETTERIA", at=(1548, 545), size=5.6)
    p.tables([(1435, 455, 1530, 480), (1560, 470, 1600, 520), (1615, 470, 1660, 520)])
    p.room((1425, 565, 1672, 662), "study", "AULA STUDIO", at=(1548, 645), size=5.2)
    p.tables([(1560, 578, 1650, 600), (1450, 578, 1495, 612)])
    p.room((1440, 665, 1672, 720), "wc")
    p.room((1440, 722, 1672, 822), "wc")
    p.room((1682, 565, 1788, 720), "wc")
    p.icon("wc", 1556, 692)
    p.icon("wc", 1556, 772)
    p.icon("wc", 1735, 642)
    # sala conferenze
    p.room([(590, 900), (970, 900), (970, 990), (590, 1095)], "room",
           "SALA CONFERENZE\nZANETTO", at=(745, 1005), size=5.2)
    p.seats((640, 912, 960, 968), n=13, direction="v")
    p.room((975, 885, 1240, 990), "service")
    return p
