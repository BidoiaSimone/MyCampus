/**
 * Design token di MyCampus.
 * Palette "Welcome": indaco + giallo girasole.
 * I valori esadecimali sono provvisori: sostituiteli con quelli definitivi della palette.
 *
 * Regola di contrasto: il giallo è un accento o uno sfondo (con testo scuro sopra),
 * mai il colore di un testo su sfondo chiaro.
 *
 * I componenti PanelUI leggono gli stessi colori da src/global.css (classi come `bg-primary`,
 * `text-muted-foreground`, `bg-sunflower`): se cambiate un colore qui, cambiatelo anche lì.
 */
export const Colors = {
  light: {
    primary: '#3730A3', // indaco: pulsanti, link, intestazioni
    onPrimary: '#FFFFFF',
    accent: '#FFC93C', // giallo girasole
    onAccent: '#1E1B4B',
    background: '#FFFFFF',
    surface: '#F4F4FB',
    border: '#E2E2EF',
    text: '#1E1B4B',
    textSecondary: '#5B5B76',
    danger: '#B42318',
    header: '#3730A3',
    onHeader: '#FFFFFF',
    // Mappa del campus: il "vetro" dei pin quando il Liquid Glass non c'è (Android, iOS < 26).
    mapGlass: 'rgba(255,255,255,0.84)',
    mapShadow: '#000000',
    // Home: i quattro bottoni tonali e la barra di ricerca gialla in basso.
    tonal: '#EEEDF8',
    searchFill: '#FFF3CC',
    searchIcon: '#8A5A00', // ambra scuro: il giallo pieno sul giallo chiaro non si vedrebbe
    // Avatar con le iniziali nell'intestazione della home: giallo con le iniziali indaco.
    avatar: '#FFC93C',
    onAvatar: '#3730A3',
    // Logo: l'icona dell'app è indaco in entrambi i temi; il marchio da solo cambia colore.
    brand: '#3730A3',
    onBrand: '#FFFFFF',
    logoMark: '#3730A3',
    // Profilo: il blocco indaco in alto (con il testo e il bottone indietro), lo sfondo e le card.
    profileHero: '#3730A3',
    onProfileHero: '#FFFFFF',
    profileHeroMuted: '#E0E0FA',
    heroButton: 'rgba(255,255,255,0.16)',
    profileBackground: '#F4F4FB',
    profileCard: '#FFFFFF',
    // Azioni distruttive (sign out): bottone rosso pieno e fondo tenue dell'icona.
    dangerFill: '#B42318',
    onDangerFill: '#FFFFFF',
    dangerSoft: '#FEF3F2',
    // Ricerca guidata: il blocco indaco in alto con il titolo giallo, il fondo che gli sale
    // sopra, le card bianche e il campo violaceo in basso per filtrare i servizi.
    searchHero: '#3730A3',
    onSearchHero: '#FFFFFF',
    searchHeroTitle: '#FFC93C',
    searchHeroMuted: '#E0E0FA',
    searchSheet: '#F4F4FB',
    searchCard: '#FFFFFF',
    filterFill: '#DEDBF7',
    filterIcon: '#3730A3',
    filterPlaceholder: '#4B4594',
    // Edificio: il blocco indaco con nome giallo e indirizzo, la foto a cavallo, il fondo e le
    // card dei servizi; il riquadro "No image yet", l'avviso giallo senza servizi e i tasti spenti.
    buildingHero: '#3730A3',
    onBuildingHero: '#FFFFFF',
    buildingHeroTitle: '#FFC93C',
    buildingHeroMuted: '#E0E0FA',
    buildingTag: '#FFFFFF',
    buildingSheet: '#F4F4FB',
    buildingCard: '#FFFFFF',
    photoPlaceholder: '#E4E3F3',
    onPhotoPlaceholder: '#4B4A6E',
    noticeFill: '#FFF3CC',
    noticeBadge: '#FFFFFF',
    noticeIcon: '#8A5A00',
    noticeText: '#5B4A1F',
    buttonDisabled: '#E2E2EF',
    onButtonDisabled: '#6E6C8A',
    // Mappa grande: tutto indaco con il nome del campus giallo accanto a indietro, la pianta in
    // una cornice bianca, l'etichetta gialla "trascina" e, in basso, gli edifici da toccare.
    mapHero: '#3730A3',
    onMapHero: '#FFFFFF',
    mapHeroTitle: '#FFC93C',
    mapHeroMuted: '#E0E0FA',
    mapFrame: '#FFFFFF',
    mapHint: '#FFC93C',
    onMapHint: '#1E1B4B',
    mapHintBorder: '#FFFFFF',
    mapChip: 'rgba(255,255,255,0.16)',
    onMapChip: '#FFFFFF',
    mapChipActive: '#FFC93C',
    onMapChipActive: '#1E1B4B',
  },
  dark: {
    primary: '#A5B4FC',
    onPrimary: '#1E1B4B',
    accent: '#FFC93C',
    onAccent: '#1E1B4B',
    background: '#0F0E1F',
    surface: '#1C1B33',
    border: '#2E2D4A',
    text: '#FFFFFF',
    textSecondary: '#B4B4CC',
    danger: '#FDA29B',
    header: '#1C1B33',
    onHeader: '#FFFFFF',
    mapGlass: 'rgba(52,52,56,0.84)',
    mapShadow: '#000000',
    tonal: '#24233F',
    searchFill: '#3A3119',
    searchIcon: '#FFC93C',
    avatar: '#FFC93C',
    onAvatar: '#3730A3',
    brand: '#3730A3',
    onBrand: '#FFFFFF',
    logoMark: '#FFFFFF',
    profileHero: '#2A2775',
    onProfileHero: '#FFFFFF',
    profileHeroMuted: '#C9C8EE',
    heroButton: 'rgba(255,255,255,0.14)',
    profileBackground: '#0F0E1F',
    profileCard: '#1C1B33',
    dangerFill: '#B42318',
    onDangerFill: '#FFFFFF',
    dangerSoft: '#3A1A17',
    searchHero: '#2A2775',
    onSearchHero: '#FFFFFF',
    searchHeroTitle: '#FFC93C',
    searchHeroMuted: '#C9C8EE',
    searchSheet: '#0F0E1F',
    searchCard: '#1C1B33',
    filterFill: '#2E2B5C',
    filterIcon: '#A5B4FC',
    filterPlaceholder: '#B4B4CC',
    buildingHero: '#2A2775',
    onBuildingHero: '#FFFFFF',
    buildingHeroTitle: '#FFC93C',
    buildingHeroMuted: '#C9C8EE',
    buildingTag: '#FFFFFF',
    buildingSheet: '#0F0E1F',
    buildingCard: '#1C1B33',
    photoPlaceholder: '#24233F',
    onPhotoPlaceholder: '#B4B4CC',
    noticeFill: '#3A3119',
    noticeBadge: '#1C1B33',
    noticeIcon: '#FFC93C',
    noticeText: '#E8DCC0',
    buttonDisabled: '#2E2D4A',
    onButtonDisabled: '#8B8AA6',
    mapHero: '#2A2775',
    onMapHero: '#FFFFFF',
    mapHeroTitle: '#FFC93C',
    mapHeroMuted: '#C9C8EE',
    mapFrame: '#1C1B33',
    mapHint: '#FFC93C',
    onMapHint: '#1E1B4B',
    mapHintBorder: '#1C1B33',
    mapChip: 'rgba(255,255,255,0.14)',
    onMapChip: '#FFFFFF',
    mapChipActive: '#FFC93C',
    onMapChipActive: '#1E1B4B',
  },
} as const;

export type ThemeColors = { [K in keyof typeof Colors.light]: string };

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  md: 12,
  lg: 16,
} as const;

/**
 * Il font dell'app e del logo: Sora (Google Fonts, licenza OFL), file in assets/fonts.
 * Ogni peso è una famiglia a sé: su React Native `fontWeight` da solo non sceglie il file giusto,
 * quindi nei componenti si usa `fontFamily: Fonts.semibold` e non `fontWeight: '600'`.
 * Gli stessi nomi sono in src/global.css (--font-normal…--font-bold) per le classi di PanelUI.
 */
export const Fonts = {
  regular: 'Sora_400Regular',
  medium: 'Sora_500Medium',
  semibold: 'Sora_600SemiBold',
  bold: 'Sora_700Bold',
} as const;

export const FontSize = {
  small: 14,
  body: 16,
  title: 22,
  hero: 28,
} as const;
