import { ApiError } from '@/lib/api-client';
import { Alert } from 'react-native';
import { useAppStore } from '@/store/app-store';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import { changePassword, requestEmailChange } from '@/features/auth/api';
import { useAccountProfile, type AccountDetails } from './use-account-profile';
import SettingsScreen from './SettingsScreen';

const mockSignOut = jest.fn();

jest.mock('./use-account-profile', () => ({ useAccountProfile: jest.fn() }));
jest.mock('@/features/auth/api', () => ({
  changePassword: jest.fn(),
  requestEmailChange: jest.fn(),
}));
jest.mock('@/features/auth/use-sign-out', () => ({ useSignOut: () => mockSignOut }));

const account: AccountDetails = {
  name: 'Sam Lee',
  email: 'sam@example.com',
  status: 'ACTIVE',
  createdAt: '2025-06-15T12:00:00.000Z',
};

function configureAccountProfile({
  currentAccount = account,
  loading = false,
  error = null,
  updateName = jest.fn().mockResolvedValue(undefined),
}: {
  currentAccount?: AccountDetails | null;
  loading?: boolean;
  error?: string | null;
  updateName?: jest.Mock;
} = {}) {
  jest.mocked(useAccountProfile).mockReturnValue({
    account: currentAccount,
    loading,
    error,
    reload: jest.fn(),
    updateName,
  });
  return updateName;
}

describe('SettingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.getState().reset();
    mockSignOut.mockReset().mockResolvedValue(undefined);
    jest.mocked(changePassword).mockReset();
    jest.mocked(requestEmailChange).mockReset();
  });

  afterEach(async () => {
    await screen.unmount();
    jest.restoreAllMocks();
  });

  it('shows the loading state while account details are loading', async () => {
    configureAccountProfile({ currentAccount: null, loading: true });

    await renderWithProviders(<SettingsScreen />);

    expect(screen.getByText('Loading your account…')).toBeOnTheScreen();
  });

  it('shows the account load error and retry action', async () => {
    configureAccountProfile({ currentAccount: null, error: 'Could not load account details.' });

    await renderWithProviders(<SettingsScreen />);

    expect(screen.getByText('Could not load account details.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });

  it('shows a successful display-name update', async () => {
    const updateName = configureAccountProfile();
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByLabelText('Display name')).toHaveProp('maxLength', 100);
    await fireEvent.changeText(screen.getByLabelText('Display name'), 'Sam Newname');
    await fireEvent.press(screen.getByRole('button', { name: 'Save name' }));

    await waitFor(() => expect(screen.getByText('Your name was updated.')).toBeOnTheScreen());
    expect(updateName).toHaveBeenCalledWith('Sam Newname');
  });

  it('shows a failed display-name update', async () => {
    const failedUpdate = jest.fn().mockRejectedValue(new Error('Name update failed.'));
    configureAccountProfile({ updateName: failedUpdate });
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Edit' }));
    await fireEvent.changeText(screen.getByLabelText('Display name'), 'Sam Newname');
    await fireEvent.press(screen.getByRole('button', { name: 'Save name' }));

    await waitFor(() => expect(screen.getByText('Name update failed.')).toBeOnTheScreen());
  });

  it('rejects an invalid email before sending an email-change request', async () => {
    configureAccountProfile();
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Change Email' }));
    await fireEvent.changeText(screen.getByLabelText('New email address'), 'not-an-email');
    await fireEvent.press(screen.getByRole('button', { name: 'Send confirmation link' }));

    expect(screen.getByText('Enter a valid email address.')).toBeOnTheScreen();
    expect(requestEmailChange).not.toHaveBeenCalled();
  });

  it('explains that the email confirmation must be completed from the email', async () => {
    configureAccountProfile();
    jest.mocked(requestEmailChange).mockResolvedValue({ success: true });
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Change Email' }));
    await fireEvent.changeText(screen.getByLabelText('New email address'), 'new@example.com');
    await fireEvent.press(screen.getByRole('button', { name: 'Send confirmation link' }));

    expect(
      await screen.findByText(
        'We sent a confirmation link to new@example.com. Follow the instructions in the email to finish changing your address.',
      ),
    ).toBeOnTheScreen();
  });

  it('shows a wrong-current-password error without signing the user out', async () => {
    configureAccountProfile();
    jest
      .mocked(changePassword)
      .mockRejectedValue(new ApiError('UNAUTHENTICATED', 'Current password is incorrect.', 401));
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.changeText(screen.getByLabelText('Current password'), 'wrong-password');
    await fireEvent.changeText(screen.getByLabelText('New password'), 'Energy1234');
    await fireEvent.changeText(screen.getByLabelText('Confirm new password'), 'Energy1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Update password' }));

    await waitFor(() =>
      expect(screen.getByText('Your current password is incorrect.')).toBeOnTheScreen(),
    );
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('asks the user to sign in again and signs out after a successful password change', async () => {
    configureAccountProfile();
    jest.mocked(changePassword).mockResolvedValue({ success: true });
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.changeText(screen.getByLabelText('Current password'), 'old-password');
    await fireEvent.changeText(screen.getByLabelText('New password'), 'Energy1234');
    await fireEvent.changeText(screen.getByLabelText('Confirm new password'), 'Energy1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Update password' }));

    await waitFor(() =>
      expect(alert).toHaveBeenCalledWith(
        'Password changed',
        'Please sign in again.',
        expect.any(Array),
      ),
    );
    const buttons = alert.mock.calls[0]?.[2];
    buttons?.[0]?.onPress?.();
    await waitFor(() => expect(mockSignOut).toHaveBeenCalledTimes(1));
  });

  it('shows not-submitted KYC and does not treat a suspended account as email-verified', async () => {
    configureAccountProfile({
      currentAccount: { ...account, status: 'SUSPENDED', kycStatus: undefined },
    });

    await renderWithProviders(<SettingsScreen />);

    expect(screen.getByText('Not submitted')).toBeOnTheScreen();
    expect(screen.getByText('Pending verification')).toBeOnTheScreen();
    expect(screen.getByText('Member since June 2025')).toBeOnTheScreen();
    expect(screen.queryByText('Date of birth')).toBeNull();
    expect(screen.queryByText('Nationality')).toBeNull();
  });
});
