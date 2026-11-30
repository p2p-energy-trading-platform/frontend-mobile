import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { disabledSettingsSections } from '../constants';

export function ProfileSectionSelect() {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View className="gap-2">
      <AppText
        className="ml-1 text-[11px] font-body-bold uppercase tracking-wider"
        tone="textTertiary"
      >
        Section
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings section: Profile"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        className="h-12 flex-row items-center justify-between rounded-xl border px-4"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        <View className="flex-row items-center gap-3">
          <Icon name="person" size={18} color={theme.accent} />
          <AppText className="font-body-semibold">Profile</AppText>
        </View>
        <Icon name="keyboard-arrow-down" size={18} color={theme.textSecondary} />
      </Pressable>
      {open ? (
        <View
          className="gap-1 rounded-xl border p-2"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <AppText className="px-2.5 py-2 font-body-semibold" tone="accent">
            Profile
          </AppText>
          {disabledSettingsSections.map((section) => (
            <AppText
              key={section}
              accessibilityState={{ disabled: true }}
              className="font-body px-2.5 py-2 text-sm"
              tone="textTertiary"
            >
              {section} · Coming soon
            </AppText>
          ))}
        </View>
      ) : null}
    </View>
  );
}
