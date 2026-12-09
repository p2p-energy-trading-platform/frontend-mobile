import { claimMeter, getMyRegistration, reverifyMeter, validateMeter } from './meter-api';
import type { ApprovalStatus, MyRegistrationResponse } from './meter-api';

export type SubmitMeterResult =
  { outcome: 'sent' } | { outcome: 'alreadyOwned' } | { outcome: 'linkedElsewhere' };

/** A finished request that failed can be sent to DEWA again. */
export function canReverify(status: ApprovalStatus | undefined) {
  return status === 'REJECTED' || status === 'EXPIRED';
}

/** The request to send again, when the user's latest one failed. */
export function getFailedRequest(registration: MyRegistrationResponse | undefined) {
  const { registration_id, meter_id, approval_status } = registration ?? {};

  if (!registration_id || !meter_id || !canReverify(approval_status)) return undefined;

  return { registrationId: registration_id, meterId: meter_id };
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

  const failed = getFailedRequest(await getMyRegistration());

  if (failed?.meterId === meterId) {
    await reverifyMeter(failed.registrationId, meterId);
  } else {
    await claimMeter(meterId);
  }

  return { outcome: 'sent' };
}
