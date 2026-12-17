import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

type StateCardProps = {
  title: string;
  message?: string;
  /** Shows a spinner instead of a button. */
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

/** One card for the loading, empty and error states of the live data. */
export function StateCard({ title, message, loading, actionLabel, onAction }: StateCardProps) {
  const { theme } = useTheme();

  return (
    <Card>
      <View accessibilityLiveRegion="polite" className="items-center gap-3 py-4">
        {loading ? <ActivityIndicator color={theme.textSecondary} /> : null}

        <View className="items-center gap-1">
          <AppText preset="bodySemibold">{title}</AppText>

          {message ? (
            <AppText preset="caption" tone="textSecondary" style={{ textAlign: 'center' }}>
              {message}
            </AppText>
          ) : null}
        </View>

        {actionLabel && onAction ? (
          <Button variant="accent" title={actionLabel} onPress={onAction} />
        ) : null}
      </View>
    </Card>
  );
}

export const liveDataContent = {
  loading: { title: 'Loading…' },
  error: {
    title: 'Could not load your energy data',
    message: 'Check your connection and try again.',
    action: 'Retry',
  },
  noReading: {
    title: 'Waiting for the first reading',
    message: 'Your meter has not sent data yet. This page updates by itself.',
  },
  noData: {
    title: 'No readings for this period',
    message: 'Try another day, week or month.',
  },
} as const;
