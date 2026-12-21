export const signInContent = {
  title: 'Welcome back',
  subtitle: 'Sign in to your GridX account.',
  emailLabel: 'Email address',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  forgotPassword: 'Forgot password?',
  submit: 'Sign in',
  divider: 'or continue with',
  footerPrompt: 'Don’t have an account?',
  footerAction: 'Create account',
};

export const forgotPasswordContent = {
  title: 'Forgot password?',
  subtitle: "Enter your email address and we'll send you a link to reset your password.",
  emailLabel: 'Email address',
  emailPlaceholder: 'you@example.com',
  submit: 'Send reset link',
  submitting: 'Sending...',
  success: 'If an account exists for that email, a password-reset link will be sent.',
  error: "We couldn't send a reset link. Please try again.",
  footerPrompt: 'Remember your password?',
  footerAction: 'Sign in',
};

export const resetPasswordContent = {
  title: 'Reset password',
  subtitle: 'Create a new password for your GridX account.',
  passwordLabel: 'New password',
  passwordPlaceholder: 'Enter your new password',
  confirmationLabel: 'Confirm new password',
  confirmationPlaceholder: 'Re-enter your new password',
  passwordHint: 'At least 8 characters, with a letter and a number.',
  submit: 'Reset password',
  submitting: 'Resetting...',
  missingToken: 'This password-reset link is invalid or missing its token.',
  requestLinkPrompt: 'Link expired or already used?',
  requestLinkAction: 'Request a new link',
  error: "We couldn't reset your password. Please try again.",
  success: 'Your password has been reset. You can now sign in.',
  footerPrompt: 'Remember your password?',
  footerAction: 'Sign in',
};

/** Steps in the sign-up flow: account, verify email, KYC, smart meter. */
export const AUTH_TOTAL_STEPS = 4;

export const signUpContent = {
  title: 'Create your account',
  subtitle: 'Enter your full legal name, email and choose a password.',
  fullNameLabel: 'Full name',
  fullNamePlaceholder: 'Enter your full name',
  emailLabel: 'Email address',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Create a strong password',
  passwordHint: 'At least 8 characters, with a letter and a number.',
  confirmationLabel: 'Confirm password',
  confirmationPlaceholder: 'Re-enter your password',
  termsLabel: 'I agree to the Terms of Service and Privacy Policy.',
  termsPrefix: 'I agree to the ',
  termsLink: 'Terms of Service',
  termsJoin: ' and ',
  privacyLink: 'Privacy Policy',
  submit: 'Create account',
  divider: 'or continue with',
  footerPrompt: 'Already have an account?',
  footerAction: 'Sign in',
};

/** Wait time before another verification code can be requested. */
export const RESEND_COOLDOWN_SECONDS = 60;

export const verifyEmailContent = {
  title: 'Verify your email',
  subtitlePrefix: 'We sent a 6-digit code to ',
  fallbackRecipient: 'your email address',
  hint: 'The code expires in 10 minutes. Check your spam folder if you don’t see it.',
  submit: 'Verify email',
  resendPrompt: 'Didn’t get a code?',
  resendAction: 'Resend code',
  resendingAction: 'Sending…',
  resendCooldownAction: (seconds: number) => `Resend code in ${seconds}s`,
  resendNotice: 'We sent a new code to your email address.',
  footerPrompt: 'Wrong email?',
  footerAction: 'Change email address',
};

export const KYC_MAX_FILE_SIZE_MB = 10;

export const KYC_ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'] as const;

export const kycContent = {
  title: 'Verify your identity',
  subtitle:
    'Required by Sri Lanka regulations before you can trade or use the wallet. Takes about 2 minutes.',
  fullNameLabel: 'Full legal name',
  fullNamePlaceholder: 'As shown on your NIC',
  nicLabel: 'NIC ID number',
  nicPlaceholder: '123456789V or 200012345678',
  dateOfBirthLabel: 'Date of birth',
  dateOfBirthPlaceholder: 'DD / MM / YYYY',
  documentsLabel: 'Document',
  documentsHint: `JPG, PNG or PDF · max ${KYC_MAX_FILE_SIZE_MB} MB`,
  browse: 'Browse',
  replace: 'Replace',
  pickerError: 'Could not open the file picker. Please try again.',
  documentRequired: 'Upload this document',
  submit: 'Submit for verification',
  submitting: 'Submitting…',
  uploadError: 'We couldn’t upload your document. Please try again.',
  extract: 'Extract details from NIC',
  extracting: 'Extracting details…',
  extractDone: 'Details extracted. Review and correct them before submitting.',
  extractPartial:
    'Some details were extracted. Review them and enter any missing details before submitting.',
  extractEmpty:
    'Could not read any details from this image. Enter them manually or try a clearer, well-lit image.',
  extractFailed: 'Could not extract the details. Enter them manually and continue.',
  skip: 'Skip for now, verify later in Settings',
};

export const KYC_DOCUMENTS = [
  { key: 'nic', title: 'NIC ID', description: 'Name and ID number visible' },
] as const;

/** The same limit as the web app and the gateway. */
export const METER_ID_MAX_LENGTH = 100;

export const smartMeterContent = {
  title: 'Connect your smart meter',
  subtitle:
    'Link your DEWA meter for real-time generation and usage data. You can also do this later from Profile.',
  meterIdLabel: 'Smart meter ID',
  meterIdPlaceholder: 'e.g. meter-grid01-house0001',
  meterIdHint: 'Enter it exactly as shown, including capital and small letters.',
  meterIdError: 'Enter your smart meter ID',
  confirmTitle: 'Check your meter ID',
  confirmWarning: 'If a wrong ID is approved, you may not be able to connect another meter.',
  confirmCancel: 'Edit',
  confirmSend: 'Send request',
  alreadyLinked: 'This meter is already linked to another account.',
  submit: 'Send for approval',
  submitting: 'Sending…',
  skip: 'Skip for now, connect your meter later from Profile',
};
