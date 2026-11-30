import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { FieldMessage } from '@/shared/components/ui/FieldMessage';
import { Input } from '@/shared/components/ui/Input';

import { changePassword } from '@/features/auth/api';

import { getAccountActionError } from '../utils';

export function PasswordChangeCard() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async () => {
    if (!currentPassword || !newPassword) {
      setError('Enter your current and new password.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Your new password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Your password was changed.');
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
          <AppText className="text-[15px] font-bold">Change password</AppText>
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
        />
        <Input
          accessibilityLabel="Confirm new password"
          placeholder="Confirm new password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          autoCapitalize="none"
        />
        <FieldMessage error={error} />
        {success ? (
          <AppText className="text-xs" tone="accent">
            {success}
          </AppText>
        ) : null}
        <Button
          title={loading ? 'Updating…' : 'Update password'}
          variant="accent"
          disabled={loading}
          onPress={submit}
        />
      </View>
    </Card>
  );
}
