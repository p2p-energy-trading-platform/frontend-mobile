import type { ApprovalStatus } from '@/features/auth/meter-api';
import { meterCardContent, meterSummaryContent } from '@/features/meter-status/constants';
import { getMeterCard, getMeterSummary } from '@/features/meter-status/meter-card';

const registration = { has_meter: true, registration_id: 'reg-1', meter_id: 'MTR-1' };

const card = (
  input: Partial<Parameters<typeof getMeterCard>[0]> & { status?: ApprovalStatus } = {},
) => {
  const { status, ...rest } = input;

  return getMeterCard({
    registration: { ...registration, approval_status: status },
    failed: false,
    ...rest,
  });
};

describe('getMeterCard', () => {
  it('shows nothing while the request is loading', () => {
    expect(card({ registration: undefined })).toBeUndefined();
  });

  it('says the check failed when the request cannot be loaded', () => {
    expect(card({ registration: undefined, failed: true })).toBe(meterCardContent.unavailable);
  });

  it('offers to connect when there is no request', () => {
    const none = { has_meter: false };

    expect(card({ registration: none })).toBe(meterCardContent.none);
    expect(card({ registration: none, housesFailed: true })).toBe(meterCardContent.unknown);
  });

  it.each([
    ['DEWA_APPROVAL_PENDING', 'pending'],
    ['APPROVED', 'approved'],
    ['REJECTED', 'rejected'],
    ['EXPIRED', 'expired'],
  ] as const)('shows the %s card with the meter ID', (status, key) => {
    expect(card({ status })).toMatchObject({
      title: meterCardContent[key].title,
      message: `MTR-1\n${meterCardContent[key].message}`,
    });
  });

  it.each(['REJECTED', 'EXPIRED'] as const)('re-verifies a %s request', (status) => {
    expect(card({ status })).toMatchObject({
      action: 'Try again',
      actionType: 'reverify',
      changeMeterLabel: 'Use a different meter ID',
    });
  });

  it('shows checking when the status is missing', () => {
    expect(card()?.title).toBe(meterCardContent.checking.title);
  });

  it('does not claim to be setting up when the houses cannot be loaded', () => {
    expect(card({ status: 'APPROVED', housesFailed: true })?.message).toContain(
      meterCardContent.approvedUnknown.message,
    );
  });
});

describe('getMeterSummary', () => {
  const house = { houseId: 'house-1', grid: { gridId: 'g', displayName: 'Grid' } };

  it('prefers the house, then the claim card', () => {
    expect(getMeterSummary({ ...house, meterStatus: 'online' }, undefined)).toBe(
      meterSummaryContent.online,
    );
    expect(getMeterSummary({ ...house, meterStatus: 'offline' }, undefined)).toBe(
      meterSummaryContent.offline,
    );
    expect(getMeterSummary(undefined, meterCardContent.none)).toBe(meterCardContent.none.title);
    expect(getMeterSummary(undefined, undefined)).toBe(meterSummaryContent.loading);
  });
});
