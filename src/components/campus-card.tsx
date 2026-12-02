import { ArrowLeftRight, University } from 'lucide-react-native';
import { Button } from 'panelui-native/components/button';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { View } from 'react-native';

import { CampusMapPreview } from '@/components/campus-map-preview';
import { fetchCampuses } from '@/data/campuses';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';

type CampusCardProps = {
  campusId: string | null;
  /** Apre lo sheet in cui si sceglie (e si conferma) il campus. */
  onChange: () => void;
  onOpenMap: () => void;
};

/**
 * Il campus nel profilo: occupa tutto lo spazio che resta sotto la card dei dati.
 * In alto la mappa (un pulsante che apre quella grande), sotto il nome e "Change campus".
 * Senza campus invita a sceglierne uno.
 */
export function CampusCard({ campusId, onChange, onOpenMap }: CampusCardProps) {
  const theme = useTheme();
  const campuses = useAsync(fetchCampuses, []);

  if (!campusId) {
    return (
      <View
        className="flex-1 items-center justify-center gap-4 rounded-3xl p-6"
        style={{ backgroundColor: theme.profileCard }}>
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-sunflower-soft">
          <University size={26} color={theme.searchIcon} strokeWidth={1.75} />
        </View>
        <View className="items-center gap-1">
          <Typography type="h5" className="text-center">
            No campus selected
          </Typography>
          <Typography type="body-sm" className="text-center text-muted-foreground">
            Choose the campus you study at, so MyCampus can guide you around it.
          </Typography>
        </View>
        <Button size="lg" fullWidth onPress={onChange}>
          Choose your campus
        </Button>
      </View>
    );
  }

  const name = campuses.data?.find((campus) => campus.id === campusId)?.name;

  return (
    <View className="flex-1 gap-3 rounded-3xl p-3.5" style={{ backgroundColor: theme.profileCard }}>
      <CampusMapPreview
        campusId={campusId}
        onOpen={onOpenMap}
        className="min-h-0 flex-1 rounded-2xl"
      />

      <View className="gap-0.5 px-0.5">
        <Typography type="body-xs" className="text-muted-foreground">
          Your campus
        </Typography>
        {campuses.status === 'loading' ? (
          <Skeleton className="h-6 w-56 rounded-md" label="Loading your campus" />
        ) : (
          <Typography type="h5" numberOfLines={2} className="tracking-tight">
            {name ?? 'Unknown campus'}
          </Typography>
        )}
      </View>

      <AnimatedPressable
        accessibilityRole="button"
        accessibilityHint="Opens the list of campuses"
        pressScale={0.98}
        onPress={onChange}
        className="h-12 flex-row items-center justify-center gap-2 rounded-2xl bg-tonal">
        <ArrowLeftRight size={18} color={theme.primary} strokeWidth={2} />
        <Typography type="body" weight="semibold" style={{ color: theme.primary }}>
          Change campus
        </Typography>
      </AnimatedPressable>
    </View>
  );
}
