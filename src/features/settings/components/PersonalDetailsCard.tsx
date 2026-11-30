import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { requestEmailChange } from '@/features/auth/api';
import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { FieldMessage } from '@/shared/components/ui/FieldMessage';
import { Icon } from '@/shared/components/ui/Icon';
import { Input } from '@/shared/components/ui/Input';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { getAccountActionError } from '../utils';

type PersonalDetailsCardProps = {
  email: string;
  legalName: string;
  dateOfBirth: string;
  nationality: string;
  mobile: string;
  residentialAddress: string;
  emirate: string;
};

export function PersonalDetailsCard({
  email,
  legalName,
  dateOfBirth,
  nationality,
  mobile,
  residentialAddress,
  emirate,
}: PersonalDetailsCardProps) {
  const { theme } = useTheme();
  const [changingEmail, setChangingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');

  const details = [
    { label: 'Legal name', value: legalName, locked: true },
    { label: 'Date of birth', value: dateOfBirth, locked: true },
    { label: 'Nationality', value: nationality, locked: true },
    { label: 'Email', value: email, action: 'Change' as const },
    { label: 'Mobile', value: mobile, action: 'Change' as const },
    { label: 'Residential address', value: residentialAddress, action: 'Edit' as const },
    { label: 'Emirate', value: emirate },
  ];

  const submitEmailChange = async () => {
    const value = newEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    if (value.toLowerCase() === email.toLowerCase()) {
      setEmailError('Enter an email address different from your current one.');
      return;
    }

    setEmailLoading(true);
    setEmailError('');
    setEmailSuccess('');
    try {
      await requestEmailChange({ newEmail: value });
      setEmailSuccess(
        `We sent a confirmation link to ${value}. Open it on this device to finish changing your email.`,
      );
      setChangingEmail(false);
      setNewEmail('');
    } catch (submitError) {
      setEmailError(getAccountActionError(submitError, 'email'));
    } finally {
      setEmailLoading(false);
    }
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
        {details.map((item, index) => (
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
                  onPress={() => {
                    if (item.label === 'Email') {
                      setNewEmail('');
                      setEmailError('');
                      setEmailSuccess('');
                      setChangingEmail((value) => !value);
                    } else {
                      Alert.alert(
                        `${item.label} ${item.action.toLowerCase()}`,
                        'This change is not available in the current account service.',
                      );
                    }
                  }}
                  className="px-2 py-2"
                >
                  <AppText className="text-xs font-body-semibold" tone="accent">
                    {item.action}
                  </AppText>
                </Pressable>
              ) : null}
            </View>
            {item.label === 'Email' && changingEmail ? (
              <View className="mt-3 gap-2">
                <Input
                  accessibilityLabel="New email address"
                  placeholder="New email address"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  value={newEmail}
                  onChangeText={setNewEmail}
                />
                <FieldMessage error={emailError} />
                <Button
                  title={emailLoading ? 'Sending…' : 'Send confirmation link'}
                  variant="accent"
                  disabled={emailLoading}
                  onPress={submitEmailChange}
                />
              </View>
            ) : null}
          </View>
        ))}
        {emailSuccess ? (
          <AppText accessibilityRole="alert" className="text-xs leading-5" tone="accent">
            {emailSuccess}
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}
