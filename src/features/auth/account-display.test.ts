import { getAccountInitials, getAccountName } from './account-display';

describe('account display values', () => {
  it('uses the first and last initials from the account name', () => {
    expect(getAccountInitials('Sam K Lee')).toBe('SL');
    expect(getAccountInitials('  Sara ')).toBe('SA');
  });

  it('uses the email local part when the account name is empty', () => {
    expect(getAccountName({ userId: 'u-1', email: 'sara@example.com' })).toBe('sara');
    expect(getAccountInitials(undefined)).toBe('');
  });
});
