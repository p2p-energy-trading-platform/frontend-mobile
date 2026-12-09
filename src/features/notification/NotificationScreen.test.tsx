import { router } from 'expo-router';

import { fireEvent, renderWithProviders, screen } from '@/test/render';

import NotificationsScreen from './NotificationScreen';
import { notifications } from './constants';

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

async function selectStatus(next: string) {
  await fireEvent.press(screen.getByRole('button', { name: `Status option: ${next}` }));
}

describe('NotificationsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(router.canGoBack).mockReturnValue(true);
  });

  it('shows all constant notifications grouped into their sections', async () => {
    await renderWithProviders(<NotificationsScreen />);

    expect(screen.getByText('Today')).toBeOnTheScreen();
    expect(screen.getByText('Yesterday')).toBeOnTheScreen();
    expect(screen.getByText('Earlier')).toBeOnTheScreen();

    for (const notification of notifications) {
      expect(screen.getByText(notification.title)).toBeOnTheScreen();
    }
  });

  it('filters notifications by All, Unread, and Read status', async () => {
    await renderWithProviders(<NotificationsScreen />);

    await selectStatus('Unread');
    const unreadItems = notifications.filter(({ unread }) => unread);
    for (const notification of unreadItems) {
      expect(screen.getByText(notification.title)).toBeOnTheScreen();
    }
    for (const notification of notifications.filter(({ unread }) => !unread)) {
      expect(screen.queryByText(notification.title)).toBeNull();
    }

    await selectStatus('Read');
    const readItems = notifications.filter(({ unread }) => !unread);
    for (const notification of readItems) {
      expect(screen.getByText(notification.title)).toBeOnTheScreen();
    }
    for (const notification of unreadItems) {
      expect(screen.queryByText(notification.title)).toBeNull();
    }

    await selectStatus('All');
    for (const notification of notifications) {
      expect(screen.getByText(notification.title)).toBeOnTheScreen();
    }
  });

  it('combines the category and status filters', async () => {
    await renderWithProviders(<NotificationsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Trades' }));
    expect(screen.getByText('Order GX-2847 filled')).toBeOnTheScreen();
    expect(screen.getByText('Price alert triggered')).toBeOnTheScreen();
    expect(screen.queryByText('Withdrawal submitted')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Wallet' }));
    expect(screen.getByText('Withdrawal submitted')).toBeOnTheScreen();
    expect(screen.getByText('Deposit confirmed')).toBeOnTheScreen();
    expect(screen.queryByText('Order GX-2847 filled')).toBeNull();

    await selectStatus('Unread');
    expect(screen.getByText('Withdrawal submitted')).toBeOnTheScreen();
    expect(screen.queryByText('Deposit confirmed')).toBeNull();
  });

  it('marks a notification as read and updates the unread count', async () => {
    await renderWithProviders(<NotificationsScreen />);

    expect(screen.getByText('3 unread · 12 total')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Order GX-2847 filled, unread' }));

    expect(screen.getByText('2 unread · 12 total')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Order GX-2847 filled' })).toBeOnTheScreen();
  });

  it('marks all notifications as read and empties the Unread filter', async () => {
    await renderWithProviders(<NotificationsScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Mark all notifications as read' }));
    expect(screen.getByText('0 unread · 12 total')).toBeOnTheScreen();

    await selectStatus('Unread');
    expect(screen.getByText('No notifications')).toBeOnTheScreen();
    expect(screen.queryByText('Order GX-2847 filled')).toBeNull();
  });

  it('uses back navigation when navigation history is available', async () => {
    jest.mocked(router.canGoBack).mockReturnValue(true);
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
