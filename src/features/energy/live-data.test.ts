import type { EnergyBucket, EnergySummary, HouseDetails, MeterReading } from '@/features/iot/api';
import { getEnergyRange } from '@/features/iot/ranges';

import { buildTimeSeries, getLiveDevices, getSolarCard } from './live-data';

const summary = (generatedKwh: number, consumedKwh: number): EnergySummary => ({
  totals: {
    generatedKwh,
    consumedKwh,
    exportedKwh: 1.2,
    importedKwh: 3.4,
    storageChargedKwh: 0,
    storageDischargedKwh: 0,
  },
  flows: {
    solarToHomeKwh: 0,
    solarToStorageKwh: 0,
    solarToGridKwh: 0,
    gridToHomeKwh: 0,
    gridToStorageKwh: 0,
    storageToHomeKwh: 0,
    storageToGridKwh: 0,
  },
});

const bucket = (startsAt: string, solarKw = 0): EnergyBucket => ({
  startsAt,
  energy: {
    generatedKwh: 0,
    consumedKwh: 0,
    exportedKwh: 0,
    importedKwh: 0,
    storageChargedKwh: 0,
    storageDischargedKwh: 0,
  },
  averagePower: { solarKw, consumptionKw: 0, exportKw: 0, importKw: 0 },
});

describe('buildTimeSeries', () => {
  it('keeps weekly labels spread across the full week on Monday', () => {
    const range = getEnergyRange('week', new Date(2026, 10, 9), new Date('2026-11-09T01:00:00Z'));
    const result = buildTimeSeries([], range, new Date('2026-11-09T01:00:00Z'));

    expect(result.axis).toEqual(['Mon', 'Wed', 'Fri', 'Sun']);
    expect(new Set(result.axis).size).toBe(result.axis.length);
  });

  it('keeps a single first-day monthly bucket visible in the chart data', () => {
    const range = getEnergyRange('month', new Date(2026, 10, 1), new Date('2026-11-01T04:00:00Z'));
    const result = buildTimeSeries(
      [bucket(range.from, 2.5)],
      range,
      new Date('2026-11-01T04:00:00Z'),
    );

    expect(result.hasData).toBe(true);
    expect(result.series.generated).toEqual([2.5]);
    expect(result.pointCount).toBe(30);
    expect(result.axis).toEqual(['1 Nov', '11 Nov', '21 Nov', '30 Nov']);
    expect(result.peak).toMatchObject({ value: 2.5, index: 0 });
  });

  it('labels the end of a running day as 24:00, because the chart spans the whole day', () => {
    const now = new Date('2026-11-09T06:00:00Z');
    const range = getEnergyRange('day', new Date(2026, 10, 9), now);
    const result = buildTimeSeries([], range, now);

    expect(result.axis).toEqual(['00:00', '08:00', '16:00', '24:00']);
    expect(result.pointCount).toBe(48);
  });
});

describe('live totals and status', () => {
  it('uses the real balance to choose the deficit badge tone', () => {
    const card = getSolarCard(summary(2, 5));

    expect(card).toMatchObject({
      badge: 'Deficit',
      badgeTone: 'neutral',
    });
    expect(card.stats[0]).toEqual({ label: 'Consumed', value: '5.0 kWh' });
    expect(getSolarCard(summary(8, 5)).badgeTone).toBe('success');
  });

  it('does not describe offline meter readings as live generation', () => {
    const details: HouseDetails = {
      house: {
        houseId: 'house-1',
        grid: { gridId: 'grid-1', displayName: 'Home' },
        meterId: 'meter-1',
        deviceClass: 'residential_prosumer',
        ratedSolarKw: 5,
        meterStatus: 'offline',
      },
      flexibleAssets: [],
    };
    const reading: MeterReading = {
      meterId: 'meter-1',
      measuredAt: '2026-11-09T10:00:00Z',
      seq: 1,
      solarKw: 2,
      consumptionKw: 1,
      netKw: 1,
      storageAssets: [],
    };

    expect(getLiveDevices(details, reading, new Date('2026-11-09T10:10:00Z'))[0]).toMatchObject({
      status: 'idle',
      activity: 'Meter offline',
      lastSeen: '10 min ago',
    });
  });
});
