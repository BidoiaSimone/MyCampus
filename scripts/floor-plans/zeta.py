"""Zeta: coordinate prese dalle foto dei cartelli (pixel della foto)."""
from plans import Plan, arc, rect


def zeta_b() -> Plan:
    # foto "Primo piano ZETA B" (1280x960)
    p = Plan("Zeta — Zeta B (primo piano)", "zeta")
    # passerella verso le scale di Zeta A (fuori dall'edificio)
    p.under(rect(745, 603, 822, 670))
    p.under([(818, 655), (838, 655), (838, 752), (818, 752)])
    p.under([(852, 655), (872, 655), (872, 752), (852, 752)])
    p.outline([(63, 515), (750, 515), (750, 755), (63, 755)])
    p.ellipse(845, 636, 33, 33)
    p.icon("stairs", 845, 636)
    p.text(790, 622, "DA ZETA A", "outside", 4.2)

    # ala ovest
    p.room((63, 515, 165, 622), "room", "AULA B")
    p.room((165, 515, 320, 622), "room", "AULA C")
    p.room((320, 515, 373, 622), "relax", "SALA\nRISTORO")
    p.room((373, 515, 412, 600), "wc")
    p.room((443, 515, 480, 600), "wc")
    p.icon("wc", 393, 555)
    p.icon("wc", 461, 555)
    p.room((63, 650, 165, 755), "room", "AULA A")
    p.room((165, 650, 270, 755), "room", "AULA D")
    p.room((270, 650, 365, 755), "light", hatch=True)
    p.room((373, 690, 412, 755), "room", "LAB\nKIIS", size=4.6)
    p.room((440, 690, 480, 755), "room", "LAB\nACADIA", size=4.6)
    # rotonda centrale (atrio)
    p.ellipse(425, 642, 66, 52, "hall")
    p.text(425, 642, "ATRIO", "neutral", 4.6)

    # ala est: studi (Z.B..)
    top = [(480, "Z.B16", 527), (527, "Z.B15", 578), (578, "Z.B14", 628), (628, "Z.B13", 678)]
    for x0, name, x1 in top:
        p.room((x0, 515, x1, 558), "office", name, size=4.2)
    p.room((678, 515, 750, 597), "office", "SALA\nRIUNIONI B", size=4.2)
    for x0, name, x1 in [(480, "Z.B09", 527), (545, "Z.B10", 578), (578, "Z.B11", 612), (628, "Z.B12", 678)]:
        p.room((x0, 558, x1, 597), "office", name, size=4.2)
    for x0, name, x1 in [(480, "Z.B08", 527), (545, "Z.B17", 612), (628, "Z.B03", 678), (712, "Z.B01", 750)]:
        p.room((x0, 672, x1, 712), "office", name, size=4.2)
    for x0, name, x1 in [(480, "Z.B07", 527), (527, "Z.B06", 578), (578, "Z.B05", 628), (628, "Z.B04", 678), (678, "Z.B02", 750)]:
        p.room((x0, 712, x1, 755), "office", name, size=4.2)
    p.room((678, 672, 712, 712), "light", hatch=True)

    # Z.B18: corpo staccato con la sua scala
    p.room((680, 797, 745, 875), "office", "Z.B18", at=(718, 836), size=4.2)
    p.stairs((680, 797, 692, 875), n=6, direction="h")
    return p


def zeta_a(horizontal: bool = False) -> Plan:
    """horizontal=True: posizioni dei testi pensate per la versione ruotata (rotated_cw)."""
    # foto ravvicinata "Piano terra ZETA A" (960x1280)
    p = Plan("Zeta — Zeta A (piano terra)", "zeta")
    p.under([(440, 1075), (540, 1075), (540, 1205), (440, 1205)])         # dehors
    p.room((460, 500, 560, 650), "garden", "GIARDINO\nSTUDIO", size=4.6)
    # corpo principale
    p.outline(arc(65, 175, 45, 116.4, 423.6) + [
        (85, 375), (345, 375), (345, 935), (440, 935), (440, 1200),
        (220, 1200), (220, 1130), (318, 1130), (318, 820), (45, 820),
    ])
    # torre scale verso il primo piano (Zeta B)
    p.icon("stairs", 65, 175)
    p.text(65, 290, "PRIMO PIANO", "outside", 4.2, vertical=True)
    # verso Zeta C
    p.under(rect(0, 478, 45, 505))
    p.text(12, 545, "ZETA C", "outside", 4.2) if horizontal else p.text(18, 465, "ZETA C", "outside", 4.2)

    p.room((88, 375, 345, 470), "room", "LABORATORIO\nINFORMATICO 5")
    p.room((88, 470, 180, 565), "room", "LAB.\nINFORMATICO 3", size=4.4)
    p.room((180, 470, 232, 565), "light", hatch=True)
    p.room((232, 470, 345, 565), "office", "UFFICIO TECNICI\nINFORMATICI", size=4.2)
    p.room((95, 600, 165, 650), "wc")
    p.room((250, 600, 318, 650), "wc")
    p.room((165, 600, 250, 650), "light", hatch=True)
    p.icon("wc", 130, 625)
    p.icon("wc", 284, 625)
    p.room((50, 650, 103, 820), "room", "AULA 8", vertical=True)
    p.room((103, 655, 210, 820), "room", "AULA 2")
    p.room((210, 655, 316, 820), "room", "AULA 1")
    p.room((350, 960, 410, 1100), "study", "AULE\nSTUDIO", size=4.6)
    p.room((350, 1100, 410, 1130), "wc")
    p.icon("wc", 380, 1115)
    p.room((222, 1132, 262, 1198), "office", "Z.A02", size=4.0)
    p.room((262, 1132, 300, 1198), "office", "Z.A01", size=4.0)
    p.stairs((300, 1132, 318, 1198), n=6, direction="h")
    # caffetteria e area fumatori, a destra dell'ingresso
    if horizontal:
        p.room((440, 1120, 540, 1200), "food", "CAFFET-\nTERIA", at=(475, 1160), size=4.4)
        p.icon("cup", 515, 1160, 5.5)
    else:
        p.room((440, 1120, 540, 1200), "food", "CAFFETTERIA", at=(490, 1145), size=4.4)
        p.icon("cup", 490, 1175, 5.5)
    p.room((440, 1078, 540, 1116), "garden")
    p.icon("smoking", 490, 1097, 5.5)
    # ingresso principale
    p.icon("entrance", 380, 1235)
    p.text(350, 1228, "INGRESSO", "outside", 4.2) if horizontal else p.text(380, 1215, "INGRESSO", "outside", 4.2)

    # SPPR: corpo a sé, ingresso dall'alto
    p.room((318, 140, 432, 360), "office", "UFFICIO\nPREVENZIONE\nE PROTEZIONE\nRISCHI (SPPR)", size=4.0)
    p.icon("entrance-down", 375, 118, 5)
    return p


def zeta_a1() -> Plan:
    # foto "PRIMO PIANO" di Zeta A (1280x960)
    p = Plan("Zeta — Zeta A, primo piano", "zeta")
    p.outline([(225, 425), (1120, 425), (1120, 605), (225, 605)])
    p.room([(232, 432), (420, 432), (420, 500), (345, 500), (310, 512), (232, 512)], "wc")
    p.icon("wc", 282, 468)
    p.room([(232, 512), (310, 512), (345, 500), (420, 500), (420, 600), (232, 600)], "office",
           "SALA RIUNIONI A", at=(326, 555))
    p.stairs((432, 492, 470, 598), n=8, direction="h")
    p.stairs((482, 492, 518, 598), n=8, direction="h")
    p.icon("stairs", 475, 545)
    names = ["Z.A11", "Z.A12", "Z.A13", "Z.A14", "Z.A15", "Z.A16", "Z.A17"]
    xs = [522, 590, 664, 740, 816, 892, 966, 1040]
    for i, n in enumerate(names):
        p.room((xs[i], 482, xs[i + 1] - 4, 600), "office", n, vertical=True)
    p.room((1040, 482, 1115, 600), "light", hatch=True)
    return p


def zeta_c() -> Plan:
    # foto ravvicinata "ZETA C" (960x1280)
    p = Plan("Zeta — Zeta C (piano rialzato)", "zeta")
    # rampa d'ingresso e collegamento a Zeta A
    p.under([(115, 920), (740, 920), (740, 968), (115, 968)])
    p.under([(690, 968), (750, 968), (750, 1030), (690, 1030)])
    p.text(405, 985, "INGRESSO ZETA C", "outside", 4.6)
    p.icon("entrance", 405, 944, 5.5)
    p.text(720, 1045, "DA ZETA A", "outside", 4.2)
    p.stairs((705, 925, 738, 966), n=5, direction="v")

    p.outline([(82, 483), (740, 483), (740, 920), (100, 920), (100, 690), (82, 690)])
    # loggia/corridoio in alto
    p.lines([(178, 483, 178, 540), (258, 483, 258, 540), (358, 483, 358, 540), (82, 540, 740, 540)])
    labs = [(90, 178, "LABORATORIO\nECOTOSSICOLOGIA"), (182, 260, "LABORATORIO\nZOOLOGIA"),
            (264, 355, "LABORATORIO\nECOLOGIA\nANIMALE"), (359, 447, "LABORATORIO\nECOLOGIA\nMARINA"),
            (450, 530, "LABORATORIO\nECOLOGIA\nVEGETALE")]
    for x0, x1, name in labs:
        p.room((x0, 545, x1, 690), "room", name, size=4.4)
    p.room((565, 545, 612, 588), "light", hatch=True)
    p.room((565, 590, 612, 690), "office", "SALA\nRIUNIONI", size=3.8)
    p.room((615, 545, 700, 612), "office")
    p.room((700, 545, 736, 612), "light", hatch=True)
    p.room((615, 615, 736, 682), "office")
    p.room((615, 685, 736, 742), "office")

    p.room((105, 722, 150, 802), "wc")
    p.icon("wc", 127, 762)
    p.room((153, 722, 226, 802), "room", "CAMERE\nCLIMATICHE", size=4.2)
    p.room((229, 722, 298, 802), "room", "HERBARIUM", size=4.2)
    p.room((301, 722, 362, 802), "room", "SALA\nCOLLEZIONI", size=4.2)
    p.room((394, 722, 438, 805), "relax", "SALA\nD'ATTESA", size=4.0)
    p.room((442, 740, 498, 802), "wc")
    p.room((502, 740, 548, 802), "wc")
    p.icon("wc", 470, 771)
    p.icon("wc", 525, 771)
    p.room((575, 745, 668, 800), "office")
    p.room((668, 745, 736, 800), "office")

    for x0, x1, n in [(108, 155, "Z.C28"), (158, 200, "Z.C27"), (203, 252, "Z.C26"),
                      (255, 300, "Z.C25"), (303, 345, "Z.C24"), (348, 390, "Z.C23")]:
        p.room((x0, 828, x1, 918), "office", n, vertical=True, size=4.2)
    p.room((424, 828, 528, 918), "office", "Z.C22", size=4.2)
    p.room((533, 805, 736, 918), "room", "LABORATORIO\nDIDATTICO BIO-ECO", size=4.4)
    return p
