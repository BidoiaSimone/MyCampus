import { University } from 'lucide-react-native';
import { Button } from 'panelui-native/components/button';
import { EmptyState } from 'panelui-native/components/empty-state';

import { useTheme } from '@/hooks/use-theme';

/** Home (e mappa) senza campus: il pulsante porta al profilo, l'unico posto dove si sceglie. */
export function NoCampus({ onChoose }: { onChoose: () => void }) {
  const theme = useTheme();

  return (
    <EmptyState>
      <EmptyState.Header>
        <EmptyState.Media variant="icon">
          <University size={20} color={theme.text} strokeWidth={1.75} />
        </EmptyState.Media>
        <EmptyState.Title>No campus selected</EmptyState.Title>
        <EmptyState.Description>
          Choose the campus you study at from your profile, so MyCampus can guide you around it.
        </EmptyState.Description>
      </EmptyState.Header>
      <EmptyState.Content>
        <Button size="lg" fullWidth onPress={onChoose}>
          Go to your profile
        </Button>
      </EmptyState.Content>
    </EmptyState>
  );
}
