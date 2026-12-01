import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import { getAuthErrorMessage } from '@/features/auth/errors';
import { getRegistrationStatus } from '@/features/auth/meter-api';
import { reverifyRegistration } from '@/features/auth/meter-registration';
import {
  getMeterRegistration,
  meterRegistrationQueryKey,
  meterStatusQueryKey,
  type MeterRegistration,
} from '@/features/auth/meter-storage';
import { useAppStore } from '@/store/app-store';

import { listHouses } from './api';
import { getMeterCard } from './meter-card';

const HOUSES_REFRESH_MS = 60_000;
/** Status checks share a limit of 10 requests a minute with the meter validation. */
const METER_REFRESH_MS = 10_000;

type Options = {
  /** Only one mounted screen should poll, or the rate limit is reached. */
  poll?: boolean;
};

/** The user's house and, until there is one, the progress of the smart meter claim. */
export function useMeterStatus({ poll = true }: Options = {}) {
  const queryClient = useQueryClient();
  // part of every key, so another account never sees this user's cached data
  const userId = useAppStore((state) => state.user?.userId);

  const houses = useQuery({
    queryKey: ['dashboard', userId, 'houses'],
    queryFn: listHouses,
    enabled: Boolean(userId),
    refetchOnMount: true,
    // also keeps the meter online / offline status current,
    // and checks more often until the user's house appears
    refetchInterval: (query) => {
      if (!poll) return false;

      return query.state.data?.houses.length === 0 ? METER_REFRESH_MS : HOUSES_REFRESH_MS;
    },
  });

  const house = houses.data?.houses[0];
  // a retry clears `isError` while there is no data, so past failures are counted too
  const housesFailed = !houses.data && (houses.isError || houses.errorUpdateCount > 0);
  // the claim status must show even when the houses cannot be loaded
  const showStatus = !house && (Boolean(houses.data) || housesFailed);

  const registration = useQuery({
    queryKey: meterRegistrationQueryKey(userId),
    queryFn: () => getMeterRegistration(userId!),
    enabled: Boolean(userId),
    refetchOnMount: true,
  });

  const registrationId = registration.data?.registrationId;

  const meterStatus = useQuery({
    queryKey: meterStatusQueryKey(userId, registrationId),
    queryFn: () => getRegistrationStatus(registrationId!),
    enabled: showStatus && Boolean(registrationId),
    // a failed check is repeated by the interval or by a refresh
    retry: false,
    staleTime: 0,
    refetchOnMount: true,
    // only a pending request can still change
    refetchInterval: (query) =>
      poll && query.state.data?.approval_status === 'DEWA_APPROVAL_PENDING'
        ? METER_REFRESH_MS
        : false,
  });

  const reverifying = useRef(false);

  const reverification = useMutation({
    mutationFn: (saved: MeterRegistration) => reverifyRegistration(userId, saved),
    // sending the same request twice would create two DEWA requests
    retry: false,
    onSuccess: async (updated) => {
      queryClient.setQueryData(meterRegistrationQueryKey(userId), updated);
      await queryClient.resetQueries({
        queryKey: meterStatusQueryKey(userId, updated.registrationId),
      });
    },
    onSettled: () => {
      reverifying.current = false;
    },
  });

  const reverify = () => {
    // a ref blocks a second tap in the same frame
    if (!registration.data || reverifying.current) return;

    reverifying.current = true;
    reverification.mutate(registration.data);
  };

  const meterCard = showStatus
    ? getMeterCard({
        registration: registration.data,
        status: meterStatus.data?.approval_status,
        statusFailed: meterStatus.isError,
        housesFailed,
        // reading the update time re-renders after every check, so a long wait gets noticed
        now: meterStatus.dataUpdatedAt ? new Date(meterStatus.dataUpdatedAt) : undefined,
      })
    : undefined;

  const refreshMeterStatus = async () => {
    if (showStatus && registrationId) await meterStatus.refetch();
  };

  return {
    houses,
    house,
    meterCard,
    refreshMeterStatus,
    reverify,
    reverifying: reverification.isPending,
    // an old error must not show after another meter was submitted
    reverifyError:
      reverification.error && reverification.variables?.registrationId === registrationId
        ? getAuthErrorMessage(reverification.error, 'claimMeter')
        : undefined,
  };
}
