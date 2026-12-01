import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';

import type { MeterCardState } from '../meter-card';

type MeterStatusCardProps = MeterCardState & {
  onAction: () => void;
};

/** Shown until the user has a house: connect a meter, or follow its approval. */
export function MeterStatusCard({ title, message, action, onAction }: MeterStatusCardProps) {
  return (
    <Card>
      <View accessibilityLiveRegion="polite" className="gap-3">
        <View className="gap-1">
          <AppText preset="bodySemibold">{title}</AppText>

          <AppText preset="caption" tone="textSecondary">
            {message}
          </AppText>
        </View>

        {action ? <Button variant="accent" title={action} onPress={onAction} /> : null}
      </View>
    </Card>
  );
}
