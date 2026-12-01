import { ApiError } from '@/lib/api-client';

import {
  claimMeter,
  getRegistrationStatus,
  reverifyMeter,
  validateMeter,
  type ApprovalStatus,
} from './meter-api';
import {
  getMeterRegistration,
  saveMeterRegistration,
  type MeterRegistration,
} from './meter-storage';

export type SubmitMeterResult =
  | { outcome: 'sent'; registration: MeterRegistration }
  | { outcome: 'alreadyOwned' }
  | { outcome: 'linkedElsewhere' };

/** A finished request that failed can be sent to DEWA again. */
export function canReverify(status: ApprovalStatus | undefined) {
  return status === 'REJECTED' || status === 'EXPIRED';
}

/** Stores the request and restarts its waiting time. */
async function rememberRequest(
  userId: string | undefined,
  registrationId: string,
  meterId: string,
): Promise<MeterRegistration> {
  const registration = { registrationId, meterId, submittedAt: new Date().toISOString() };

  if (userId) {
    try {
      await saveMeterRegistration(userId, registration);
    } catch {
      // the request was sent, so the user must not be asked to send it again
    }
  }

  return registration;
}

export async function reverifyRegistration(
  userId: string | undefined,
  { registrationId, meterId }: MeterRegistration,
): Promise<MeterRegistration> {
  await reverifyMeter(registrationId, meterId);

  return rememberRequest(userId, registrationId, meterId);
}

/** The saved request for this meter, when it was rejected or has expired. */
async function findFailedRequest(userId: string | undefined, meterId: string) {
  if (!userId) return undefined;

  const saved = await getMeterRegistration(userId);

  if (saved?.meterId !== meterId) return undefined;

  try {
    const { approval_status } = await getRegistrationStatus(saved.registrationId);

    return canReverify(approval_status) ? saved : undefined;
  } catch (error) {
    // the backend cannot read this saved id (for example after a database reset): claim again
    if (error instanceof ApiError && ['NOT_FOUND', 'INTERNAL_ERROR'].includes(error.code)) {
      return undefined;
    }

    throw error;
  }
}

/** Sends the meter for approval: re-verifies a failed request, otherwise makes a new claim. */
export async function submitMeter(
  userId: string | undefined,
  meterId: string,
): Promise<SubmitMeterResult> {
  const association = await validateMeter(meterId);

  if (association.is_registered) {
    return {
      outcome: association.primary_user_id === userId ? 'alreadyOwned' : 'linkedElsewhere',
    };
  }

  const failed = await findFailedRequest(userId, meterId);

  if (failed) {
    return { outcome: 'sent', registration: await reverifyRegistration(userId, failed) };
  }

  const claim = await claimMeter(meterId);

  return {
    outcome: 'sent',
    registration: await rememberRequest(userId, claim.registration_id, meterId),
  };
}
