import * as SecureStore from 'expo-secure-store';

/** The last claim sent from this phone. */
export type MeterRegistration = {
  registrationId: string;
  meterId: string;
  /** ISO date-time. */
  submittedAt: string;
};

// TODO(api): the gateway has no "my registration" route yet, so the id is kept on the phone.
// One key per user, and it stays after sign-out so the user can still see the approval status.
function storageKey(userId: string) {
  return `gridx.meter-registration.${userId}`;
}

export function meterRegistrationQueryKey(userId: string | undefined) {
  return ['meter-registration', userId] as const;
}

export function meterStatusQueryKey(
  userId: string | undefined,
  registrationId: string | undefined,
) {
  return ['dashboard', userId, 'meter-status', registrationId] as const;
}

export async function saveMeterRegistration(
  userId: string,
  registration: MeterRegistration,
): Promise<void> {
  await SecureStore.setItemAsync(storageKey(userId), JSON.stringify(registration));
}

export async function getMeterRegistration(userId: string): Promise<MeterRegistration | null> {
  const value = await SecureStore.getItemAsync(storageKey(userId));

  if (!value) return null;

  try {
    return JSON.parse(value) as MeterRegistration;
  } catch {
    await SecureStore.deleteItemAsync(storageKey(userId));
    return null;
  }
}
