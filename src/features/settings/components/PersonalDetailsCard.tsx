import { Alert, Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { profileDetails } from '../constants';

export function PersonalDetailsCard() {
  const { theme } = useTheme();

  const handleAction = (action: 'Change' | 'Edit', label: string) => {
    Alert.alert(`${label} ${action.toLowerCase()}`, 'This update will be available soon.');
  };

  return (
    <Card>
      <View className="gap-4">
        <View className="gap-1">
          <AppText className="text-[15px] font-body-bold">Personal details</AppText>
          <AppText className="font-body text-xs" tone="textSecondary">
            Your verified account information
          </AppText>
        </View>
        {profileDetails.map((item, index) => (
          <View key={item.label}>
            {index > 0 ? (
              <View className="mb-3 h-px" style={{ backgroundColor: theme.divider }} />
            ) : null}
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1 gap-1">
                <AppText className="font-body text-[11px]" tone="textSecondary">
                  {item.label}
                </AppText>
                <AppText className="text-[13px] font-body-medium">{item.value}</AppText>
                {item.locked ? (
                  <View className="flex-row items-center gap-1">
                    <Icon name="lock" size={11} color={theme.textTertiary} />
                    <AppText className="font-body text-[10px]" tone="textTertiary">
                      Locked after KYC approval
                    </AppText>
                  </View>
                ) : null}
              </View>
              {item.action ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.action} ${item.label}`}
                  onPress={() => handleAction(item.action!, item.label)}
                  className="px-2 py-2"
                >
                  <AppText className="text-xs font-body-semibold" tone="accent">
                    {item.action}
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
