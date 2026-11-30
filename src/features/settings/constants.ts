import type { ReadinessItem, ProfileDetail } from './types';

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

export const profileDetails: ProfileDetail[] = [
  { label: 'Legal name', value: 'Aisha Mariam Al-Zaabi', locked: true },
  { label: 'Date of birth', value: '14 March 2003', locked: true },
  { label: 'Nationality', value: 'United Arab Emirates', locked: true },
  { label: 'Email', value: 'aisha.alzaabi@example.com', action: 'Change' },
  { label: 'Mobile', value: '+971 50 123 4567', action: 'Change' },
  { label: 'Residential address', value: 'Dubai South, Dubai', action: 'Edit' },
  { label: 'Emirate', value: 'Dubai' },
];

export const disabledSettingsSections = ['Security', 'Notifications', 'Preferences'] as const;
