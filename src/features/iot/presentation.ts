import { formatAmount } from '@/shared/utils/format';

/** Shown when the backend has no value yet. */
export const NO_VALUE = '—';

export function formatKwh(value?: number) {
  return value === undefined ? NO_VALUE : `${formatAmount(value, 1)} kWh`;
}

const MINUTE_MS = 60_000;

export function formatLastSeen(iso: string | undefined, now = new Date()) {
  if (!iso) return 'No data yet';

  const minutes = Math.floor((now.getTime() - Date.parse(iso)) / MINUTE_MS);

  if (Number.isNaN(minutes)) return 'No data yet';
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`;
}
