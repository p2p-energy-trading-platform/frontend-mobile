import { saveAuthTokens } from '@/lib/auth-token-store';

import { getMyRegistration } from './meter-api';

function jsonResponse(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
}

const fetchMock = jest.fn();

describe('getMyRegistration', () => {
  beforeEach(async () => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    await saveAuthTokens({ accessToken: 'access', refreshToken: 'refresh' });
  });

  it('loads the signed-in user registration from the API', async () => {
    const body = {
      has_meter: true,
      registration_id: 'reg-1',
      meter_id: 'meter-grid01-house0001',
      approval_status: 'DEWA_APPROVAL_PENDING',
    };
    fetchMock.mockResolvedValueOnce(jsonResponse(200, body));

    await expect(getMyRegistration()).resolves.toEqual(body);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://localhost:8000/api/v1/registration/me');
    expect(init.method).toBe('GET');
    expect(init.headers).toMatchObject({ Authorization: 'Bearer access' });
  });
});
