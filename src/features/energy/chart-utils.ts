export type Point = { x: number; y: number };

/** Map evenly sampled values into an SVG plotting area. */
export function seriesPoints(
  values: number[],
  width: number,
  height: number,
  minValue: number,
  maxValue: number,
): Point[] {
  const span = Math.max(maxValue - minValue, Number.EPSILON);
  return values.map((value, index) => ({
    x: values.length < 2 ? width / 2 : (index / (values.length - 1)) * width,
    y: height - ((value - minValue) / span) * height,
  }));
}

/** Enclosed path between matching upper/lower confidence series. */
export function confidenceBandPath(upper: Point[], lower: Point[]) {
  if (upper.length < 2 || lower.length !== upper.length) return '';
  const lowerPath = smoothPath([...lower].reverse());
  if (!lowerPath) return '';
  return `${smoothPath(upper)} ${lowerPath.replace(/^M/, 'L')} Z`;
}

/** Labels a half-hourly slot using the local 24-hour clock. */
export function formatHalfHour(index: number) {
  const minutes = Math.max(0, Math.min(47, Math.floor(index))) * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function getPriceSummary(allValues: number[], fromIndex = 0) {
  const values = allValues.slice(fromIndex);

  if (values.length === 0) {
    return {
      low: { value: 0, index: 0, time: '00:00' },
      high: { value: 0, index: 0, time: '00:00' },
      average: 0,
    };
  }

  const lowValue = Math.min(...values);
  const highValue = Math.max(...values);
  const lowIndex = fromIndex + values.indexOf(lowValue);
  const highIndex = fromIndex + values.indexOf(highValue);

  return {
    low: { value: lowValue, index: lowIndex, time: formatHalfHour(lowIndex) },
    high: { value: highValue, index: highIndex, time: formatHalfHour(highIndex) },
    average: values.reduce((total, value) => total + value, 0) / values.length,
  };
}

/** Return the 30-minute interval for a sampled price slot. */
export function formatSlotWindow(index: number) {
  const start = formatHalfHour(index);
  const end = index >= 47 ? '00:00' : formatHalfHour(index + 1);
  return `${start}–${end}`;
}

/** Smooth line through points (quadratic curves between midpoints). */
export function smoothPath(points: Point[]) {
  if (points.length < 2) return '';

  const first = points[0];
  if (!first) return '';

  let d = `M${first.x},${first.y}`;

  for (let i = 1; i < points.length - 1; i++) {
    const point = points[i];
    const next = points[i + 1];
    if (!point || !next) continue;

    const mx = (point.x + next.x) / 2;
    const my = (point.y + next.y) / 2;
    d += ` Q${point.x},${point.y} ${mx},${my}`;
  }

  const last = points[points.length - 1];
  if (!last) return '';

  return `${d} L${last.x},${last.y}`;
}

export function areaPath(points: Point[], baseline: number) {
  if (points.length < 2) return '';

  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return '';

  return `${smoothPath(points)} L${last.x},${baseline} L${first.x},${baseline} Z`;
}

/** Peak of a series sampled evenly over 24h. */
export function getPeak(values: number[]) {
  if (values.length === 0) {
    return { value: 0, index: 0, time: '00:00' };
  }

  const max = Math.max(...values);
  const index = values.indexOf(max);
  const minutes = values.length > 1 ? Math.round((index / (values.length - 1)) * 24 * 60) : 0;
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');

  return { value: max, index, time: `${hh}:${mm}` };
}
