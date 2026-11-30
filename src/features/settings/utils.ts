import { ApiError } from '@/lib/api-client';

export type AccountAction = 'profile' | 'password' | 'email';

export function getAccountActionError(error: unknown, action: AccountAction): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  }

  const code = error.code.toUpperCase();
  const message = error.message.toLowerCase();
  if (
    action === 'password' &&
    (code.includes('CURRENT_PASSWORD') ||
      code.includes('WRONG_PASSWORD') ||
      /current password/.test(message))
  ) {
    return 'Your current password is incorrect.';
  }
  if (
    action === 'email' &&
    (code.includes('INVALID_EMAIL') || (error.status === 400 && /email/.test(message)))
  ) {
    return 'Enter a valid email address that is not already in use.';
  }
  return error.message;
}
