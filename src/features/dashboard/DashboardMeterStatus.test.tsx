import { router } from 'expo-router';

import { getRegistrationStatus, reverifyMeter } from '@/features/auth/meter-api';
import { saveMeterRegistration } from '@/features/auth/meter-storage';
import { ApiError } from '@/lib/api-client';
import { useAppStore } from '@/store/app-store';
import {
  createTestQueryClient,
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
} from '@/test/render';

import { listHouses } from '@/features/meter-status/api';
import DashboardScreen from './DashboardScreen';

jest.mock('@/features/meter-status/api', () => ({ listHouses: jest.fn() }));
jest.mock('@/features/auth/meter-api', () => ({
  getRegistrationStatus: jest.fn(),
  reverifyMeter: jest.fn(),
  validateMeter: jest.fn(),
  claimMeter: jest.fn(),
}));

const statusReply = (approval_status: 'DEWA_APPROVAL_PENDING' | 'REJECTED') => ({
  registration_id: 'reg-1',
  meter_id: 'MTR-1',
  approval_status,
});

const saveClaim = () =>
  saveMeterRegistration('user-1', {
    registrationId: 'reg-1',
    meterId: 'MTR-1',
    submittedAt: new Date().toISOString(),
  });

let queryClient: ReturnType<typeof createTestQueryClient>;

const renderDashboard = () => renderWithProviders(<DashboardScreen />, { queryClient });

describe('Dashboard smart meter status', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.getState().setUser({ userId: 'user-1', email: 'name@example.com' });
    jest.mocked(listHouses).mockResolvedValue({ houses: [] });
    queryClient = createTestQueryClient();
  });

  afterEach(async () => {
    await screen.unmount();
    queryClient.clear();
  });

  it('shows the claim status when the houses request fails', async () => {
    await saveClaim();
    jest.mocked(listHouses).mockRejectedValue(new ApiError('INTERNAL_ERROR', 'failed', 500));
    jest.mocked(getRegistrationStatus).mockResolvedValue(statusReply('DEWA_APPROVAL_PENDING'));

    await renderDashboard();

    expect(await screen.findAllByText('Waiting for DEWA approval')).not.toHaveLength(0);
  });

  it('does not show an online status when no meter is connected', async () => {
    await renderDashboard();

    expect(await screen.findAllByText('No smart meter connected')).not.toHaveLength(0);
    expect(screen.queryByText('Meter online')).not.toBeOnTheScreen();
    expect(screen.getByText('Sample · wallet balance')).toBeOnTheScreen();
    expect(screen.getByText('Sample · current 30-min slot')).toBeOnTheScreen();
    expect(screen.getByLabelText('Notifications, 0 unread')).toBeOnTheScreen();
  });

  it('offers to connect when the houses request fails and there is no claim', async () => {
    jest.mocked(listHouses).mockRejectedValue(new ApiError('INTERNAL_ERROR', 'failed', 500));

    await renderDashboard();
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect smart meter' }));

    expect(router.push).toHaveBeenCalledWith('/smart-meter');
  });

  it('re-verifies a rejected claim and shows the new status', async () => {
    await saveClaim();
    jest
      .mocked(getRegistrationStatus)
      .mockResolvedValueOnce(statusReply('REJECTED'))
      .mockResolvedValue(statusReply('DEWA_APPROVAL_PENDING'));
    jest.mocked(reverifyMeter).mockResolvedValue({
      registration_id: 'reg-1',
      meter_id: 'MTR-1',
      status: 'DEWA_APPROVAL_PENDING',
      message: 'sent',
    });

    await renderDashboard();
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findAllByText('Waiting for DEWA approval')).not.toHaveLength(0);
    expect(reverifyMeter).toHaveBeenCalledWith('reg-1', 'MTR-1');
    expect(router.push).not.toHaveBeenCalled();
  });

  it('shows why a re-verify failed and allows another try', async () => {
    await saveClaim();
    jest.mocked(getRegistrationStatus).mockResolvedValue(statusReply('REJECTED'));
    jest.mocked(reverifyMeter).mockRejectedValue(new ApiError('NETWORK', 'You are offline.'));

    await renderDashboard();
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('You are offline.')).toBeOnTheScreen();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled());
  });
});
