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

const now = new Date(2026, 11, 24, 12);

describe('groupNotifications', () => {
  it('puts notifications into Today, Yesterday, and Earlier sections', () => {
    const sections = groupNotifications(
      [
        item('a', new Date(2026, 11, 24, 11)),
        item('b', new Date(2026, 11, 24, 1)),
        item('c', new Date(2026, 11, 23, 22)),
        item('d', new Date(2026, 11, 20)),
      ],
      now,
    );

    expect(sections.map(({ key, label }) => ({ key, label }))).toEqual([
      { key: 'today', label: 'Today' },
      { key: 'yesterday', label: 'Yesterday' },
      { key: 'earlier', label: 'Earlier' },
    ]);
    expect(sections.map(({ items }) => items.map(({ id }) => id))).toEqual([
      ['a', 'b'],
      ['c'],
      ['d'],
    ]);
  });

  it('omits empty sections and preserves item order within each section', () => {
    const sections = groupNotifications(
      [
        item('b', new Date(2026, 11, 24, 1)),
        item('a', new Date(2026, 11, 24, 11)),
        item('d', new Date(2026, 11, 20)),
      ],
      now,
    );

    expect(sections.map(({ key }) => key)).toEqual(['today', 'earlier']);
    expect(sections[0]?.items.map(({ id }) => id)).toEqual(['b', 'a']);
  });

  it('returns no sections for an empty list', () => {
    expect(groupNotifications([], now)).toEqual([]);
  });
});

describe('destinationFor', () => {
  it('opens the matching history tab', () => {
    expect(destinationFor('/trades/1')?.href.params.tab).toBe('trades');
    expect(destinationFor('/orders/1')?.href.params.tab).toBe('orders');
    expect(destinationFor('/other')).toBeNull();
    expect(destinationFor()).toBeNull();
  });
});
