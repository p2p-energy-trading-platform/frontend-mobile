import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Input } from '@/shared/components/ui/Input';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

type DisplayNameCardProps = {
  displayName: string;
  onSave: (value: string) => void;
};

export function DisplayNameCard({ displayName, onSave }: DisplayNameCardProps) {
  const { theme } = useTheme();
  const [draft, setDraft] = useState(displayName);
  const [editing, setEditing] = useState(false);

  const save = () => {
    const value = draft.trim();
    if (!value) {
      Alert.alert('Name required', 'Enter a display name before saving.');
      return;
    }
    onSave(value);
    setEditing(false);
  };

  return (
    <Card>
      <View className="gap-3">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <AppText className="text-[15px] font-body-bold">Display name</AppText>
            <AppText className="font-body text-xs leading-[18px]" tone="textSecondary">
              This is how your name appears to other GridX participants.
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraft(displayName);
              setEditing((value) => !value);
            }}
            className="rounded-lg px-3 py-2"
            style={{ backgroundColor: theme.surfaceAlt }}
          >
            <AppText className="font-body-semibold" tone="accent">
              {editing ? 'Cancel' : 'Edit'}
            </AppText>
          </Pressable>
        </View>
        {editing ? (
          <View className="gap-2">
            <Input accessibilityLabel="Display name" value={draft} onChangeText={setDraft} />
            <Button title="Save name" variant="accent" onPress={save} />
          </View>
        ) : (
          <AppText className="text-sm font-body-semibold">{displayName}</AppText>
        )}
      </View>
    </Card>
  );
}
