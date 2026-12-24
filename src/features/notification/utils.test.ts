import { destinationFor, groupNotifications } from './utils';
import type { NotificationData } from './types';

const item = (id: string, occurredAt: Date): NotificationData => ({
  id,
  type: 'trade.sold',
  category: 'trading',
  title: 'Energy sold',
  body: 'You sold 5 kWh',
  data: {},
  occurredAt: occurredAt.toISOString(),
});

describe('notification utils', () => {
  it('groups by local day and skips empty groups', () => {
    const now = new Date(2026, 11, 24, 12);
    const sections = groupNotifications(
      [item('a', new Date(2026, 11, 24, 1)), item('b', new Date(2026, 11, 20))],
      now,
    );

    expect(sections.map((section) => section.key)).toEqual(['today', 'earlier']);
  });

  it('opens the matching history tab', () => {
    expect(destinationFor('/trades/1')?.href.params.tab).toBe('trades');
    expect(destinationFor('/orders/1')?.href.params.tab).toBe('orders');
    expect(destinationFor('/other')).toBeNull();
    expect(destinationFor()).toBeNull();
  });
});
