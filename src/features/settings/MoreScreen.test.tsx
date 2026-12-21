import { router } from 'expo-router';
import { Alert } from 'react-native';

import { endSession } from '@/features/auth/session';
import { getRegistrationStatus } from '@/features/auth/meter-api';
import { saveMeterRegistration } from '@/features/auth/meter-storage';
import { listHouses } from '@/features/meter-status/api';
import { useAppStore } from '@/store/app-store';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import MoreScreen from './MoreScreen';

jest.mock('@/features/auth/session', () => ({ endSession: jest.fn() }));
jest.mock('@/features/meter-status/api', () => ({ listHouses: jest.fn() }));
jest.mock('@/features/auth/meter-api', () => ({
  ...jest.requireActual('@/features/auth/meter-api'),
  getRegistrationStatus: jest.fn(),
}));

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
    jest.mocked(listHouses).mockResolvedValue({
      houses: [
        { houseId: 'house-1', grid: { gridId: 'g', displayName: 'Grid' }, meterStatus: 'online' },
      ],
    });
    await renderWithProviders(<MoreScreen />);

    expect(await screen.findByText('Connected · meter online')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Smart meter' }));

    expect(await screen.findByRole('button', { name: 'OK' })).toBeOnTheScreen();
    expect(router.push).not.toHaveBeenCalledWith('/smart-meter');
  });

  it('shows the request status instead of the form while approval is pending', async () => {
    await saveMeterRegistration('user-1', {
      registrationId: 'reg-1',
      meterId: 'MTR-1',
      submittedAt: new Date().toISOString(),
    });
    jest.mocked(getRegistrationStatus).mockResolvedValue({
      registration_id: 'reg-1',
      meter_id: 'MTR-1',
      approval_status: 'DEWA_APPROVAL_PENDING',
    });
    await renderWithProviders(<MoreScreen />);

    expect(await screen.findByText('Waiting for DEWA approval')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Smart meter' }));

    expect(
      await screen.findByText(/This can take a few minutes. The status updates here./),
    ).toBeOnTheScreen();
    expect(router.push).not.toHaveBeenCalledWith('/smart-meter');
  });

  it('does not open the form while the approval status is loading', async () => {
    await saveMeterRegistration('user-1', {
      registrationId: 'reg-1',
      meterId: 'MTR-1',
      submittedAt: new Date().toISOString(),
    });
    jest.mocked(getRegistrationStatus).mockImplementation(() => new Promise(() => {}));
    await renderWithProviders(<MoreScreen />);

    await waitFor(() => expect(getRegistrationStatus).toHaveBeenCalledWith('reg-1'));
    await fireEvent.press(screen.getByRole('button', { name: 'Smart meter' }));

    expect(router.push).not.toHaveBeenCalledWith('/smart-meter');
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
