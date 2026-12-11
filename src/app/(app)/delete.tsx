import { router, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { Button } from 'panelui-native/components/button';
import { Typography } from 'panelui-native/components/typography';
import { useState } from 'react';
import { View } from 'react-native';

import { deleteEvent } from '@/data/events';
import { deleteNews } from '@/data/news';
import { useTheme } from '@/hooks/use-theme';

type Params = {
  /** Cosa si cancella. */
  kind: 'event' | 'news';
  id: string;
  title?: string;
};

/**
 * Sheet di conferma per cancellare un evento o una news (solo moderatori e admin, dalla pagina
 * dell'evento o della news; vedi src/app/(app)/_layout.tsx). Cancellato, chiude lo sheet e la
 * pagina che c'era sotto: si torna da dove si era arrivati (home, Eventi o News).
 */
export default function DeleteSheet() {
  const { kind, id, title } = useLocalSearchParams<Params>();
  const theme = useTheme();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string>();
  const what = kind === 'news' ? 'news' : 'event';
  const name = title ? `“${title}”` : `The ${what}`;

  async function confirm() {
    setError(undefined);
    setDeleting(true);
    try {
      if (kind === 'news') await deleteNews(id);
      else await deleteEvent(id);
      // Via lo sheet e la pagina di ciò che non c'è più.
      router.dismiss(2);
    } catch {
      setError(`Couldn’t delete the ${what}. Check your connection and try again.`);
      setDeleting(false);
    }
  }

  return (
    <View className="items-center gap-4 px-5 pb-6 pt-9">
      <View
        className="h-16 w-16 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.dangerSoft }}>
        <Trash2 size={28} color={theme.danger} strokeWidth={2} />
      </View>

      <View className="items-center gap-2">
        <Typography type="h4" className="text-center">
          {`Delete this ${what}?`}
        </Typography>
        <Typography type="body-sm" className="max-w-80 text-center text-muted-foreground">
          {`${name} disappears for everyone on the campus. This can’t be undone.`}
        </Typography>
      </View>

      {error ? (
        <Typography type="body-sm" className="text-center text-destructive-foreground">
          {error}
        </Typography>
      ) : null}

      <View className="mt-2 gap-2.5 self-stretch">
        <Button variant="destructive" size="lg" fullWidth loading={deleting} onPress={confirm}>
          {`Delete ${what}`}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          disabled={deleting}
          onPress={() => router.back()}>
          Cancel
        </Button>
      </View>
    </View>
  );
}
