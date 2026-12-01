import { Button } from 'panelui-native/components/button';
import { Typography } from 'panelui-native/components/typography';
import { View } from 'react-native';

type InlineErrorProps = {
  message: string;
  onRetry: () => void;
};

/** Errore dentro una sezione della schermata (non a schermo intero), con "Riprova". */
export function InlineError({ message, onRetry }: InlineErrorProps) {
  return (
    <View className="flex-row items-center justify-between gap-3 rounded-2xl bg-muted p-3">
      <Typography type="body-sm" className="flex-1 text-muted-foreground">
        {message}
      </Typography>
      <Button variant="outline" size="xs" onPress={onRetry}>
        Try again
      </Button>
    </View>
  );
}
