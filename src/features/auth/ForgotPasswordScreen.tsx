import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { TextField } from '@/shared/components/ui/TextField';
import { useGoBack } from '@/shared/hooks/use-go-back';

import { AuthButton } from './components/AuthButton';
import { AuthFooter } from './components/AuthFooter';
import { AuthHeader } from './components/AuthHeader';
import { AuthLayout } from './components/AuthLayout';
import { AuthMessage } from './components/AuthMessage';
import { IconBadge } from './components/IconBadge';
import { LogoMark } from './components/LogoMark';
import { forgotPasswordContent } from './constants';
import { useForgotPassword } from './password-reset-hooks';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const form = useForgotPassword();

  return (
    <AuthLayout
      spacing="normal"
      onBack={goBack}
      topBarRight={<LogoMark />}
      footer={
        <AuthFooter
          prompt={forgotPasswordContent.footerPrompt}
          actionLabel={forgotPasswordContent.footerAction}
          onAction={() => router.replace('/sign-in')}
        />
      }
    >
      <AuthHeader
        compact
        icon={<IconBadge icon="mark-email-unread" />}
        title={forgotPasswordContent.title}
        subtitle={forgotPasswordContent.subtitle}
      />

      <View className="gap-5">
        <TextField
          label={forgotPasswordContent.emailLabel}
          placeholder={forgotPasswordContent.emailPlaceholder}
          value={form.email}
          onChangeText={form.setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={form.emailError}
        />

        <AuthMessage message={form.formError} />
        <AuthMessage message={form.notice} tone="success" />
        <AuthButton
          title={form.submitting ? forgotPasswordContent.submitting : forgotPasswordContent.submit}
          disabled={form.submitting}
          onPress={() => void form.submit()}
        />
      </View>
    </AuthLayout>
  );
}
