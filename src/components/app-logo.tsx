import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

type AppLogoProps = {
  size?: number;
  /**
   * `icon`: l'icona dell'app (riquadro indaco con il marchio bianco), uguale nei due temi.
   * `mark`: solo il marchio, da mettere su uno sfondo chiaro o scuro.
   */
  variant?: 'icon' | 'mark';
};

/** Il percorso del marchio, in un riquadro 120×120: la "m", il tratteggio della C, il bersaglio. */
const M_PATH = 'M26 52V37A17 17 0 0 1 60 37V52M60 37A17 17 0 0 1 94 37V47';
const C_PATH = 'M94 64V66Q94 70 90 70H34Q26 70 26 78V88Q26 96 34 96H80';

/**
 * Logo di MyCampus: una "m" che finisce in un punto giallo, da cui parte una C tratteggiata
 * (Campus) che arriva a un bersaglio. Il percorso da dove sei a dove devi andare.
 */
export function AppLogo({ size = 88, variant = 'icon' }: AppLogoProps) {
  const theme = useTheme();
  const isIcon = variant === 'icon';
  const ink = isIcon ? theme.onBrand : theme.logoMark;
  // Il "buco" del bersaglio ha il colore di quello che c'è dietro.
  const hole = isIcon ? theme.brand : theme.background;

  const mark = (
    <G transform="translate(0 4)">
      <Path
        d={M_PATH}
        stroke={ink}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx={94} cy={55} r={6.5} fill={theme.accent} />
      <Path
        d={C_PATH}
        stroke={ink}
        strokeWidth={7}
        strokeDasharray="4 11"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx={94} cy={96} r={10} fill={hole} stroke={ink} strokeWidth={4} />
      <Circle cx={94} cy={96} r={5} fill={theme.accent} />
    </G>
  );

  return (
    <Svg
      width={size}
      height={size}
      viewBox={isIcon ? '0 0 120 120' : '14 14 92 92'}
      accessibilityRole="image"
      accessibilityLabel="MyCampus logo">
      {isIcon ? (
        <>
          <Rect width={120} height={120} rx={27} fill={theme.brand} />
          <G transform="translate(14 14) scale(0.7667)">{mark}</G>
        </>
      ) : (
        mark
      )}
    </Svg>
  );
}
