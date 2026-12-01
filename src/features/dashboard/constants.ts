export const dashboardData = {
  userName: 'Sara',
  initials: 'SA',
  unreadCount: 3,
  property: 'Villa 47 · JLT Zone 4',
  meterStatus: 'Meter online',

  position: {
    title: "Today's energy position",
    badge: 'Surplus',
    value: '+12.4',
    unit: 'kWh',
    stats: [
      { label: 'Generated', value: '42.6 kWh', highlight: true },
      { label: 'Consumed', value: '30.2 kWh' },
      { label: 'Exported', value: '8.4 kWh' },
      { label: 'Imported', value: '0 kWh' },
    ],
  },

  summary: [
    { key: 'wallet', icon: 'account-balance-wallet', label: 'Wallet balance', value: 'AED 284.50' },
    { key: 'battery', icon: 'battery-charging-full', label: 'Battery SoC', value: '94%' },
  ],

  slot: {
    label: 'Current 30-min slot',
    time: '14:30 – 15:00',
    remaining: '18:19 remaining',
    price: 'AED 0.38',
    unit: 'per kWh · zone price',
  },
} as const;

export const meterCardContent = {
  none: {
    title: 'No smart meter connected',
    message: 'Connect your meter to see your energy data.',
    action: 'Connect smart meter',
    actionType: 'connect',
  },
  unknown: {
    title: 'Could not load your smart meter',
    message: 'If you have not connected a meter yet, you can do it now.',
    action: 'Connect smart meter',
    actionType: 'connect',
  },
  checking: { title: 'Smart meter', message: 'Checking the approval status…' },
  pending: {
    title: 'Waiting for DEWA approval',
    message: 'This can take a few minutes. The status updates here.',
  },
  delayed: {
    title: 'Approval is taking too long',
    message: 'You can send your meter ID again.',
    action: 'Send again',
    actionType: 'connect',
  },
  approved: {
    title: 'Meter approved',
    message: 'Setting up your meter. If this does not change in a few minutes, contact support.',
  },
  approvedUnknown: {
    title: 'Meter approved',
    message: 'Your meter details could not be loaded right now.',
  },
  rejected: {
    title: 'Meter request rejected',
    message: 'Try again, or use a different meter ID if this one is wrong.',
    action: 'Try again',
    actionType: 'reverify',
    changeMeterLabel: 'Use a different meter ID',
  },
  expired: {
    title: 'Meter request expired',
    message: 'DEWA did not answer in time.',
    action: 'Try again',
    actionType: 'reverify',
    changeMeterLabel: 'Use a different meter ID',
  },
  unavailable: {
    title: 'Could not check your meter request',
    message: 'If this continues, send your meter ID again.',
    action: 'Send again',
    actionType: 'connect',
  },
} as const;

export const meterSummaryContent = {
  online: 'Connected · meter online',
  offline: 'Connected · meter offline',
  loading: 'Checking status…',
};
