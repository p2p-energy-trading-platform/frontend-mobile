import type { MyRegistrationResponse } from '@/features/auth/meter-api';

import type { House } from './api';
import { meterCardContent, meterSummaryContent } from './constants';

export type MeterCardState = {
  title: string;
  message: string;
  /** Defines which flow the card action opens. */
  action?: string;
  actionType?: 'connect' | 'reverify';
  changeMeterLabel?: string;
};

type MeterCardInput = {
  /** `undefined` while loading or when it could not be loaded. */
  registration: MyRegistrationResponse | undefined;
  failed: boolean;
  housesFailed?: boolean;
};

/** What to tell a user who has no house yet. */
export function getMeterCard({
  registration,
  failed,
  housesFailed = false,
}: MeterCardInput): MeterCardState | undefined {
  if (!registration) return failed ? meterCardContent.unavailable : undefined;

  if (!registration.has_meter)
    return housesFailed ? meterCardContent.unknown : meterCardContent.none;

  const withId = (card: MeterCardState) => ({
    ...card,
    message: `${registration.meter_id ?? ''}\n${card.message}`,
  });

  switch (registration.approval_status) {
    case 'DEWA_APPROVAL_PENDING':
      return withId(meterCardContent.pending);

    case 'APPROVED':
      return withId(housesFailed ? meterCardContent.approvedUnknown : meterCardContent.approved);

    case 'REJECTED':
      return withId(meterCardContent.rejected);

    case 'EXPIRED':
      return withId(meterCardContent.expired);

    default:
      return withId(meterCardContent.checking);
  }
}

export function getMeterSummary(
  house: Pick<House, 'meterStatus'> | undefined,
  card: MeterCardState | undefined,
) {
  if (house) {
    return house.meterStatus === 'online'
      ? meterSummaryContent.online
      : meterSummaryContent.offline;
  }

  return card?.title ?? meterSummaryContent.loading;
}
