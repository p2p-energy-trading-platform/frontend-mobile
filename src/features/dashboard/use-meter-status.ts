import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import { getAuthErrorMessage } from '@/features/auth/errors';
import {
  getMyRegistration,
  myRegistrationQueryKey,
  reverifyMeter,
} from '@/features/auth/meter-api';
import { getFailedRequest } from '@/features/auth/meter-registration';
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
    queryKey: myRegistrationQueryKey(userId),
    queryFn: getMyRegistration,
    enabled: Boolean(userId) && showStatus,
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

  const failedRequest = getFailedRequest(registration.data);
  const reverifying = useRef(false);

  const reverification = useMutation({
    mutationFn: ({ registrationId, meterId }: { registrationId: string; meterId: string }) =>
      reverifyMeter(registrationId, meterId),
    // sending the same request twice would create two DEWA requests
    retry: false,
    onSuccess: () => queryClient.resetQueries({ queryKey: myRegistrationQueryKey(userId) }),
    onSettled: () => {
      reverifying.current = false;
    },
  });

  const reverify = () => {
    // a ref blocks a second tap in the same frame
    if (!failedRequest || reverifying.current) return;

    reverifying.current = true;
    reverification.mutate(failedRequest);
  };

  const meterCard = showStatus
    ? getMeterCard({
        registration: registration.data,
        failed: registration.isError,
        housesFailed,
      })
    : undefined;

  const refreshMeterStatus = async () => {
    if (showStatus) await registration.refetch();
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
      reverification.error &&
      reverification.variables?.registrationId === registration.data?.registration_id
        ? getAuthErrorMessage(reverification.error, 'claimMeter')
        : undefined,
  };
}
