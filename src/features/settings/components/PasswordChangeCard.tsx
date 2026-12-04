import { useState } from 'react';
import { View } from 'react-native';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  isValidNewPassword,
} from '@/features/auth/utils';
import { useSignOut } from '@/features/auth/use-sign-out';
import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { ConfirmDialog } from '@/shared/components/ui/ConfirmDialog';
import { FieldMessage } from '@/shared/components/ui/FieldMessage';
import { Input } from '@/shared/components/ui/Input';

import { changePassword } from '@/features/auth/api';

import { getAccountActionError } from '../utils';

export function PasswordChangeCard() {
  const signOut = useSignOut();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [changed, setChanged] = useState(false);

  const submit = async () => {
    if (!currentPassword || !newPassword) {
      setError('Enter your current and new password.');
      return;
    }
    if (!isValidNewPassword(newPassword)) {
      setError(
        `Password must be ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_LENGTH} characters, with a letter and a number.`,
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChanged(true);
    } catch (submitError) {
      setError(getAccountActionError(submitError, 'password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <View className="gap-3">
        <View className="gap-1">
          <AppText className="text-[15px] font-body-bold">Change password</AppText>
          <AppText className="text-xs" tone="textSecondary">
            Choose a new password for your account.
          </AppText>
        </View>
        <Input
          accessibilityLabel="Current password"
          placeholder="Current password"
          secureTextEntry
          value={currentPassword}
          onChangeText={setCurrentPassword}
          autoCapitalize="none"
        />
        <Input
          accessibilityLabel="New password"
          placeholder="New password"
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
          autoCapitalize="none"
          maxLength={PASSWORD_MAX_LENGTH}
        />
        <Input
          accessibilityLabel="Confirm new password"
          placeholder="Confirm new password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          autoCapitalize="none"
          maxLength={PASSWORD_MAX_LENGTH}
        />
        <FieldMessage error={error} />
        <Button
          title={loading ? 'Updating…' : 'Update password'}
          variant="accent"
          disabled={loading}
          onPress={submit}
        />
      </View>

      <ConfirmDialog
        visible={changed}
        title="Password changed"
        message="Please sign in again."
        confirmLabel="Sign in"
        onConfirm={() => {
          setChanged(false);
          void signOut();
        }}
      />
    </Card>
  );
}
