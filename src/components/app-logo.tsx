import Svg, { Path, Text as SvgText } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

/**
 * Logo "Ask Bubble": un fumetto con il punto di domanda.
 * Bozza disegnata in codice finché non c'è il file definitivo: quando arriva, sostituite il
 * contenuto di questo componente e tutte le schermate lo useranno.
 */
export function AppLogo({ size = 88 }: { size?: number }) {
  const theme = useTheme();

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessibilityRole="image"
      accessibilityLabel="MyCampus logo">
      <Path
        d="M22 10h56c9.9 0 18 8.1 18 18v32c0 9.9-8.1 18-18 18H46L26 94V78h-4C12.1 78 4 69.9 4 60V28c0-9.9 8.1-18 18-18z"
        fill={theme.primary}
      />
      <SvgText x="50" y="62" fontSize="48" fontWeight="800" textAnchor="middle" fill={theme.accent}>
        ?
      </SvgText>
    </Svg>
  );
}
