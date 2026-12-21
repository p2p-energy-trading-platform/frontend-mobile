import { renderWithProviders, screen, fireEvent } from '@/test/render';
import {
  useEnergySeries,
  useEnergySummary,
  useHouseDetails,
  useLatestReading,
} from '@/features/iot/hooks';
import { useMeterStatus } from '@/features/meter-status/use-meter-status';

import EnergyScreen from './EnergyScreen';

jest.mock('@/features/iot/hooks', () => ({
  useEnergySeries: jest.fn(),
  useEnergySummary: jest.fn(),
  useHouseDetails: jest.fn(),
  useLatestReading: jest.fn(),
}));
jest.mock('@/features/meter-status/use-meter-status', () => ({ useMeterStatus: jest.fn() }));

describe('EnergyScreen', () => {
  const refetchHouses = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useMeterStatus).mockReturnValue({
      house: undefined,
      meterCard: undefined,
      houses: { isError: false, refetch: refetchHouses },
      reverify: jest.fn(),
      reverifying: false,
      reverifyError: undefined,
      refreshMeterStatus: jest.fn(),
    } as unknown as ReturnType<typeof useMeterStatus>);
    jest
      .mocked(useEnergySeries)
      .mockReturnValue({ data: undefined } as unknown as ReturnType<typeof useEnergySeries>);
    jest.mocked(useEnergySummary).mockReturnValue({
      data: undefined,
      isError: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useEnergySummary>);
    jest.mocked(useHouseDetails).mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useHouseDetails>);
    jest.mocked(useLatestReading).mockReturnValue({
      data: undefined,
      isError: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useLatestReading>);
  });

  it('shows a loading state while the house list is unresolved', async () => {
    await renderWithProviders(<EnergyScreen />);

    expect(screen.getAllByText('Loading…').length).toBeGreaterThan(0);
  });

  it('offers retry when the house list fails before a house is available', async () => {
    jest.mocked(useMeterStatus).mockReturnValue({
      house: undefined,
      meterCard: undefined,
      houses: { isError: true, refetch: refetchHouses },
      reverify: jest.fn(),
      reverifying: false,
      reverifyError: undefined,
      refreshMeterStatus: jest.fn(),
    } as unknown as ReturnType<typeof useMeterStatus>);

    await renderWithProviders(<EnergyScreen />);
    await fireEvent.press(screen.getAllByRole('button', { name: 'Retry' })[0]!);

    expect(refetchHouses).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText('Could not load your energy data').length).toBeGreaterThan(0);
  });
});
