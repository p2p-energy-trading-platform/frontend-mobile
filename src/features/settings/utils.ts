import type { ReadinessItem, ReadinessProgress } from './types';

export function getReadinessProgress(items: readonly ReadinessItem[]): ReadinessProgress {
  const done = items.filter((item) => item.done).length;
  const total = items.length;

  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    next: items.find((item) => !item.done),
  };
}
