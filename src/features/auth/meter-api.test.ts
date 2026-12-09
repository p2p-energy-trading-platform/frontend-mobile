import { saveAuthTokens } from '@/lib/auth-token-store';

import { getMyRegistration, reverifyMeter } from './meter-api';
import { isValidMeterId, normalizeMeterId } from './utils';

describe('reverifyMeter', () => {
  it('posts the saved ids to the re-verify route', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    await saveAuthTokens({ accessToken: 'access', refreshToken: 'refresh' });

    await reverifyMeter('reg-1', 'MTR-1');

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8000/api/v1/registration/reverify');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ registration_id: 'reg-1', meter_id: 'MTR-1' });
  });
});

describe('meter ID rule', () => {
  it('only trims the ID', () => {
    expect(normalizeMeterId('  MTR-78 29-XY  ')).toBe('MTR-78 29-XY');
  });

  it('accepts 1 to 100 characters', () => {
    expect(isValidMeterId('A')).toBe(true);
    expect(isValidMeterId('a'.repeat(100))).toBe(true);
    expect(isValidMeterId(` ${'a'.repeat(100)} `)).toBe(true);
    expect(isValidMeterId('a'.repeat(101))).toBe(false);
    expect(isValidMeterId('   ')).toBe(false);
  });
});

describe('getMyRegistration', () => {
  it('loads the signed-in user registration from the API', async () => {
    const body = {
      has_meter: true,
      registration_id: 'reg-1',
      meter_id: 'meter-grid01-house0001',
      approval_status: 'DEWA_APPROVAL_PENDING',
    };
    const fetchMock = jest
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => body });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    await saveAuthTokens({ accessToken: 'access', refreshToken: 'refresh' });

    await expect(getMyRegistration()).resolves.toEqual(body);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8000/api/v1/registration/me');
    expect(options.method).toBe('GET');
    expect(options.headers).toMatchObject({ Authorization: 'Bearer access' });
  });
});
