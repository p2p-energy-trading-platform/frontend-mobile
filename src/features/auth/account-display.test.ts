import { getAccountInitials, getAccountName, getMemberSince } from './account-display';

describe('account display values', () => {
  it('uses the first and last initials from the account name', () => {
    expect(getAccountInitials('Sam K Lee')).toBe('SL');
    expect(getAccountInitials('  Sara ')).toBe('SA');
  });

  it('uses the email local part when the account name is empty', () => {
    expect(getAccountName({ userId: 'u-1', email: 'sara@example.com' })).toBe('sara');
    expect(getAccountInitials(undefined)).toBe('');
  });

  it('formats a member join date from the account profile', () => {
    expect(getMemberSince('2025-06-15T12:00:00.000Z')).toBe('June 2025');
    expect(getMemberSince(undefined)).toBeUndefined();
    expect(getMemberSince('invalid')).toBeUndefined();
  });
});
