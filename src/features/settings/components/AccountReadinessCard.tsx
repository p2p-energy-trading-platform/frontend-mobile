import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { readinessItems } from '../constants';
import type { ReadinessStatus } from '../types';
import { getReadinessProgress } from '../utils';

export function AccountReadinessCard({
  emailStatus,
  kycStatus,
}: {
  emailStatus: string;
  kycStatus?: string;
}) {
  const { theme } = useTheme();
  const emailVerified = emailStatus.toUpperCase() === 'ACTIVE';
  const kycApproved =
    kycStatus?.toUpperCase() === 'VERIFIED' || kycStatus?.toUpperCase() === 'APPROVED';
  const kycSubmitted = Boolean(kycStatus?.trim());
  const items = readinessItems.map((item) => {
    if (item.title === 'Email') {
      return {
        ...item,
        status: emailVerified ? 'Verified' : 'Pending verification',
        hint: emailVerified ? 'Ready for sign-in' : 'Confirm your email address',
        tone: emailVerified ? ('success' as const) : ('warning' as const),
        done: emailVerified,
      };
    }
    if (item.title === 'Identity / KYC') {
      return {
        ...item,
        status: kycApproved ? 'Approved' : kycSubmitted ? 'Pending' : 'Not submitted',
        hint: kycApproved
          ? 'Identity confirmed'
          : kycSubmitted
            ? 'Verification is in progress'
            : 'Submit your identity documents to begin verification',
        tone: kycApproved ? ('success' as const) : ('warning' as const),
        done: kycApproved,
      };
    }
    return item;
  });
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
