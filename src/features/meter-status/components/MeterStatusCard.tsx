import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import type { MeterCardState } from '../meter-card';

type MeterStatusCardProps = MeterCardState & {
  /** Opens the smart meter screen. */
  onConnect: () => void;
  onReverify: () => void;
  reverifying: boolean;
  error?: string;
};

/** Shown until the user has a house: connect a meter, or follow its approval. */
export function MeterStatusCard({
  title,
  message,
  action,
  actionType,
  changeMeterLabel,
  onConnect,
  onReverify,
  reverifying,
  error,
}: MeterStatusCardProps) {
  const { theme } = useTheme();

  return (
    <Card>
      <View accessibilityLiveRegion="polite" className="gap-3">
        <View className="gap-1">
          <AppText preset="bodySemibold">{title}</AppText>

          <AppText preset="caption" tone="textSecondary">
            {message}
          </AppText>
        </View>

        {error ? (
          <AppText accessibilityRole="alert" preset="caption" style={{ color: theme.error }}>
            {error}
          </AppText>
        ) : null}

        {action ? (
          <Button
            variant="accent"
            title={reverifying ? 'Sending…' : action}
            disabled={reverifying}
            onPress={actionType === 'reverify' ? onReverify : onConnect}
          />
        ) : null}

        {changeMeterLabel ? (
          <Button title={changeMeterLabel} disabled={reverifying} onPress={onConnect} />
        ) : null}
      </View>
    </Card>
  );
}
