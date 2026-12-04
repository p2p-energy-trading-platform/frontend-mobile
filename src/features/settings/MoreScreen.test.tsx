import { router } from 'expo-router';
import { Alert } from 'react-native';

import { endSession } from '@/features/auth/session';
import { useAppStore } from '@/store/app-store';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import MoreScreen from './MoreScreen';

jest.mock('@/features/auth/session', () => ({ endSession: jest.fn() }));

describe('MoreScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.getState().reset();
    useAppStore.getState().setUser({ userId: 'user-1', email: 'name@example.com' });
  });

  afterEach(async () => {
    await screen.unmount();
  });

  it('shows the account menu', async () => {
    await renderWithProviders(<MoreScreen />);

    expect(screen.getByText('More')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Personal information' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Identity & verification' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeOnTheScreen();
  });

  it('only marks an ACTIVE account as verified', async () => {
    useAppStore
      .getState()
      .setUser({ userId: 'user-1', email: 'name@example.com', status: 'SUSPENDED' });
    await renderWithProviders(<MoreScreen />);

    expect(screen.getByText('Email verification pending')).toBeOnTheScreen();
    expect(screen.queryByText('Verified account')).toBeNull();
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
  });
});
