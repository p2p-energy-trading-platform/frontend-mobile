import type { ApprovalStatus } from '@/features/auth/meter-api';
import type { MeterRegistration } from '@/features/auth/meter-storage';

import { meterCardContent } from './constants';

/** The IoT service stops asking DEWA after 10 minutes; one extra minute covers delays. */
const PENDING_LIMIT_MS = 11 * 60_000;

export type MeterCardState = {
  title: string;
  message: string;
  /** Opens the smart meter screen. No button when empty. */
  action?: string;
};

type MeterCardInput = {
  /** `undefined` while loading, `null` when this phone has sent no claim. */
  registration: MeterRegistration | null | undefined;
  status?: ApprovalStatus;
  statusFailed: boolean;
  now?: Date;
};

/** What to tell a user who has no house yet. */
export function getMeterCard({
  registration,
  status,
  statusFailed,
  now = new Date(),
}: MeterCardInput): MeterCardState | undefined {
  if (registration === undefined) return undefined;

  if (registration === null) return meterCardContent.none;

  const { meterId, submittedAt } = registration;
  const withId = (card: MeterCardState) => ({ ...card, message: `${meterId}\n${card.message}` });

  switch (status) {
    case 'DEWA_APPROVAL_PENDING':
      return withId(
        now.getTime() - Date.parse(submittedAt) > PENDING_LIMIT_MS
          ? meterCardContent.delayed
          : meterCardContent.pending,
      );

    case 'APPROVED':
      return withId(meterCardContent.approved);

    case 'REJECTED':
      return withId(meterCardContent.rejected);

    case 'EXPIRED':
      return withId(meterCardContent.expired);

    default:
      return withId(statusFailed ? meterCardContent.unavailable : meterCardContent.checking);
  }
}
