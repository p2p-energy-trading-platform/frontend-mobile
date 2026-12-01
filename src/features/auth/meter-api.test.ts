import { saveAuthTokens } from '@/lib/auth-token-store';

import { reverifyMeter } from './meter-api';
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
