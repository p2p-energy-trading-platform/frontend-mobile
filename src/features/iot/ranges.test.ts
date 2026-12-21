import { getEnergyRange, getTodayRange } from './ranges';

describe('getEnergyRange', () => {
  it('uses a Monday-to-Sunday week across the market timezone', () => {
    const range = getEnergyRange(
      'week',
      new Date(2026, 10, 9, 12),
      new Date('2026-11-10T12:00:00Z'),
    );

    expect(range.from).toBe('2026-11-08T20:00:00.000Z');
    expect(range.end).toBe('2026-11-15T20:00:00.000Z');
    expect(range.bucket).toBe('1h');
  });

  it('includes the full month when selected on its first day', () => {
    const range = getEnergyRange(
      'month',
      new Date(2026, 10, 1, 12),
      new Date('2026-11-01T04:00:00Z'),
    );

    expect(range.from).toBe('2026-10-31T20:00:00.000Z');
    expect(range.end).toBe('2026-11-30T20:00:00.000Z');
    expect(range.isCurrent).toBe(true);
    expect(range.bucket).toBe('1d');
  });

  it('uses the market calendar date for today near UTC midnight', () => {
    const range = getTodayRange(new Date('2026-12-31T21:30:00Z'));

    expect(range.from).toBe('2026-12-31T20:00:00.000Z');
    expect(range.isCurrent).toBe(true);
  });
});
