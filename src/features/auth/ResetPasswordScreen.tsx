import { View } from 'react-native';
import { useRouter } from 'expo-router';

import { PasswordField } from './components/PasswordField';
import { AuthButton } from './components/AuthButton';
import { AuthFooter } from './components/AuthFooter';
import { AuthHeader } from './components/AuthHeader';
import { AuthLayout } from './components/AuthLayout';
import { AuthMessage } from './components/AuthMessage';
import { IconBadge } from './components/IconBadge';
import { LogoMark } from './components/LogoMark';
import { PromptLink } from './components/PromptLink';
import { resetPasswordContent } from './constants';
import { useResetPassword } from './password-reset-hooks';
import { useGoBack } from '@/shared/hooks/use-go-back';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const form = useResetPassword();

  return (
    <AuthLayout
      spacing="normal"
      onBack={goBack}
      topBarRight={<LogoMark />}
      footer={
        !form.completed ? (
          <AuthFooter
            prompt={resetPasswordContent.footerPrompt}
            actionLabel={resetPasswordContent.footerAction}
            onAction={form.signIn}
          />
        ) : null
      }
    >
      <AuthHeader
        compact
        icon={<IconBadge icon="lock" />}
        title={resetPasswordContent.title}
        subtitle={resetPasswordContent.subtitle}
      />

      {form.completed ? (
        <View className="gap-5">
          <AuthMessage message={resetPasswordContent.success} tone="success" />
          <AuthButton title={resetPasswordContent.footerAction} onPress={form.signIn} />
        </View>
      ) : (
        <View className="gap-5">
          <PasswordField
            label={resetPasswordContent.passwordLabel}
            placeholder={resetPasswordContent.passwordPlaceholder}
            helper={resetPasswordContent.passwordHint}
            value={form.password}
            onChangeText={form.setPassword}
            autoComplete="new-password"
            textContentType="newPassword"
            error={form.passwordError}
          />

          <PasswordField
            label={resetPasswordContent.confirmationLabel}
            placeholder={resetPasswordContent.confirmationPlaceholder}
            value={form.confirmation}
            onChangeText={form.setConfirmation}
            autoComplete="new-password"
            textContentType="newPassword"
            error={form.confirmationError}
          />

          <AuthMessage message={form.token ? undefined : resetPasswordContent.missingToken} />
          <AuthMessage message={form.formError} />
          {(!form.token || form.formError) && (
            <PromptLink
              prompt={resetPasswordContent.requestLinkPrompt}
              actionLabel={resetPasswordContent.requestLinkAction}
              onAction={() => router.push('/forgot-password')}
            />
          )}
          <AuthButton
            title={form.submitting ? resetPasswordContent.submitting : resetPasswordContent.submit}
            disabled={!form.token || form.submitting}
            onPress={() => void form.submit()}
          />
        </View>
      )}
    </AuthLayout>
  );
}
