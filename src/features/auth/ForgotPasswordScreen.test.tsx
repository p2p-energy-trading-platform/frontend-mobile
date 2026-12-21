import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import { requestPasswordReset } from './api';
import { forgotPasswordContent } from './constants';
import ForgotPasswordScreen from './ForgotPasswordScreen';
import { ApiError } from '@/lib/api-client';

jest.mock('./api', () => ({
  requestPasswordReset: jest.fn(),
  resetPassword: jest.fn(),
}));

describe('ForgotPasswordScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('validates the email before sending a reset link', async () => {
    await renderWithProviders(<ForgotPasswordScreen />);

    await fireEvent.press(screen.getByRole('button', { name: forgotPasswordContent.submit }));

    expect(screen.getByText('Enter a valid email address')).toBeOnTheScreen();
    expect(requestPasswordReset).not.toHaveBeenCalled();
  });

  it('requests a reset link and shows a generic confirmation', async () => {
    jest.mocked(requestPasswordReset).mockResolvedValue({ success: true });

    await renderWithProviders(<ForgotPasswordScreen />);

    await fireEvent.changeText(
      screen.getByLabelText(forgotPasswordContent.emailLabel),
      ' name@example.com ',
    );
    await fireEvent.press(screen.getByRole('button', { name: forgotPasswordContent.submit }));

    await waitFor(() => {
      expect(requestPasswordReset).toHaveBeenCalledWith('name@example.com');
    });
    expect(await screen.findByText(forgotPasswordContent.success)).toBeOnTheScreen();
  });

  it('shows a connection error when requesting a reset link fails', async () => {
    jest
      .mocked(requestPasswordReset)
      .mockRejectedValue(
        new ApiError('NETWORK', 'Could not reach GridX. Check your connection and try again.'),
      );

    await renderWithProviders(<ForgotPasswordScreen />);
    await fireEvent.changeText(
      screen.getByLabelText(forgotPasswordContent.emailLabel),
      'name@example.com',
    );
    await fireEvent.press(screen.getByRole('button', { name: forgotPasswordContent.submit }));

    expect(
      await screen.findByText('Could not reach GridX. Check your connection and try again.'),
    ).toBeOnTheScreen();
  });
});
