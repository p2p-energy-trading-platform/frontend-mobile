import { ApiError } from '@/lib/api-client';

import { claimMeter, getMyRegistration, reverifyMeter, validateMeter } from './meter-api';
import type { ApprovalStatus } from './meter-api';
import { getFailedRequest, submitMeter } from './meter-registration';

jest.mock('./meter-api', () => ({
  validateMeter: jest.fn(),
  claimMeter: jest.fn(),
  reverifyMeter: jest.fn(),
  getMyRegistration: jest.fn(),
}));

const METER_ID = 'MTR-7829-XY';

const myRequest = (approval_status: ApprovalStatus) => ({
  has_meter: true,
  registration_id: 'reg-1',
  meter_id: METER_ID,
  approval_status,
});

describe('submitMeter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(validateMeter).mockResolvedValue({ is_registered: false, primary_user_id: '' });
    jest.mocked(getMyRegistration).mockResolvedValue({ has_meter: false });
    jest.mocked(claimMeter).mockResolvedValue({
      registration_id: 'reg-2',
      status: 'PENDING',
      message: 'sent',
    });
    jest.mocked(reverifyMeter).mockResolvedValue({
      registration_id: 'reg-1',
      meter_id: METER_ID,
      status: 'DEWA_APPROVAL_PENDING',
      message: 'sent',
    });
  });

  it('claims a new meter', async () => {
    await expect(submitMeter('user-1', METER_ID)).resolves.toEqual({ outcome: 'sent' });

    expect(claimMeter).toHaveBeenCalledWith(METER_ID);
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it.each(['REJECTED', 'EXPIRED'] as const)(
    're-verifies a %s request instead of claiming again',
    async (status) => {
      jest.mocked(getMyRegistration).mockResolvedValue(myRequest(status));

      await submitMeter('user-1', METER_ID);

      expect(reverifyMeter).toHaveBeenCalledWith('reg-1', METER_ID);
      expect(claimMeter).not.toHaveBeenCalled();
    },
  );

  it('claims again while the last request is still pending', async () => {
    jest.mocked(getMyRegistration).mockResolvedValue(myRequest('DEWA_APPROVAL_PENDING'));

    await submitMeter('user-1', METER_ID);

    expect(claimMeter).toHaveBeenCalled();
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it('claims a different meter ID, including one that differs only in case', async () => {
    jest.mocked(getMyRegistration).mockResolvedValue(myRequest('REJECTED'));

    await submitMeter('user-1', 'mtr-7829-xy');

    expect(claimMeter).toHaveBeenCalledWith('mtr-7829-xy');
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it('sends nothing when the last request cannot be loaded', async () => {
    jest.mocked(getMyRegistration).mockRejectedValue(new ApiError('NETWORK', 'offline'));

    await expect(submitMeter('user-1', METER_ID)).rejects.toThrow('offline');
    expect(claimMeter).not.toHaveBeenCalled();
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it.each([
    ['user-1', 'alreadyOwned'],
    ['someone-else', 'linkedElsewhere'],
  ])('sends nothing for a meter registered to %s', async (owner, outcome) => {
    jest.mocked(validateMeter).mockResolvedValue({ is_registered: true, primary_user_id: owner });

    await expect(submitMeter('user-1', METER_ID)).resolves.toEqual({ outcome });
    expect(claimMeter).not.toHaveBeenCalled();
    expect(reverifyMeter).not.toHaveBeenCalled();
  });
});

describe('getFailedRequest', () => {
  it('returns only a rejected or expired request', () => {
    expect(getFailedRequest(myRequest('REJECTED'))).toEqual({
      registrationId: 'reg-1',
      meterId: METER_ID,
    });
    expect(getFailedRequest(myRequest('DEWA_APPROVAL_PENDING'))).toBeUndefined();
    expect(getFailedRequest({ has_meter: false })).toBeUndefined();
    expect(getFailedRequest(undefined)).toBeUndefined();
  });
});
