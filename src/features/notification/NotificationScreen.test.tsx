import { router } from 'expo-router';

import { useAppStore } from '@/store/app-store';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

import NotificationsScreen from './NotificationScreen';
import {
  archiveNotification,
  getUnreadCount,
  listNotifications,
  markAllAsRead,
  markAsRead,
} from './api';
import type { NotificationData } from './types';

jest.mock('./api', () => ({
  listNotifications: jest.fn(),
  getUnreadCount: jest.fn(),
  markAsRead: jest.fn(),
  markAllAsRead: jest.fn(),
  archiveNotification: jest.fn(),
}));

jest.mock('@/shared/components/ui/FilterDropdown', () => {
  const { Pressable, Text, View } =
    jest.requireActual<typeof import('react-native')>('react-native');

  return {
    FilterDropdown: ({
      options,
      onChange,
    }: {
      options: readonly { label: string; value: string }[];
      onChange: (value: string) => void;
    }) => (
      <View>
        {options.map((option) => (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={`Status option: ${option.label}`}
            onPress={() => onChange(option.value)}
          >
            <Text>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    ),
  };
});

const now = new Date();
const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12);
const earlier = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5, 12);

const notification = (
  id: string,
  title: string,
  occurredAt: Date,
  extra: Partial<NotificationData> = {},
): NotificationData => ({
  id,
  type: 'trade.sold',
  category: 'trading',
  title,
  body: `${title} details`,
  data: {},
  occurredAt: occurredAt.toISOString(),
  ...extra,
});

const orderFilled = notification('n1', 'Order filled', now, { actionUrl: '/orders/o1' });
const tradeSettled = notification('n2', 'Trade settled', yesterday, {
  actionUrl: '/trades/t1',
  readAt: yesterday.toISOString(),
});
const newSignIn = notification('n3', 'New sign-in', earlier, { category: 'security' });

const allItems = [orderFilled, tradeSettled, newSignIn];

function mockServer() {
  let items = [...allItems];
  const unreadCount = () => ({ unreadCount: items.filter((item) => !item.readAt).length });
  const read = (item: NotificationData) => ({ ...item, readAt: new Date().toISOString() });

  jest.mocked(listNotifications).mockImplementation(async ({ unreadOnly, category }) => ({
    notifications: items.filter(
      (item) => (!unreadOnly || !item.readAt) && (!category || item.category === category),
    ),
  }));
  jest.mocked(getUnreadCount).mockImplementation(async () => unreadCount());
  jest.mocked(markAsRead).mockImplementation(async (ids) => {
    items = items.map((item) => (ids.includes(item.id) ? read(item) : item));
    return unreadCount();
  });
  jest.mocked(markAllAsRead).mockImplementation(async () => {
    items = items.map(read);
    return unreadCount();
  });
  jest.mocked(archiveNotification).mockImplementation(async (id) => {
    items = items.filter((item) => item.id !== id);
  });
}

async function selectStatus(next: string) {
  await fireEvent.press(screen.getByRole('button', { name: `Status option: ${next}` }));
}

describe('NotificationsScreen', () => {
  beforeEach(() => {
    jest.mocked(router.canGoBack).mockReturnValue(true);
    useAppStore.getState().setUser({ userId: 'user-1', email: 'name@example.com' });
    useAppStore.getState().setAuthenticated(true);
    mockServer();
  });

  it('shows the notifications from the server grouped into their sections', async () => {
    await renderWithProviders(<NotificationsScreen />);

    expect(await screen.findByText('Today')).toBeOnTheScreen();
    expect(screen.getByText('Yesterday')).toBeOnTheScreen();
    expect(screen.getByText('Earlier')).toBeOnTheScreen();
    for (const item of allItems) {
      expect(screen.getByText(item.title)).toBeOnTheScreen();
    }
    expect(screen.getByText('2 unread')).toBeOnTheScreen();
  });

  it('asks the server for unread notifications only', async () => {
    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('Trade settled');

    await selectStatus('Unread');

    await waitFor(() =>
      expect(listNotifications).toHaveBeenLastCalledWith(
        expect.objectContaining({ unreadOnly: true, category: undefined }),
      ),
    );
    expect(await screen.findByText('Order filled')).toBeOnTheScreen();
    expect(screen.queryByText('Trade settled')).toBeNull();
  });

  it('asks the server for the selected category', async () => {
    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('Order filled');

    await fireEvent.press(screen.getByRole('button', { name: 'Security' }));

    expect(await screen.findByText('New sign-in')).toBeOnTheScreen();
    expect(screen.queryByText('Order filled')).toBeNull();
    expect(listNotifications).toHaveBeenLastCalledWith(
      expect.objectContaining({ category: 'security' }),
    );
  });

  it('marks a notification as read and opens its history tab', async () => {
    await renderWithProviders(<NotificationsScreen />);

    await fireEvent.press(await screen.findByRole('button', { name: 'Order filled, unread' }));

    expect(markAsRead).toHaveBeenCalledWith(['n1']);
    expect(router.navigate).toHaveBeenCalledWith({
      pathname: '/history',
      params: { tab: 'orders' },
    });
    expect(await screen.findByRole('button', { name: 'Order filled' })).toBeOnTheScreen();
  });

  it('marks only unread notifications in the selected category as read', async () => {
    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('New sign-in');

    await fireEvent.press(screen.getByRole('button', { name: 'Security' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Mark all notifications as read' }));

    await waitFor(() => expect(markAsRead).toHaveBeenCalledWith(['n3']));
    expect(markAllAsRead).not.toHaveBeenCalled();
  });

  it('marks all notifications as read up to the newest one shown', async () => {
    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('2 unread');

    await fireEvent.press(screen.getByRole('button', { name: 'Mark all notifications as read' }));

    expect(markAllAsRead).toHaveBeenCalledWith(new Date(now.getTime() + 1).toISOString());
    expect(await screen.findByText('0 unread')).toBeOnTheScreen();
  });

  it('removes an archived notification from the list', async () => {
    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('New sign-in');

    const archiveButtons = screen.getAllByRole('button', { name: 'Archive notification' });
    await fireEvent.press(archiveButtons[archiveButtons.length - 1]!);

    expect(jest.mocked(archiveNotification).mock.calls[0]?.[0]).toBe('n3');
    await waitFor(() => expect(screen.queryByText('New sign-in')).toBeNull());
  });

  it('shows the empty state when there are no notifications', async () => {
    jest.mocked(listNotifications).mockResolvedValue({ notifications: [] });
    await renderWithProviders(<NotificationsScreen />);

    expect(await screen.findByText('No notifications')).toBeOnTheScreen();
  });

  it('offers a retry when the list fails to load', async () => {
    jest.mocked(listNotifications).mockRejectedValueOnce(new Error('offline'));
    await renderWithProviders(<NotificationsScreen />);

    await fireEvent.press(await screen.findByText('Could not load notifications'));

    expect(await screen.findByText('Order filled')).toBeOnTheScreen();
  });

  it('uses back navigation when navigation history is available', async () => {
    await renderWithProviders(<NotificationsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Go back' }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('replaces with the home route when there is no navigation history', async () => {
    jest.mocked(router.canGoBack).mockReturnValue(false);
    await renderWithProviders(<NotificationsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Go back' }));

    expect(router.replace).toHaveBeenCalledWith('/');
    expect(router.back).not.toHaveBeenCalled();
  });
});
