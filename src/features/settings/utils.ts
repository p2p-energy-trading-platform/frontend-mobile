import { ApiError } from '@/lib/api-client';
import type { SessionUser } from '@/store/app-store';

import { readinessItems } from './constants';
import type { ReadinessItem, ReadinessProgress } from './types';

const KYC_READINESS = {
  VERIFIED: { status: 'Approved', hint: 'Identity confirmed', tone: 'success', done: true },
  PENDING: { status: 'Pending', hint: 'Verification is in progress', tone: 'warning', done: false },
  REJECTED: {
    status: 'Rejected',
    hint: 'Submit your documents again',
    tone: 'warning',
    done: false,
  },
  NONE: {
    status: 'Not submitted',
    hint: 'Submit your identity documents',
    tone: 'warning',
    done: false,
  },
} as const;

export function getReadinessItems(
  accountStatus: string | undefined,
  kycStatus: SessionUser['kycStatus'],
): ReadinessItem[] {
  const emailVerified = accountStatus === 'ACTIVE';

  return readinessItems.map((item) => {
    if (item.title === 'Email' && !emailVerified) {
      return {
        ...item,
        status: 'Pending verification',
        hint: 'Confirm your email address',
        tone: 'warning',
        done: false,
      };
    }

    if (item.title === 'Identity / KYC') {
      return { ...item, ...KYC_READINESS[kycStatus ?? 'NONE'] };
    }

    return item;
  });
}

export function getReadinessProgress(items: readonly ReadinessItem[]): ReadinessProgress {
  const done = items.filter((item) => item.done).length;
  const total = items.length;

  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    next: items.find((item) => !item.done),
  };
}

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
