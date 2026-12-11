import { ArrowRight, Search } from 'lucide-react-native';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';

import { useTheme } from '@/hooks/use-theme';

type SearchLauncherProps = {
  placeholder?: string;
  onPress: () => void;
};

/**
 * Sembra una barra di ricerca, ma è un bottone: apre la ricerca guidata.
 * Sta in fondo alla home, dove arriva il pollice, in un grigio chiaro semplice: il giallo
 * nella home resta alla scheda delle news.
 */
export function SearchLauncher({
  placeholder = 'Where do you need to go?',
  onPress,
}: SearchLauncherProps) {
  const theme = useTheme();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={placeholder}
      accessibilityHint="Opens the guided search"
      pressScale={0.98}
      onPress={onPress}
      className="h-13 flex-row items-center gap-3 rounded-full border px-5"
      style={{ backgroundColor: theme.searchBar, borderColor: theme.searchBarBorder }}>
      <Search size={20} color={theme.onSearchBar} strokeWidth={2.25} />
      <Typography
        type="small"
        numberOfLines={1}
        className="flex-1"
        style={{ color: theme.onSearchBar }}>
        {placeholder}
      </Typography>
      <ArrowRight size={18} color={theme.onSearchBar} strokeWidth={2.25} />
    </AnimatedPressable>
  );
}
