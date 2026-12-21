import { areaPath, smoothPath } from './chart-utils';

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
