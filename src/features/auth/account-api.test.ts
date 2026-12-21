import { getAccessToken, getRefreshToken, saveAuthTokens } from '@/lib/auth-token-store';
import { setSessionExpiredHandler } from '@/lib/api-client';

import {
  changePassword,
  getAccountProfile,
  getMe,
  requestEmailChange,
  updateAccountProfile,
  verifyEmailChange,
} from './api';

function jsonResponse(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
}

const fetchMock = jest.fn();

describe('account profile endpoints', () => {
  beforeEach(async () => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    setSessionExpiredHandler(null);
    await saveAuthTokens({ accessToken: 'access-token', refreshToken: 'refresh-token' });
  });

  it('keeps the session when a wrong current password returns 401', async () => {
    const expired = jest.fn();
    setSessionExpiredHandler(expired);
    fetchMock.mockResolvedValueOnce(jsonResponse(200, {})).mockResolvedValueOnce(
      jsonResponse(401, {
        error: { code: 'UNAUTHENTICATED', message: 'Current password is incorrect' },
      }),
    );

    await expect(
      changePassword({ currentPassword: 'wrong-password', newPassword: 'Energy1234' }),
    ).rejects.toMatchObject({ code: 'UNAUTHENTICATED', status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(expired).not.toHaveBeenCalled();
    expect(await getAccessToken()).toBe('access-token');
    expect(await getRefreshToken()).toBe('refresh-token');
  });

  it('renews an expired access token before changing the password', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, {}))
      .mockResolvedValueOnce(
        jsonResponse(200, {
          accessToken: 'new-access',
          refreshToken: 'new-refresh',
          expiresIn: 900,
        }),
      )
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { success: true }));

    await changePassword({ currentPassword: 'old-password', newPassword: 'Energy1234' });

    const [url, init] = fetchMock.mock.calls[3] as [string, RequestInit];
    expect(url).toContain('/api/v1/auth/change-password');
    expect(init.headers).toMatchObject({ Authorization: 'Bearer new-access' });
  });

  it('loads the authenticated user and profile records', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(200, {
          userId: 'user-1',
          name: 'Sam Lee',
          email: 'sam@example.com',
          status: 'ACTIVE',
          role: 'PROSUMER',
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          userId: 'user-1',
          name: 'Sam Lee',
          email: 'sam@example.com',
          status: 'ACTIVE',
          createdAt: '2025-06-15T12:00:00.000Z',
        }),
      );

    await getMe();
    await getAccountProfile();

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:8000/api/v1/auth/me');
    expect(fetchMock.mock.calls[1]?.[0]).toBe('http://localhost:8000/api/v1/auth/profile');
  });

  it('sends name, password, and email-change payloads to their account routes', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { name: 'Sam Lee' }))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { success: true }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true, email: 'new@example.com' }));

    await updateAccountProfile({ name: 'Sam Lee' });
    await changePassword({ currentPassword: 'old-password', newPassword: 'new-password' });
    await requestEmailChange({ newEmail: 'new@example.com' });
    await verifyEmailChange({ token: 'email-link-token' });

    const calls = fetchMock.mock.calls as [string, RequestInit][];
    expect(calls.map(([url, init]) => [url, init.method])).toEqual([
      ['http://localhost:8000/api/v1/auth/profile', 'PATCH'],
      ['http://localhost:8000/api/v1/auth/me', 'GET'],
      ['http://localhost:8000/api/v1/auth/change-password', 'POST'],
      ['http://localhost:8000/api/v1/auth/email-change', 'POST'],
      ['http://localhost:8000/api/v1/auth/email-change/verify', 'POST'],
    ]);
    expect(JSON.parse(String(calls[0]?.[1].body))).toEqual({ name: 'Sam Lee' });
    expect(JSON.parse(String(calls[2]?.[1].body))).toEqual({
      currentPassword: 'old-password',
      newPassword: 'new-password',
    });
    expect(JSON.parse(String(calls[3]?.[1].body))).toEqual({ newEmail: 'new@example.com' });
    expect(JSON.parse(String(calls[4]?.[1].body))).toEqual({ token: 'email-link-token' });
    expect(calls[4]?.[1].headers).not.toHaveProperty('Authorization');
  });
});
