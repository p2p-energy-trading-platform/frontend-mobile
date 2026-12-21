import type { MeterReading } from '@/features/iot/api';
import { renderWithProviders, screen } from '@/test/render';

import { LiveReadingCard } from './LiveReadingCard';

const reading: MeterReading = {
  meterId: 'meter-1',
  measuredAt: '2026-11-09T10:00:00Z',
  seq: 1,
  solarKw: 2,
  consumptionKw: 1,
  netKw: 1,
  storageAssets: [],
};

describe('LiveReadingCard', () => {
  it('labels old readings as historical while the meter is offline', async () => {
    await renderWithProviders(
      <LiveReadingCard reading={reading} updated="10 min ago" online={false} />,
    );

    expect(screen.getByText('Last reading')).toBeOnTheScreen();
    expect(screen.queryByText('Live now')).not.toBeOnTheScreen();
  });
});
