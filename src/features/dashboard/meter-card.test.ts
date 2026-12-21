import { meterCardContent, meterSummaryContent } from '@/features/meter-status/constants';
import { getMeterCard, getMeterSummary } from '@/features/meter-status/meter-card';

const NOW = new Date('2026-01-01T12:00:00.000Z');
const registration = {
  registrationId: 'reg-1',
  meterId: 'MTR-1',
  submittedAt: '2026-01-01T11:55:00.000Z',
};

const card = (input: Partial<Parameters<typeof getMeterCard>[0]>) =>
  getMeterCard({ registration, statusFailed: false, now: NOW, ...input });

describe('getMeterCard', () => {
  it('shows nothing while the saved request is loading', () => {
    expect(card({ registration: undefined })).toBeUndefined();
  });

  it('offers to connect when there is no request', () => {
    expect(card({ registration: null })).toBe(meterCardContent.none);
    expect(card({ registration: null, housesFailed: true })).toBe(meterCardContent.unknown);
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

  it('notices a request that waits too long', () => {
    const old = { ...registration, submittedAt: '2026-01-01T11:00:00.000Z' };

    expect(card({ registration: old, status: 'DEWA_APPROVAL_PENDING' })).toMatchObject({
      title: meterCardContent.delayed.title,
      actionType: 'connect',
    });
  });

  it('shows checking, then unavailable when the status check fails', () => {
    expect(card({})?.title).toBe(meterCardContent.checking.title);
    expect(card({ statusFailed: true })?.title).toBe(meterCardContent.unavailable.title);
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
