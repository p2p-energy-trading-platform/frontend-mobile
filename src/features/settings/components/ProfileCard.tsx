import { useState } from 'react';
import { Alert, Image, Pressable, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { getMemberSince } from '@/features/auth/account-display';
import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

type ProfileCardProps = {
  displayName: string;
  initials: string;
  createdAt?: string;
};

export function ProfileCard({ displayName, initials, createdAt }: ProfileCardProps) {
  const { theme } = useTheme();
  const [avatarUri, setAvatarUri] = useState<string | undefined>();
  const memberSince = getMemberSince(createdAt);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Allow photo library access to upload a profile photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) setAvatarUri(result.assets[0].uri);
  };

  return (
    <Card>
      <View className="items-center gap-2 py-1">
        <View
          className="relative h-24 w-24 items-center justify-center overflow-visible rounded-full"
          style={{ backgroundColor: theme.accent }}
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} className="h-24 w-24 rounded-full" />
          ) : (
            <AppText className="text-2xl font-body-bold" style={{ color: theme.accentForeground }}>
              {initials}
            </AppText>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose profile photo"
            onPress={pickPhoto}
            className="absolute bottom-0 right-0 h-9 w-9 items-center justify-center rounded-full border-2"
            style={{ backgroundColor: theme.surfaceSecondary, borderColor: theme.surface }}
          >
            <Icon name="camera" size={16} color={theme.text} />
          </Pressable>
        </View>
        <AppText className="text-lg font-body-bold">{displayName}</AppText>
        {memberSince ? (
          <AppText className="font-body text-xs" tone="textSecondary">
            Member since {memberSince}
          </AppText>
        ) : null}
        <Pressable accessibilityRole="button" onPress={pickPhoto} className="py-1">
          <AppText className="text-[13px] font-body-semibold" tone="accent">
            Upload photo
          </AppText>
        </Pressable>
      </View>
    </Card>
  );
}
