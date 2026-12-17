import type { EnergyBucketSize, SeriesRange, TimeRange } from './api';

/** Same as the web app, so a "day" starts at the same time on both. */
export const MARKET_TIME_ZONE = 'Asia/Dubai';

export type EnergyPeriod = 'day' | 'week' | 'month';

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const BUCKET_BY_PERIOD: Record<EnergyPeriod, EnergyBucketSize> = {
  day: '30m',
  week: '1h',
  month: '1d',
};

export const BUCKET_MS: Record<EnergyBucketSize, number> = {
  '5m': 5 * MINUTE_MS,
  '15m': 15 * MINUTE_MS,
  '30m': 30 * MINUTE_MS,
  '1h': 60 * MINUTE_MS,
  '1d': DAY_MS,
};

/** How far a time zone is ahead of UTC at one moment. */
function offsetMs(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(instant));

  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);

  const asUtc = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
    part('second'),
  );

  return asUtc - Math.floor(instant / 1000) * 1000;
}

/** The moment a calendar day starts in a time zone. Month and day may overflow, like Date.UTC. */
export function zonedDayStart(year: number, month: number, day: number, timeZone: string) {
  const guess = Date.UTC(year, month - 1, day);
  const first = guess - offsetMs(guess, timeZone);

  return new Date(guess - offsetMs(first, timeZone));
}

export type EnergyRange = SeriesRange & {
  period: EnergyPeriod;
  /** The end of the whole period. `to` of a request stops at "now" while the period is running. */
  end: string;
  /** True while "now" is inside the period, so the data can still change. */
  isCurrent: boolean;
};

/** `date` is the calendar day the user picked. Only its year, month and day are used. */
export function getEnergyRange(
  period: EnergyPeriod,
  date: Date,
  now = new Date(),
  timeZone = MARKET_TIME_ZONE,
): EnergyRange {
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();
  let endYear = year;
  let endMonth = month;
  let endDay = day;

  if (period === 'day') {
    endDay = day + 1;
  } else if (period === 'week') {
    // weeks run Monday to Sunday
    day -= (date.getDay() + 6) % 7;
    endYear = year;
    endMonth = month;
    endDay = day + 7;
  } else {
    day = 1;
    endMonth = month + 1;
    endDay = 1;
  }

  // normalise overflowing days, e.g. day 0 or 35
  const start = new Date(Date.UTC(year, month - 1, day));
  year = start.getUTCFullYear();
  month = start.getUTCMonth() + 1;
  day = start.getUTCDate();

  const stop = new Date(Date.UTC(endYear, endMonth - 1, endDay));
  endYear = stop.getUTCFullYear();
  endMonth = stop.getUTCMonth() + 1;
  endDay = stop.getUTCDate();

  const from = zonedDayStart(year, month, day, timeZone);
  const end = zonedDayStart(endYear, endMonth, endDay, timeZone);

  return {
    period,
    from: from.toISOString(),
    to: end.toISOString(),
    end: end.toISOString(),
    bucket: BUCKET_BY_PERIOD[period],
    timeZone,
    isCurrent: from.getTime() <= now.getTime() && now.getTime() < end.getTime(),
  };
}

/** The range to ask the API for: a running period stops at "now". */
export function getRequestRange(range: EnergyRange, now = new Date()): SeriesRange {
  const from = Date.parse(range.from);
  const end = Date.parse(range.end);
  // the end must be after the start, even when the period is still in the future
  const to = Math.max(Math.min(end, now.getTime()), from + MINUTE_MS);

  return {
    from: range.from,
    to: new Date(to).toISOString(),
    bucket: range.bucket,
    timeZone: range.timeZone,
  };
}

export function getSummaryRange(range: EnergyRange, now = new Date()): TimeRange {
  const { from, to } = getRequestRange(range, now);

  return { from, to };
}

/** "Today" as the market sees it, which can differ from the phone's date near midnight. */
export function getTodayRange(now = new Date(), timeZone = MARKET_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);

  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);

  return getEnergyRange(
    'day',
    new Date(part('year'), part('month') - 1, part('day')),
    now,
    timeZone,
  );
}
