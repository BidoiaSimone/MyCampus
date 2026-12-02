import { Search } from 'lucide-react-native';
import { StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type SearchFilterProps = {
  value: string;
  onChangeText: (text: string) => void;
};

/**
 * Il campo violaceo in fondo al passo 1 della ricerca: filtra l'elenco dei servizi mentre scrivi.
 * Non è una ricerca libera: restringe solo le scelte della ricerca guidata.
 */
export function SearchFilter({ value, onChangeText }: SearchFilterProps) {
  const theme = useTheme();

  return (
    <View
      style={[styles.field, { backgroundColor: theme.filterFill, shadowColor: theme.filterIcon }]}>
      <Search size={20} color={theme.filterIcon} strokeWidth={2.25} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel="Filter services"
        placeholder="Filter services, e.g. printer"
        placeholderTextColor={theme.filterPlaceholder}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
        style={[styles.input, { color: theme.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 26,
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: Fonts.regular,
    fontSize: 15,
  },
});
