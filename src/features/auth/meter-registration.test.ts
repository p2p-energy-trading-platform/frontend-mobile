import { ApiError } from '@/lib/api-client';

import { claimMeter, getRegistrationStatus, reverifyMeter, validateMeter } from './meter-api';
import { reverifyRegistration, submitMeter } from './meter-registration';
import { getMeterRegistration, saveMeterRegistration } from './meter-storage';

jest.mock('./meter-api', () => ({
  validateMeter: jest.fn(),
  claimMeter: jest.fn(),
  reverifyMeter: jest.fn(),
  getRegistrationStatus: jest.fn(),
}));

const SAVED = {
  registrationId: 'reg-1',
  meterId: 'MTR-7829-XY',
  submittedAt: '2026-01-01T00:00:00.000Z',
};

const statusReply = (approval_status: 'DEWA_APPROVAL_PENDING' | 'REJECTED' | 'EXPIRED') => ({
  registration_id: SAVED.registrationId,
  meter_id: SAVED.meterId,
  approval_status,
});

describe('submitMeter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(validateMeter).mockResolvedValue({ is_registered: false, primary_user_id: '' });
    jest.mocked(claimMeter).mockResolvedValue({
      registration_id: 'reg-2',
      status: 'PENDING',
      message: 'sent',
    });
    jest.mocked(reverifyMeter).mockResolvedValue({
      registration_id: SAVED.registrationId,
      meter_id: SAVED.meterId,
      status: 'DEWA_APPROVAL_PENDING',
      message: 'sent',
    });
  });

  it('claims a new meter and saves the request', async () => {
    const result = await submitMeter('user-1', 'MTR-7829-XY');

    expect(claimMeter).toHaveBeenCalledWith('MTR-7829-XY');
    expect(reverifyMeter).not.toHaveBeenCalled();
    expect(result).toMatchObject({ outcome: 'sent', registration: { registrationId: 'reg-2' } });
    await expect(getMeterRegistration('user-1')).resolves.toMatchObject({
      registrationId: 'reg-2',
      meterId: 'MTR-7829-XY',
    });
  });

  it.each(['REJECTED', 'EXPIRED'] as const)(
    're-verifies a %s request instead of claiming again',
    async (status) => {
      await saveMeterRegistration('user-1', SAVED);
      jest.mocked(getRegistrationStatus).mockResolvedValue(statusReply(status));

      await submitMeter('user-1', SAVED.meterId);

      expect(reverifyMeter).toHaveBeenCalledWith('reg-1', SAVED.meterId);
      expect(claimMeter).not.toHaveBeenCalled();
    },
  );

  it('claims again while the saved request is still pending', async () => {
    await saveMeterRegistration('user-1', SAVED);
    jest.mocked(getRegistrationStatus).mockResolvedValue(statusReply('DEWA_APPROVAL_PENDING'));

    await submitMeter('user-1', SAVED.meterId);

    expect(claimMeter).toHaveBeenCalled();
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it('claims a different meter ID, including one that differs only in case', async () => {
    await saveMeterRegistration('user-1', SAVED);

    await submitMeter('user-1', 'mtr-7829-xy');

    expect(getRegistrationStatus).not.toHaveBeenCalled();
    expect(claimMeter).toHaveBeenCalledWith('mtr-7829-xy');
  });

  it('claims again when the saved request no longer exists', async () => {
    await saveMeterRegistration('user-1', SAVED);
    jest.mocked(getRegistrationStatus).mockRejectedValue(new ApiError('NOT_FOUND', 'gone', 404));

    await submitMeter('user-1', SAVED.meterId);

    expect(claimMeter).toHaveBeenCalled();
  });

  it('sends nothing when the saved status cannot be checked', async () => {
    await saveMeterRegistration('user-1', SAVED);
    jest.mocked(getRegistrationStatus).mockRejectedValue(new ApiError('NETWORK', 'offline'));

    await expect(submitMeter('user-1', SAVED.meterId)).rejects.toThrow('offline');
    expect(claimMeter).not.toHaveBeenCalled();
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it.each([
    ['user-1', 'alreadyOwned'],
    ['someone-else', 'linkedElsewhere'],
  ])('sends nothing for a meter registered to %s', async (owner, outcome) => {
    jest.mocked(validateMeter).mockResolvedValue({ is_registered: true, primary_user_id: owner });

    await expect(submitMeter('user-1', SAVED.meterId)).resolves.toEqual({ outcome });
    expect(claimMeter).not.toHaveBeenCalled();
    expect(reverifyMeter).not.toHaveBeenCalled();
  });

  it('restarts the waiting time after a re-verify, and keeps it if the call fails', async () => {
    await saveMeterRegistration('user-1', SAVED);
    jest.mocked(reverifyMeter).mockRejectedValueOnce(new ApiError('NETWORK', 'offline'));

    await expect(reverifyRegistration('user-1', SAVED)).rejects.toThrow('offline');
    await expect(getMeterRegistration('user-1')).resolves.toEqual(SAVED);

    const updated = await reverifyRegistration('user-1', SAVED);

    expect(updated.registrationId).toBe('reg-1');
    expect(updated.submittedAt).not.toBe(SAVED.submittedAt);
    await expect(getMeterRegistration('user-1')).resolves.toEqual(updated);
  });
});
