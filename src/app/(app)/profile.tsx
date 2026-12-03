import { router } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountCard } from '@/components/account-card';
import { CampusCard } from '@/components/campus-card';
import { InlineError } from '@/components/inline-error';
import { HERO_CARD_OVERLAP, ProfileHero } from '@/components/profile-hero';
import { useProfile } from '@/hooks/use-profile';
import { useSession } from '@/hooks/use-session';
import { useTheme } from '@/hooks/use-theme';

/**
 * Profilo: blocco indaco con avatar, nome ed email; sopra, la card con i dati (il nome si
 * modifica lì); sotto, il campus che prende tutto lo spazio rimasto; in fondo il sign out rosso.
 * Il sign out si conferma in uno sheet (`/sign-out`); il campus si cambia in una schermata a sé
 * (`/change-campus`), che si apre solo da qui.
 * La pagina non scorre: sta tutta in una schermata e su quelli bassi si accorcia la mappa.
 */
export default function ProfileScreen() {
  const { status, profile, error, retry } = useProfile();
  const { session } = useSession();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.profileBackground,
        paddingBottom: insets.bottom + 16,
      }}>
      <ProfileHero
        name={profile?.display_name}
        email={session?.user.email}
        onBack={() => router.back()}
      />

      <View className="flex-1 gap-4 px-4" style={{ marginTop: -HERO_CARD_OVERLAP }}>
        {profile ? (
          <>
            <AccountCard profile={profile} email={session?.user.email} />
            <CampusCard
              campusId={profile.campus_id}
              onChange={() => router.push('/change-campus')}
              onOpenMap={() => router.push('/map')}
            />
          </>
        ) : status === 'error' ? (
          <View className="rounded-3xl p-4" style={{ backgroundColor: theme.profileCard }}>
            <InlineError message={error?.message ?? 'Couldn’t load your profile.'} onRetry={retry} />
          </View>
        ) : (
          <View
            className="h-40 items-center justify-center rounded-3xl"
            style={{ backgroundColor: theme.profileCard }}>
            <ActivityIndicator color={theme.primary} />
          </View>
        )}

        <SignOutButton onPress={() => router.push('/sign-out')} />
      </View>
    </View>
  );
}

/** Rosso pieno: si distingue da tutto il resto. Non esce subito, apre la conferma. */
function SignOutButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityHint="Asks you to confirm before signing out"
      pressScale={0.98}
      onPress={onPress}
      className="h-14 flex-row items-center justify-center gap-2.5 rounded-2xl"
      style={{
        backgroundColor: theme.dangerFill,
        shadowColor: theme.dangerFill,
        shadowOpacity: 0.28,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
        elevation: 4,
      }}>
      <LogOut size={20} color={theme.onDangerFill} strokeWidth={2} />
      <Typography type="body" weight="semibold" style={{ color: theme.onDangerFill }}>
        Sign out
      </Typography>
    </AnimatedPressable>
  );
}
