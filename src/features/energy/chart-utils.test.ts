import {
  areaPath,
  confidenceBandPath,
  formatHalfHour,
  formatSlotWindow,
  getPeak,
  getPriceSummary,
  seriesPoints,
  smoothPath,
} from './chart-utils';

describe('seriesPoints', () => {
  it('maps evenly sampled values into the plotting area', () => {
    expect(seriesPoints([0, 5, 10], 120, 100, 0, 10)).toEqual([
      { x: 0, y: 100 },
      { x: 60, y: 50 },
      { x: 120, y: 0 },
    ]);
  });

  it('centers a single sample horizontally', () => {
    expect(seriesPoints([5], 120, 100, 0, 10)).toEqual([{ x: 60, y: 50 }]);
  });
});

describe('confidenceBandPath', () => {
  it('closes the area between matching upper and lower series', () => {
    expect(
      confidenceBandPath(
        [
          { x: 0, y: 10 },
          { x: 10, y: 10 },
        ],
        [
          { x: 0, y: 20 },
          { x: 10, y: 20 },
        ],
      ),
    ).toBe('M0,10 L10,10 L10,20 L0,20 Z');
  });

  it('returns an empty path for mismatched series', () => {
    expect(
      confidenceBandPath(
        [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
        ],
        [{ x: 0, y: 1 }],
      ),
    ).toBe('');
  });
});

describe('formatHalfHour', () => {
  it('formats half-hour slot indices as 24-hour times', () => {
    expect(formatHalfHour(0)).toBe('00:00');
    expect(formatHalfHour(3)).toBe('01:30');
    expect(formatHalfHour(47)).toBe('23:30');
  });

  it('clamps out-of-range indices to the day', () => {
    expect(formatHalfHour(-1)).toBe('00:00');
    expect(formatHalfHour(48)).toBe('23:30');
  });
});

describe('getPriceSummary', () => {
  it('calculates low, high, average, and their half-hour slot times', () => {
    expect(getPriceSummary([0.3, 0.2, 0.4, 0.3])).toEqual({
      low: { value: 0.2, index: 1, time: '00:30' },
      high: { value: 0.4, index: 2, time: '01:00' },
      average: 0.3,
    });
  });

  it('selects the first slot when an extreme repeats', () => {
    const summary = getPriceSummary([0.4, 0.2, 0.4, 0.2]);

    expect(summary.low.index).toBe(1);
    expect(summary.high.index).toBe(0);
  });

  it('ignores slots before the start index', () => {
    const summary = getPriceSummary([0.1, 0.9, 0.3, 0.5], 2);

    expect(summary.low).toEqual({ value: 0.3, index: 2, time: '01:00' });
    expect(summary.high).toEqual({ value: 0.5, index: 3, time: '01:30' });
  });

  it('returns a zero summary for an empty series', () => {
    expect(getPriceSummary([])).toEqual({
      low: { value: 0, index: 0, time: '00:00' },
      high: { value: 0, index: 0, time: '00:00' },
      average: 0,
    });
  });
});

describe('formatSlotWindow', () => {
  it('formats a half-hour price slot', () => {
    expect(formatSlotWindow(4)).toBe('02:00–02:30');
  });

  it('wraps the last slot to midnight', () => {
    expect(formatSlotWindow(47)).toBe('23:30–00:00');
  });
});

describe('getPeak', () => {
  it('returns zeros for an empty series', () => {
    expect(getPeak([])).toEqual({ value: 0, index: 0, time: '00:00' });
  });

  it('handles a single sample', () => {
    expect(getPeak([4.2])).toEqual({ value: 4.2, index: 0, time: '00:00' });
  });

  it('maps 49 half-hour samples onto 24h', () => {
    const values = Array.from({ length: 49 }, (_, i) => (i === 27 ? 9 : 1));

    expect(getPeak(values)).toEqual({ value: 9, index: 27, time: '13:30' });
  });

  it('picks the first index when the peak repeats', () => {
    expect(getPeak([1, 5, 5, 2]).index).toBe(1);
  });
});

describe('smoothPath', () => {
  it('returns an empty path for fewer than 2 points', () => {
    expect(smoothPath([])).toBe('');
    expect(smoothPath([{ x: 0, y: 0 }])).toBe('');
  });

  it('draws a straight line for 2 points', () => {
    expect(
      smoothPath([
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ]),
    ).toBe('M0,0 L10,10');
  });

  it('curves through midpoints for 3 points', () => {
    expect(
      smoothPath([
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 20, y: 0 },
      ]),
    ).toBe('M0,0 Q10,10 15,5 L20,0');
  });
});

describe('areaPath', () => {
  it('closes the path down to the baseline', () => {
    expect(
      areaPath(
        [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
        ],
        50,
      ),
    ).toBe('M0,0 L10,10 L10,50 L0,50 Z');
  });

  it('returns an empty path for fewer than 2 points', () => {
    expect(areaPath([{ x: 0, y: 0 }], 50)).toBe('');
  });
});
