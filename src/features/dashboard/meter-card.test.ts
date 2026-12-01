import { meterCardContent } from './constants';
import { getMeterCard } from './meter-card';

const registration = {
  has_meter: true,
  registration_id: 'reg-1',
  meter_id: 'meter-grid01-house0001',
} as const;

describe('getMeterCard', () => {
  it('shows nothing while the registration is loading', () => {
    expect(getMeterCard({ registration: undefined, failed: false })).toBeUndefined();
  });

  it('asks to connect a meter when the user has none', () => {
    expect(getMeterCard({ registration: { has_meter: false }, failed: false })).toEqual(
      meterCardContent.none,
    );
  });

  it('says the check failed when the registration cannot be loaded', () => {
    expect(getMeterCard({ registration: undefined, failed: true })).toEqual(
      meterCardContent.unavailable,
    );
  });

  it.each([
    ['DEWA_APPROVAL_PENDING', meterCardContent.pending],
    ['APPROVED', meterCardContent.approved],
    ['REJECTED', meterCardContent.rejected],
    ['EXPIRED', meterCardContent.expired],
  ] as const)('shows the %s state with the meter ID', (status, card) => {
    expect(
      getMeterCard({ registration: { ...registration, approval_status: status }, failed: false }),
    ).toEqual({ ...card, message: `meter-grid01-house0001\n${card.message}` });
  });
});
