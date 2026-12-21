import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Input } from '@/shared/components/ui/Input';
import { FieldMessage } from '@/shared/components/ui/FieldMessage';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { getAccountActionError } from '../utils';

type DisplayNameCardProps = {
  displayName: string;
  onSave: (value: string) => Promise<void>;
};

export function DisplayNameCard({ displayName, onSave }: DisplayNameCardProps) {
  const { theme } = useTheme();
  const [draft, setDraft] = useState(displayName);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const save = async () => {
    const value = draft.trim();
    if (!value) {
      setError('Enter a name before saving.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await onSave(value);
      setSuccess('Your name was updated.');
      setEditing(false);
    } catch (saveError) {
      setError(getAccountActionError(saveError, 'profile'));
    } finally {
      setSaving(false);
    }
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
              setError('');
              setSuccess('');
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
            <Input
              accessibilityLabel="Display name"
              value={draft}
              onChangeText={setDraft}
              maxLength={100}
            />
            <FieldMessage error={error} />
            <Button
              title={saving ? 'Saving…' : 'Save name'}
              variant="accent"
              disabled={saving}
              onPress={save}
            />
          </View>
        ) : (
          <AppText className="text-sm font-body-semibold">{displayName}</AppText>
        )}
        {success && !editing ? (
          <AppText className="text-xs" tone="accent">
            {success}
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}
