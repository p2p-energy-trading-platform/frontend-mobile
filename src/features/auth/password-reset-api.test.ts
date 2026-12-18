import { requestPasswordReset, resetPassword } from './api';

const fetchMock = jest.fn();

describe('password reset endpoints', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('requests a recovery link without requiring authentication', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    } as Response);

    await requestPasswordReset('name@example.com');

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/api/v1/auth/password-reset');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ email: 'name@example.com' });
    expect(init.headers).not.toHaveProperty('Authorization');
  });

  it('confirms a reset using the emailed token and new password', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    } as Response);

    await resetPassword({ token: 'reset-token', newPassword: 'NewPass123' });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/api/v1/auth/password-reset/confirm');
    expect(JSON.parse(String(init.body))).toEqual({
      token: 'reset-token',
      newPassword: 'NewPass123',
    });
    expect(init.headers).not.toHaveProperty('Authorization');
  });
});
