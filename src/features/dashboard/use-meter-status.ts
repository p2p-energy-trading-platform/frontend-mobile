import { useQuery } from '@tanstack/react-query';

import { getRegistrationStatus } from '@/features/auth/meter-api';
import { getMeterRegistration, meterRegistrationQueryKey } from '@/features/auth/meter-storage';
import { useAppStore } from '@/store/app-store';

import { listHouses } from './api';
import { getMeterCard } from './meter-card';

const HOUSES_REFRESH_MS = 60_000;
/** Status checks share a limit of 10 requests a minute with the meter validation. */
const METER_REFRESH_MS = 10_000;

/** The user's house and, until there is one, the progress of the smart meter claim. */
export function useMeterStatus() {
  // part of every key, so another account never sees this user's cached data
  const userId = useAppStore((state) => state.user?.userId);

  const houses = useQuery({
    queryKey: ['dashboard', userId, 'houses'],
    queryFn: listHouses,
    enabled: Boolean(userId),
    refetchOnMount: true,
    // also keeps the meter online / offline status current,
    // and checks more often until the user's house appears
    refetchInterval: (query) =>
      query.state.data?.houses.length === 0 ? METER_REFRESH_MS : HOUSES_REFRESH_MS,
  });

  const hasNoHouse = houses.isSuccess && houses.data.houses.length === 0;

  const registration = useQuery({
    queryKey: meterRegistrationQueryKey(userId),
    queryFn: () => getMeterRegistration(userId!),
    enabled: Boolean(userId),
    refetchOnMount: true,
  });

  const registrationId = registration.data?.registrationId;

  const meterStatus = useQuery({
    queryKey: ['dashboard', userId, 'meter-status', registrationId],
    queryFn: () => getRegistrationStatus(registrationId!),
    enabled: hasNoHouse && Boolean(registrationId),
    // a failed check is repeated by the interval or by a refresh
    retry: false,
    staleTime: 0,
    refetchOnMount: true,
    // only a pending request can still change
    refetchInterval: (query) =>
      query.state.data?.approval_status === 'DEWA_APPROVAL_PENDING' ? METER_REFRESH_MS : false,
  });

  const meterCard = hasNoHouse
    ? getMeterCard({
        registration: registration.data,
        status: meterStatus.data?.approval_status,
        statusFailed: meterStatus.isError,
        // reading the update time re-renders after every check, so a long wait gets noticed
        now: meterStatus.dataUpdatedAt ? new Date(meterStatus.dataUpdatedAt) : undefined,
      })
    : undefined;

  const refreshMeterStatus = async () => {
    if (hasNoHouse && registrationId) await meterStatus.refetch();
  };

  return { houses, meterCard, refreshMeterStatus };
}
