import { useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { ConfirmDialog } from '@/shared/components/ui/ConfirmDialog';
import { TextField } from '@/shared/components/ui/TextField';
import { useGoBack } from '@/shared/hooks/use-go-back';

import { AuthButton } from './components/AuthButton';
import { AuthHeader } from './components/AuthHeader';
import { AuthLayout } from './components/AuthLayout';
import { AuthMessage } from './components/AuthMessage';
import { StepIndicator } from './components/StepIndicator';
import { AUTH_TOTAL_STEPS, METER_ID_MAX_LENGTH, smartMeterContent } from './constants';
import { useSmartMeter } from './hooks';

export default function SmartMeterScreen() {
  const goBack = useGoBack();
  const form = useSmartMeter();
  const { flow } = useLocalSearchParams<{ flow?: string }>();
  const isSignUp = flow === 'signup';

  return (
    <AuthLayout
      spacing="tight"
      onBack={goBack}
      topBarRight={isSignUp ? <StepIndicator step={4} total={AUTH_TOTAL_STEPS} /> : null}
      footer={
        isSignUp ? (
          <View className="items-center px-6 pt-2">
            <Pressable accessibilityRole="link" hitSlop={8} onPress={form.skip}>
              <AppText preset="bodyMedium" tone="textSecondary">
                {smartMeterContent.skip}
              </AppText>
            </Pressable>
          </View>
        ) : null
      }
    >
      <AuthHeader compact title={smartMeterContent.title} subtitle={smartMeterContent.subtitle} />

      <TextField
        label={smartMeterContent.meterIdLabel}
        placeholder={smartMeterContent.meterIdPlaceholder}
        helper={smartMeterContent.meterIdHint}
        value={form.meterId}
        onChangeText={form.setMeterId}
        onBlur={form.touchMeterId}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={METER_ID_MAX_LENGTH}
        editable={!form.submitting}
        error={form.meterIdError}
      />

      <AuthMessage message={form.formError} />

      <AuthButton
        title={form.submitting ? smartMeterContent.submitting : smartMeterContent.submit}
        disabled={!form.canSubmit || form.submitting || form.entering}
        onPress={form.submit}
      />

      <ConfirmDialog
        visible={form.confirmationVisible}
        title={smartMeterContent.confirmTitle}
        message={`${form.confirmationMeterId}\n\n${smartMeterContent.confirmWarning}`}
        confirmLabel={smartMeterContent.confirmSend}
        cancelLabel={smartMeterContent.confirmCancel}
        onCancel={form.cancelSubmit}
        onConfirm={form.confirmSubmit}
      />
    </AuthLayout>
  );
}
