import type { ApprovalStatus } from '@/features/auth/meter-api';
import type { MeterRegistration } from '@/features/auth/meter-storage';

import type { House } from './api';
import { meterCardContent, meterSummaryContent } from './constants';

/** The IoT service stops asking DEWA after 10 minutes; one extra minute covers delays. */
const PENDING_LIMIT_MS = 11 * 60_000;

export type MeterCardState = {
  title: string;
  message: string;
  /** Defines which flow the card action opens. */
  action?: string;
  actionType?: 'connect' | 'reverify';
  changeMeterLabel?: string;
};

type MeterCardInput = {
  /** `undefined` while loading, `null` when this phone has sent no claim. */
  registration: MeterRegistration | null | undefined;
  status?: ApprovalStatus;
  statusFailed: boolean;
  housesFailed?: boolean;
  now?: Date;
};

/** What to tell a user who has no house yet. */
export function getMeterCard({
  registration,
  status,
  statusFailed,
  housesFailed = false,
  now = new Date(),
}: MeterCardInput): MeterCardState | undefined {
  if (registration === undefined) return undefined;

  if (registration === null) return housesFailed ? meterCardContent.unknown : meterCardContent.none;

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
      return withId(housesFailed ? meterCardContent.approvedUnknown : meterCardContent.approved);

    case 'REJECTED':
      return withId(meterCardContent.rejected);

    case 'EXPIRED':
      return withId(meterCardContent.expired);

    default:
      return withId(statusFailed ? meterCardContent.unavailable : meterCardContent.checking);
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
