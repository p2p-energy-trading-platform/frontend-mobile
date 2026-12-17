import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/lib/api-client';
import { useAppStore } from '@/store/app-store';

import { getEnergySeries, getEnergySummary, getHouse, getLatestReading } from './api';
import { getRequestRange, getSummaryRange, type EnergyRange } from './ranges';

const READING_REFRESH_MS = 30_000;
const TOTALS_REFRESH_MS = 60_000;

/** All IoT data belongs to one user and one house, so the keys carry both. */
function useIotKey() {
  return useAppStore((state) => state.user?.userId);
}

export function useHouseDetails(houseId: string | undefined) {
  const userId = useIotKey();

  return useQuery({
    queryKey: ['iot', userId, 'house', houseId],
    queryFn: () => getHouse(houseId!),
    enabled: Boolean(userId && houseId),
    refetchOnMount: true,
  });
}

/** A house that has not reported yet has no reading (404). That is `null`, not an error. */
export function useLatestReading(houseId: string | undefined) {
  const userId = useIotKey();

  return useQuery({
    queryKey: ['iot', userId, 'latest-reading', houseId],
    queryFn: async () => {
      try {
        return await getLatestReading(houseId!);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;

        throw error;
      }
    },
    enabled: Boolean(userId && houseId),
    staleTime: READING_REFRESH_MS,
    refetchOnMount: true,
    refetchInterval: READING_REFRESH_MS,
  });
}

export function useEnergySummary(houseId: string | undefined, range: EnergyRange) {
  const userId = useIotKey();

  return useQuery({
    // the key uses the whole period, because "to" moves while the period is running
    queryKey: ['iot', userId, 'energy-summary', houseId, range.from, range.end],
    queryFn: () => getEnergySummary(houseId!, getSummaryRange(range)),
    enabled: Boolean(userId && houseId),
    refetchOnMount: true,
    refetchInterval: range.isCurrent ? TOTALS_REFRESH_MS : false,
  });
}

export function useEnergySeries(houseId: string | undefined, range: EnergyRange) {
  const userId = useIotKey();

  return useQuery({
    queryKey: ['iot', userId, 'energy-series', houseId, range.from, range.end, range.bucket],
    queryFn: () => getEnergySeries(houseId!, getRequestRange(range)),
    enabled: Boolean(userId && houseId),
    refetchOnMount: true,
    refetchInterval: range.isCurrent ? TOTALS_REFRESH_MS : false,
  });
}
