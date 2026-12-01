import UniversityIcon from '@hugeicons/core-free-icons/UniversityIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Button } from 'panelui-native/components/button';
import { EmptyState } from 'panelui-native/components/empty-state';

import { useTheme } from '@/hooks/use-theme';

/** Home senza campus: chi non l'ha ancora scelto viene mandato a sceglierlo nel profilo. */
export function NoCampus({ onChoose }: { onChoose: () => void }) {
  const theme = useTheme();

  return (
    <EmptyState>
      <EmptyState.Header>
        <EmptyState.Media variant="icon">
          <HugeiconsIcon icon={UniversityIcon} size={20} color={theme.text} strokeWidth={1.75} />
        </EmptyState.Media>
        <EmptyState.Title>No campus selected</EmptyState.Title>
        <EmptyState.Description>
          Choose the campus you study at, so MyCampus can guide you around it.
        </EmptyState.Description>
      </EmptyState.Header>
      <EmptyState.Content>
        <Button size="lg" fullWidth onPress={onChoose}>
          Choose your campus
        </Button>
      </EmptyState.Content>
    </EmptyState>
  );
}
