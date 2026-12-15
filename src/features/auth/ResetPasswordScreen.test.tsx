import { useLocalSearchParams, router } from 'expo-router';

import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import { resetPassword } from './api';
import { resetPasswordContent } from './constants';
import ResetPasswordScreen from './ResetPasswordScreen';

jest.mock('./api', () => ({
  requestPasswordReset: jest.fn(),
  resetPassword: jest.fn(),
}));

describe('ResetPasswordScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });

  it('disables submission and reports a missing reset token', async () => {
    await renderWithProviders(<ResetPasswordScreen />);

    expect(screen.getByText(resetPasswordContent.missingToken)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: resetPasswordContent.submit })).toBeDisabled();
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('validates matching passwords, resets successfully, then returns to sign in', async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ token: 'reset-token' });
    jest.mocked(resetPassword).mockResolvedValue({ success: true });

    await renderWithProviders(<ResetPasswordScreen />);

    await fireEvent.changeText(
      screen.getByLabelText(resetPasswordContent.passwordLabel),
      'NewPass123',
    );
    await fireEvent.changeText(
      screen.getByLabelText(resetPasswordContent.confirmationLabel),
      'NewPass123',
    );
    await fireEvent.press(screen.getByRole('button', { name: resetPasswordContent.submit }));

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith({
        token: 'reset-token',
        newPassword: 'NewPass123',
      });
    });
    expect(await screen.findByText(resetPasswordContent.success)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: resetPasswordContent.footerAction }));
    expect(router.replace).toHaveBeenCalledWith('/sign-in');
  });

  it('does not send when password confirmation does not match', async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ token: 'reset-token' });

    await renderWithProviders(<ResetPasswordScreen />);

    await fireEvent.changeText(
      screen.getByLabelText(resetPasswordContent.passwordLabel),
      'NewPass123',
    );
    await fireEvent.changeText(
      screen.getByLabelText(resetPasswordContent.confirmationLabel),
      'OtherPass123',
    );
    await fireEvent.press(screen.getByRole('button', { name: resetPasswordContent.submit }));

    expect(screen.getByText('Passwords do not match')).toBeOnTheScreen();
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
