import type { MyRegistrationResponse } from '@/features/auth/meter-api';

import { meterCardContent } from './constants';

export type MeterCardState = {
  title: string;
  message: string;
  /** Opens the smart meter screen. No button when empty. */
  action?: string;
};

type MeterCardInput = {
  /** `undefined` while loading. */
  registration: MyRegistrationResponse | undefined;
  failed: boolean;
};

/** What to tell a user who has no house yet. */
export function getMeterCard({ registration, failed }: MeterCardInput): MeterCardState | undefined {
  if (!registration) return failed ? meterCardContent.unavailable : undefined;

  if (!registration.has_meter) return meterCardContent.none;

  const withId = (card: MeterCardState) => ({
    ...card,
    message: `${registration.meter_id ?? ''}\n${card.message}`,
  });

  switch (registration.approval_status) {
    case 'DEWA_APPROVAL_PENDING':
      return withId(meterCardContent.pending);

    case 'APPROVED':
      return withId(meterCardContent.approved);

    case 'REJECTED':
      return withId(meterCardContent.rejected);

    case 'EXPIRED':
      return withId(meterCardContent.expired);

    default:
      return withId(failed ? meterCardContent.unavailable : meterCardContent.checking);
  }
}
