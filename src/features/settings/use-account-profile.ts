import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/lib/api-client';
import { saveSessionUser } from '@/lib/auth-token-store';
import { useAppStore, type SessionUser } from '@/store/app-store';

import { getAccountProfile, getMe, updateAccountProfile } from '../auth/api';
import type { AccountProfileResponse, MeResponse } from '../auth/api';

export type AccountDetails = {
  name: string;
  email: string;
  status: string;
  kycStatus?: SessionUser['kycStatus'];
  createdAt?: string;
};

function toAccountDetails(me: MeResponse, profile: AccountProfileResponse): AccountDetails {
  return {
    name: profile.name?.trim() || me.name,
    email: me.email || profile.email || '',
    status: profile.status || me.status,
    ...(me.kycStatus ? { kycStatus: me.kycStatus } : {}),
    ...(profile.createdAt ? { createdAt: profile.createdAt } : {}),
  };
}

function loadErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'We couldn’t load your account details. Please try again.';
}

export function useAccountProfile() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [meResult, profileResult] = await Promise.allSettled([getMe(), getAccountProfile()]);

    if (meResult.status === 'rejected') {
      setError(loadErrorMessage(meResult.reason));
      setLoading(false);
      return;
    }

    const me = meResult.value;
    const profile = profileResult.status === 'fulfilled' ? profileResult.value : {};
    const nextAccount = toAccountDetails(me, profile);
    const nextUser: SessionUser = {
      userId: me.userId,
      email: nextAccount.email,
      name: nextAccount.name,
      role: me.role,
      status: nextAccount.status,
      ...(me.kycStatus ? { kycStatus: me.kycStatus } : {}),
    };

    setAccount(nextAccount);
    useAppStore.getState().setUser(nextUser);
    await saveSessionUser(nextUser);

    if (profileResult.status === 'rejected') {
      setError('Some profile details could not be loaded. Pull to retry or try again shortly.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(reload);
  }, [reload]);

  const updateName = useCallback(async (name: string) => {
    await updateAccountProfile({ name });
    const current = useAppStore.getState().user;
    if (current) {
      const updated = { ...current, name };
      useAppStore.getState().setUser(updated);
      await saveSessionUser(updated);
    }
    setAccount((previous) => (previous ? { ...previous, name } : previous));
  }, []);

  return { account, loading, error, reload, updateName };
}
