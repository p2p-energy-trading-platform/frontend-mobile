import { router } from 'expo-router';
import { Alert } from 'react-native';

import { endSession } from '@/features/auth/session';
import { listHouses } from '@/features/dashboard/api';
import { useAppStore } from '@/store/app-store';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import MoreScreen from './MoreScreen';

jest.mock('@/features/auth/session', () => ({ endSession: jest.fn() }));
jest.mock('@/features/dashboard/api', () => ({ listHouses: jest.fn() }));

describe('MoreScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.getState().reset();
    useAppStore.getState().setUser({ userId: 'user-1', email: 'name@example.com' });
    jest.mocked(listHouses).mockResolvedValue({ houses: [] });
  });

  // stops the meter queries before the store is reset
  afterEach(async () => {
    await screen.unmount();
  });

  it('shows the meter status and opens the smart meter screen', async () => {
    await renderWithProviders(<MoreScreen />);

    expect(await screen.findByText('No smart meter connected')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Smart meter' }));

    expect(router.push).toHaveBeenCalledWith('/smart-meter');
  });

  it('shows a connected meter without opening the form again', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.mocked(listHouses).mockResolvedValue({
      houses: [
        { houseId: 'house-1', grid: { gridId: 'g', displayName: 'Grid' }, meterStatus: 'online' },
      ],
    });
    await renderWithProviders(<MoreScreen />);

    expect(await screen.findByText('Connected · meter online')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Smart meter' }));

    expect(alert).toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalledWith('/smart-meter');
  });

  it('shows the account menu', async () => {
    await renderWithProviders(<MoreScreen />);

    expect(screen.getByText('More')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Personal information' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Identity & verification' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeOnTheScreen();
  });

  it('signs the user out and goes back to the splash screen', async () => {
    jest.mocked(endSession).mockResolvedValue();
    await renderWithProviders(<MoreScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/splash'));
    expect(endSession).toHaveBeenCalledTimes(1);
  });

  it('opens KYC when the user has not submitted it yet', async () => {
    await renderWithProviders(<MoreScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Identity & verification' }));

    expect(router.push).toHaveBeenCalledWith('/kyc');
  });

  it('does not reopen KYC once it was submitted', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    useAppStore
      .getState()
      .setUser({ userId: 'user-1', email: 'name@example.com', kycStatus: 'PENDING' });
    await renderWithProviders(<MoreScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Identity & verification' }));

    expect(router.push).not.toHaveBeenCalledWith('/kyc');
    expect(alert).toHaveBeenCalled();
    await screen.unmount();
  });
});
