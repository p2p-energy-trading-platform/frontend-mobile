import type { ReadinessItem } from './types';

export const readinessItems: ReadinessItem[] = [
  {
    title: 'Email',
    status: 'Verified',
    hint: 'Ready for sign-in',
    icon: 'mail',
    tone: 'success',
    done: true,
  },
  {
    title: 'Identity / KYC',
    status: 'Approved',
    hint: 'Identity confirmed',
    icon: 'shield-check',
    tone: 'success',
    done: true,
  },
  {
    title: 'Payment method',
    status: 'Card + bank added',
    hint: 'Ready to transact',
    icon: 'account-balance-wallet',
    tone: 'success',
    done: true,
  },
  {
    title: 'Smart meter',
    status: 'Online · SM-784',
    hint: 'Last synced just now',
    icon: 'sensors',
    tone: 'info',
    done: true,
  },
];

export const disabledSettingsSections = ['Security', 'Notifications', 'Preferences'] as const;
