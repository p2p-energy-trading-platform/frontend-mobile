import type { EnergyTotals, MeterReading } from '@/features/iot/api';
import { formatKwh, NO_VALUE } from '@/features/iot/presentation';
import { formatAmount } from '@/shared/utils/format';

export function getGreeting(date = new Date()) {
  const hour = date.getHours();

  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatDateTime(date = new Date()) {
  const day = date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return `${day} · ${time}`;
}

/** "Sara Ahmed" -> "Sara". */
export function getFirstName(name?: string) {
  return name?.trim().split(/\s+/)[0] || 'there';
}

/** Today's energy card. The position is what was generated minus what was consumed. */
export function getEnergyPosition(totals?: EnergyTotals) {
  // rounded first, so a tiny difference does not show as "-0.0"
  const net = totals
    ? Math.round((totals.generatedKwh - totals.consumedKwh) * 10) / 10 || 0
    : undefined;

  let badge: string | undefined;
  if (net !== undefined) badge = net > 0 ? 'Surplus' : net < 0 ? 'Deficit' : 'Balanced';

  return {
    title: "Today's energy position",
    badge,
    badgeTone: net !== undefined && net > 0 ? ('success' as const) : ('neutral' as const),
    value: net === undefined ? NO_VALUE : `${net > 0 ? '+' : ''}${formatAmount(net, 1)}`,
    unit: 'kWh',
    stats: [
      { label: 'Generated', value: formatKwh(totals?.generatedKwh), highlight: true },
      { label: 'Consumed', value: formatKwh(totals?.consumedKwh) },
      { label: 'Exported', value: formatKwh(totals?.exportedKwh) },
      { label: 'Imported', value: formatKwh(totals?.importedKwh) },
    ],
  };
}

/** Charge of the home batteries, weighted by capacity. EV batteries are not counted. */
export function getBatterySoc(reading?: MeterReading | null) {
  const batteries = reading?.storageAssets.filter((asset) => asset.assetType === 'bess') ?? [];
  const capacity = batteries.reduce((sum, asset) => sum + asset.capacityKwh, 0);

  if (capacity <= 0) return NO_VALUE;

  const stored = batteries.reduce((sum, asset) => sum + asset.socPct * asset.capacityKwh, 0);

  return `${Math.round(stored / capacity)}%`;
}

function formatKw(value: number) {
  return `${formatAmount(Math.abs(value), 1)} kW`;
}

/** The three live numbers of the Home card. `netKw` is positive while exporting. */
export function getLiveStats(reading: MeterReading) {
  const { solarKw, consumptionKw, netKw } = reading;

  let grid = 'Balanced';
  if (netKw > 0.05) grid = `Exporting ${formatKw(netKw)}`;
  else if (netKw < -0.05) grid = `Importing ${formatKw(netKw)}`;

  return [
    { label: 'Solar', value: formatKw(solarKw) },
    { label: 'Home use', value: formatKw(consumptionKw) },
    { label: 'Grid', value: grid },
  ];
}
