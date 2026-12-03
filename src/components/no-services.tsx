import { SearchX } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/**
 * Al posto dei servizi, quando un edificio non ha ancora luoghi: lo dice chiaramente e spiega
 * perché (i moderatori non l'hanno ancora controllato dal vivo).
 */
export function NoServices({ buildingName }: { buildingName: string }) {
  const theme = useTheme();

  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: theme.noticeFill }]}>
      <View style={[styles.badge, { backgroundColor: theme.noticeBadge }]}>
        <SearchX size={26} color={theme.noticeIcon} strokeWidth={1.75} />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>
        No services listed for {buildingName} yet
      </Text>
      <Text style={[styles.body, { color: theme.noticeText }]}>
        Our moderators haven’t checked this building on site yet. Try a nearby building in the
        meantime.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 22,
    borderRadius: 20,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.semibold,
    fontSize: 17,
    textAlign: 'center',
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
});
