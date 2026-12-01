import { apiRequest } from '@/lib/api-client';

export type ApprovalStatus = 'DEWA_APPROVAL_PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';

export type MeterAssociationResponse = {
  is_registered: boolean;
  /** Empty when the meter has no approved owner. */
  primary_user_id: string;
};

export type MeterClaimResponse = {
  registration_id: string;
  status: string;
  message: string;
};

export type MyRegistrationResponse = {
  has_meter: boolean;
  registration_id?: string;
  meter_id?: string;
  approval_status?: ApprovalStatus;
};

export type RegistrationStatusResponse = {
  registration_id: string;
  meter_id: string;
  approval_status: ApprovalStatus;
};

/** Tells whether the meter already has an approved owner. It does not prove the meter exists. */
export function validateMeter(meterId: string) {
  return apiRequest<MeterAssociationResponse>('/api/v1/registration/validate', {
    method: 'POST',
    body: { meter_id: meterId },
  });
}

/** The gateway takes the user from the access token. */
export function claimMeter(meterId: string) {
  return apiRequest<MeterClaimResponse>('/api/v1/registration/claim', {
    method: 'POST',
    body: { meter_id: meterId },
  });
}

export function getRegistrationStatus(registrationId: string) {
  return apiRequest<RegistrationStatusResponse>(
    `/api/v1/registration/status/${encodeURIComponent(registrationId)}`,
  );
}

export function myRegistrationQueryKey(userId: string | undefined) {
  return ['meter-registration', userId] as const;
}

export function getMyRegistration() {
  return apiRequest<MyRegistrationResponse>('/api/v1/registration/me');
}
