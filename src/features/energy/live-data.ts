import type {
  EnergyBucket,
  EnergySummary,
  HouseDetails,
  MeterReading,
  StorageAssetReading,
} from '@/features/iot/api';
import { BUCKET_MS, type EnergyRange } from '@/features/iot/ranges';
import { formatAmount } from '@/shared/utils/format';

import type { BalanceSource, Device, TimeSeries } from './types';

/** Shown when the backend has no value yet. */
export const NO_VALUE = '—';

const MINUTE_MS = 60_000;
const IDLE_KW = 0.05;

export function formatKwh(value?: number) {
  return value === undefined ? NO_VALUE : `${formatAmount(value, 1)} kWh`;
}

/* ---------- Time series ---------- */

function formatInZone(instant: number, timeZone: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, ...options }).format(new Date(instant));
}

function formatTick(instant: number, range: EnergyRange) {
  if (range.period === 'day') {
    return formatInZone(instant, range.timeZone, {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
  }

  if (range.period === 'week') {
    return formatInZone(instant, range.timeZone, { weekday: 'short' });
  }

  return formatInZone(instant, range.timeZone, { day: 'numeric', month: 'short' });
}

function formatPeakTime(instant: number, range: EnergyRange) {
  if (range.period === 'day') return formatTick(instant, range);

  if (range.period === 'week') {
    const day = formatInZone(instant, range.timeZone, { weekday: 'short' });
    const time = formatInZone(instant, range.timeZone, {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });

    return `${day} ${time}`;
  }

  return formatTick(instant, range);
}

export type TimeSeriesView = {
  series: TimeSeries;
  /** Four labels, evenly spaced from the start to the end of the data. */
  axis: string[];
  /** The highest solar output. `label` is empty when nothing was generated. */
  peak: { value: number; index: number; label: string };
  /** False when no bucket has a reading, so the chart would be a flat line. */
  hasData: boolean;
};

/**
 * The API only returns buckets that have readings. The chart needs evenly spaced values,
 * so every missing bucket becomes 0. A running period stops at "now".
 */
export function buildTimeSeries(
  buckets: readonly EnergyBucket[],
  range: EnergyRange,
  now = new Date(),
): TimeSeriesView {
  const width = BUCKET_MS[range.bucket];
  const from = Date.parse(range.from);
  const end = Date.parse(range.end);

  const total = Math.max(1, Math.round((end - from) / width));
  const elapsed = Math.floor((now.getTime() - from) / width) + 1;
  const count = range.isCurrent ? Math.max(1, Math.min(total, elapsed)) : total;

  const generated = new Array<number>(count).fill(0);
  const consumed = new Array<number>(count).fill(0);
  const exported = new Array<number>(count).fill(0);
  let hasData = false;

  for (const bucket of buckets) {
    const index = Math.round((Date.parse(bucket.startsAt) - from) / width);

    if (index < 0 || index >= count) continue;

    generated[index] = bucket.averagePower.solarKw;
    consumed[index] = bucket.averagePower.consumptionKw;
    exported[index] = bucket.averagePower.exportKw;
    hasData = true;
  }

  const span = count * width;
  const axis = [0, 1, 2, 3].map((step) => {
    const instant = from + (span * step) / 3;

    // the end of a day is 24:00, not 00:00 of the next day
    if (step === 3 && range.period === 'day') return '24:00';
    // the last label belongs to the last day, not to the day after it
    return formatTick(step === 3 ? instant - MINUTE_MS : instant, range);
  });

  const max = Math.max(...generated);
  const index = max > 0 ? generated.indexOf(max) : 0;

  return {
    series: { generated, consumed, exported },
    axis: range.isCurrent && range.period === 'day' ? [...axis.slice(0, 3), 'Now'] : axis,
    peak: {
      value: max,
      index,
      label: max > 0 ? formatPeakTime(from + index * width, range) : '',
    },
    hasData,
  };
}

/* ---------- Totals ---------- */

export function getSolarCard(summary?: EnergySummary) {
  const totals = summary?.totals;
  const net = totals
    ? Math.round((totals.generatedKwh - totals.consumedKwh) * 10) / 10 || 0
    : undefined;

  let badge: string | undefined;
  if (net !== undefined) badge = net > 0 ? 'Surplus' : net < 0 ? 'Deficit' : 'Balanced';

  const selfUse = summary?.selfConsumptionPct;

  return {
    title: 'Solar generation',
    badge,
    value: totals ? formatAmount(totals.generatedKwh, 1) : NO_VALUE,
    unit: 'kWh',
    stats: [
      { label: 'Consumed', value: formatKwh(totals?.consumedKwh) },
      {
        label: 'Self-use',
        value: selfUse === undefined ? NO_VALUE : `${formatAmount(selfUse, 1)} %`,
      },
      { label: 'Exported', value: formatKwh(totals?.exportedKwh) },
    ],
  };
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function segments(items: { label: string; value: number; color: 0 | 3 | 4 }[]) {
  return items.map((item) => ({ ...item, value: round1(item.value) })).filter((i) => i.value > 0);
}

/** Where the energy came from and where it went, from the flows of the period. */
export function getBalance(summary?: EnergySummary) {
  const flows = summary?.flows;

  const solar = flows ? flows.solarToHomeKwh + flows.solarToStorageKwh + flows.solarToGridKwh : 0;
  const grid = flows ? flows.gridToHomeKwh + flows.gridToStorageKwh : 0;
  const battery = flows ? flows.storageToHomeKwh + flows.storageToGridKwh : 0;

  const sources: BalanceSource[] = [
    {
      key: 'solar',
      label: 'Solar',
      icon: 'sun',
      tone: 'warning',
      total: formatKwh(flows ? solar : undefined),
      segments: segments([
        { label: 'Home', value: flows?.solarToHomeKwh ?? 0, color: 3 },
        { label: 'Battery', value: flows?.solarToStorageKwh ?? 0, color: 0 },
        { label: 'Export', value: flows?.solarToGridKwh ?? 0, color: 4 },
      ]),
    },
    {
      key: 'grid',
      label: 'Grid import',
      icon: 'south-west',
      tone: 'info',
      total: formatKwh(flows ? grid : undefined),
      segments: segments([
        { label: 'Home', value: flows?.gridToHomeKwh ?? 0, color: 3 },
        { label: 'Battery', value: flows?.gridToStorageKwh ?? 0, color: 0 },
      ]),
    },
    {
      key: 'battery',
      label: 'Battery',
      icon: 'battery',
      tone: 'accent',
      total: formatKwh(flows ? battery : undefined),
      segments: segments([
        { label: 'Home', value: flows?.storageToHomeKwh ?? 0, color: 3 },
        { label: 'Export', value: flows?.storageToGridKwh ?? 0, color: 4 },
      ]),
    },
  ];

  return {
    sources,
    footer: {
      label: 'Exported to the grid',
      value: formatKwh(summary?.totals.exportedKwh),
    },
  };
}

/* ---------- Devices ---------- */

export function formatLastSeen(iso: string | undefined, now = new Date()) {
  if (!iso) return 'No data yet';

  const minutes = Math.floor((now.getTime() - Date.parse(iso)) / MINUTE_MS);

  if (Number.isNaN(minutes)) return 'No data yet';
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`;
}

function formatSignedKw(value: number) {
  const sign = value > IDLE_KW ? '+' : value < -IDLE_KW ? '-' : '';

  return `${sign}${formatAmount(Math.abs(value), 1)}`;
}

function storageActivity(asset: StorageAssetReading) {
  if (asset.powerKw > IDLE_KW) return 'Charging';
  if (asset.powerKw < -IDLE_KW) return 'Discharging';

  return 'Idle';
}

/**
 * The devices the backend knows: solar, home batteries and EVs.
 * Chargers and flexible loads are not reported yet, so the caller adds them.
 */
export function getLiveDevices(
  details: HouseDetails,
  reading: MeterReading | null | undefined,
  now = new Date(),
): Device[] {
  const { house, flexibleAssets } = details;
  const meterOnline = house.meterStatus === 'online';
  const lastSeen = formatLastSeen(reading?.measuredAt ?? house.lastHeartbeatAt, now);
  const devices: Device[] = [];

  if (house.ratedSolarKw !== undefined && house.ratedSolarKw > 0) {
    devices.push({
      key: 'solar',
      name: 'Rooftop solar',
      model: `Rated ${formatAmount(house.ratedSolarKw, 1)} kW`,
      icon: 'sun',
      category: 'solar',
      status: meterOnline && reading ? 'online' : 'idle',
      tone: 'warning',
      value: reading ? formatSignedKw(reading.solarKw) : NO_VALUE,
      unit: 'kW',
      activity: !reading
        ? 'Waiting for data'
        : reading.solarKw > IDLE_KW
          ? 'Generating'
          : 'Not generating',
      health: 'good',
      lastSeen,
      control: 'monitoring',
    });
  }

  const count = (type: 'bess' | 'ev') => flexibleAssets.filter((a) => a.assetType === type).length;
  const seen = { bess: 0, ev: 0 };

  for (const asset of flexibleAssets) {
    seen[asset.assetType] += 1;

    const live = reading?.storageAssets.find((item) => item.assetId === asset.assetId);
    const isBattery = asset.assetType === 'bess';
    const base = isBattery ? 'Home battery' : 'Electric vehicle';
    const suffix = count(asset.assetType) > 1 ? ` ${seen[asset.assetType]}` : '';
    const unplugged = !isBattery && live?.pluggedIn === false;

    devices.push({
      key: asset.assetId,
      name: `${base}${suffix}`,
      model: `${formatAmount(asset.capacityKwh, 1)} kWh · up to ${formatAmount(asset.maxChargeKw, 1)} kW`,
      icon: isBattery ? 'battery' : 'car',
      category: isBattery ? 'battery' : 'ev',
      status: meterOnline && live && !unplugged ? 'online' : 'idle',
      tone: isBattery ? 'accent' : 'purple',
      value: live ? formatSignedKw(live.powerKw) : NO_VALUE,
      unit: 'kW',
      activity: !live ? 'Waiting for data' : unplugged ? 'Not plugged in' : storageActivity(live),
      stateOfCharge: live ? Math.round(live.socPct) : undefined,
      health: 'good',
      lastSeen,
      control: 'controllable',
    });
  }

  return devices;
}
