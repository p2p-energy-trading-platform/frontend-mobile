/** Values the backend does not provide yet stay as sample data. */
export const dashboardData = {
  // TODO(api): use the unread count once the gateway has a notifications route.
  unreadCount: 0,

  // TODO(api): the wallet has its own ticket.
  wallet: {
    icon: 'account-balance-wallet',
    label: 'Sample · wallet balance',
    value: 'AED 284.50',
  },

  // TODO(api): the gateway has no market price route.
  slot: {
    label: 'Sample · current 30-min slot',
    time: '14:30 – 15:00',
    remaining: '18:19 remaining',
    price: 'AED 0.38',
    unit: 'per kWh · zone price',
  },
} as const;
