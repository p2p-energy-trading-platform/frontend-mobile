import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import type { SessionUser } from '@/store/app-store';

import type { ReadinessStatus } from '../types';
import { getReadinessItems, getReadinessProgress } from '../utils';

export function AccountReadinessCard({
  emailStatus,
  kycStatus,
}: {
  emailStatus: string;
  kycStatus?: SessionUser['kycStatus'];
}) {
  const { theme } = useTheme();
  const items = getReadinessItems(emailStatus, kycStatus);
  const { done, total } = getReadinessProgress(items);
  const toneColor = (tone: ReadinessStatus) => {
    if (tone === 'success') return theme.success;
    if (tone === 'warning') return theme.warning;
    return theme.feedback.info.icon;
  };

  return (
    <Card compact>
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <AppText className="text-sm font-body-bold">Account readiness</AppText>
          <AppText className="text-xs font-body-bold" style={{ color: theme.success }}>
            {done} of {total} ready
          </AppText>
        </View>
        <View className="flex-row flex-wrap gap-2">
          {items.map((item) => {
            const color = toneColor(item.tone);

            return (
              <View
                key={item.title}
                className="min-h-[100px] flex-1 basis-[46%] gap-2 rounded-xl border p-3"
                style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
              >
                <View className="flex-row items-center gap-2">
                  <Icon name={item.icon} size={15} color={color} />
                  <AppText
                    className="font-body flex-1 text-[11px]"
                    tone="textSecondary"
                    numberOfLines={1}
                  >
                    {item.title}
                  </AppText>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                  <AppText
                    className="shrink text-xs font-body-bold"
                    style={{ color }}
                    numberOfLines={1}
                  >
                    {item.status}
                  </AppText>
                </View>
                <AppText className="font-body text-[10px]" tone="textTertiary" numberOfLines={1}>
                  {item.hint}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>
    </Card>
  );
}
