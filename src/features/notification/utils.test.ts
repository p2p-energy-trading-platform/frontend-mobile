import { notifications } from './constants';
import { groupNotifications } from './utils';

describe('groupNotifications', () => {
  it('puts notifications into Today, Yesterday, and Earlier sections', () => {
    const sections = groupNotifications(notifications);

    expect(sections.map(({ key, label }) => ({ key, label }))).toEqual([
      { key: 'today', label: 'Today' },
      { key: 'yesterday', label: 'Yesterday' },
      { key: 'earlier', label: 'Earlier' },
    ]);
    expect(sections.map(({ items }) => items.map(({ id }) => id))).toEqual([
      ['n1', 'n2', 'n3', 'n4', 'n5'],
      ['n6', 'n7', 'n8', 'n9', 'n10'],
      ['n11', 'n12'],
    ]);
  });

  it('omits empty sections and preserves item order within each section', () => {
    const items = [notifications[11]!, notifications[1]!, notifications[0]!];

    expect(groupNotifications(items)).toEqual([
      {
        key: 'today',
        label: 'Today',
        items: [notifications[1], notifications[0]],
      },
      {
        key: 'earlier',
        label: 'Earlier',
        items: [notifications[11]],
      },
    ]);
  });

  it('returns no sections for an empty list', () => {
    expect(groupNotifications([])).toEqual([]);
  });
});
