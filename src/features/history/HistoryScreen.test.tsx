import { jest } from '@jest/globals';
import { act, fireEvent, renderWithProviders, screen } from '@/test/render';
import { Alert } from 'react-native';

import { useGoBack } from '@/shared/hooks/use-go-back';
import HistoryScreen from './HistoryScreen';
import { orders as initialOrders } from './constants';
import { useOrdersStore } from './store';

// Mock the navigation hook so we can test back navigation without actually navigating to another screen.
jest.mock('@/shared/hooks/use-go-back', () => ({
  useGoBack: jest.fn(),
}));

jest.mock('@/shared/components/ui/FilterDropdown', () => {
  const { useState } = jest.requireActual<typeof import('react')>('react');
  const { Pressable, Text, View } =
    jest.requireActual<typeof import('react-native')>('react-native');

  return {
    FilterDropdown: ({
      options,
      value,
      onChange,
      accessibilityLabel,
    }: {
      options: readonly { label: string; value: string }[];
      value: string;
      onChange: (value: string) => void;
      accessibilityLabel: string;
    }) => {
      const [open, setOpen] = useState(false);

      return (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${accessibilityLabel}: ${options.find((option) => option.value === value)?.label}`}
            onPress={() => setOpen(!open)}
          />
          {open
            ? options.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="menuitem"
                  onPress={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  <Text>{option.label}</Text>
                </Pressable>
              ))
            : null}
        </View>
      );
    },
  };
});

const mockGoBack = jest.fn();

// Render HistoryScreen with SafeAreaProvider because the Screen component uses SafeAreaView from react-native-safe-area-context
async function renderHistory() {
  return renderWithProviders(<HistoryScreen />);
}

// Reusable helper to select an option from a FilterDropdown
async function selectFilter(accessibilityLabel: string, currentValue: string, nextValue: string) {
  await fireEvent.press(
    screen.getByRole('button', {
      name: `${accessibilityLabel}: ${currentValue}`,
    }),
  );

  await fireEvent.press(
    screen.getByRole('menuitem', {
      name: nextValue,
    }),
  );
}

describe('HistoryScreen', () => {
  // Run before every test to ensure tests do not affect each other
  beforeEach(() => {
    // Make useGoBack return our mock navigation function
    jest.mocked(useGoBack).mockReturnValue(mockGoBack);

    // Clear previous calls to the navigation mock
    mockGoBack.mockClear();

    useOrdersStore.setState({
      orders: initialOrders.map((order) => ({ ...order })),
    });
  });

  // ******** Initial screen and tab navigation
  describe('initial screen and tabs', () => {
    it('renders the History heading and Trades tab by default', async () => {
      await renderHistory();

      expect(screen.getByText('History')).toBeTruthy();
      expect(screen.getByText('Trades, orders, and account statements')).toBeTruthy();

      expect(screen.getByRole('button', { name: 'Trades' })).toBeTruthy();

      expect(screen.getByText('1–5 of 12 · Page 1 of 3')).toBeTruthy();
    });

    it('switches to the Orders tab', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      expect(
        screen.getByRole('button', {
          name: 'Order status filter: All',
        }),
      ).toBeTruthy();

      expect(screen.getByText('1–4 of 10 · Page 1 of 3')).toBeTruthy();
    });

    it('switches to the Statements tab', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Statements' }));

      expect(
        screen.getByRole('button', {
          name: 'Statement type filter: All',
        }),
      ).toBeTruthy();

      expect(screen.getByText('1–4 of 4 · Page 1 of 1')).toBeTruthy();
    });
  });

  //**** Trades tab tests
  describe('Trades tab', () => {
    it('filters trades by status', async () => {
      await renderHistory();

      await selectFilter('Trade status filter', 'All', 'Pending');

      expect(screen.getByText('GX-2845')).toBeTruthy();
      expect(screen.getByText('GX-2840')).toBeTruthy();

      expect(screen.queryByText('GX-2847')).toBeNull();

      expect(screen.getByText('1–2 of 2 · Page 1 of 1')).toBeTruthy();
    });

    it('moves between trade pages', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Next page' }));

      expect(screen.getByText('GX-2842')).toBeTruthy();

      expect(screen.getByText('6–10 of 12 · Page 2 of 3')).toBeTruthy();

      await fireEvent.press(screen.getByRole('button', { name: 'Previous page' }));

      expect(screen.getByText('GX-2847')).toBeTruthy();
    });

    it('resets pagination to page one after changing the filter', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Next page' }));

      await fireEvent.press(screen.getByRole('button', { name: 'Next page' }));

      expect(screen.getByText('11–12 of 12 · Page 3 of 3')).toBeTruthy();

      await selectFilter('Trade status filter', 'All', 'Settled');

      expect(screen.getByText('1–5 of 8 · Page 1 of 2')).toBeTruthy();
    });

    it('opens and closes trade details', async () => {
      await renderHistory();

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sell GX-2847, Settled',
        }),
      );

      expect(screen.getByText('Trade GX-2847')).toBeTruthy();
      expect(screen.getByText('Delivery slot')).toBeTruthy();

      await fireEvent.press(screen.getByRole('button', { name: 'Close' }));

      expect(screen.queryByText('Trade GX-2847')).toBeNull();
    });
  });

  //***** Orders tab tests
  describe('Orders tab', () => {
    it('filters orders by status', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      await selectFilter('Order status filter', 'All', 'Open');

      expect(screen.getByText('GX-2849')).toBeTruthy();
      expect(screen.getByText('GX-2840')).toBeTruthy();

      expect(screen.queryByText('GX-2847')).toBeNull();

      expect(screen.getByText('1–2 of 2 · Page 1 of 1')).toBeTruthy();
    });

    it('moves between order pages', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      await fireEvent.press(screen.getByRole('button', { name: 'Next page' }));

      expect(screen.getByText('GX-2845')).toBeTruthy();

      expect(screen.getByText('5–8 of 10 · Page 2 of 3')).toBeTruthy();
    });

    it('cancels an order after confirmation', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Cancel order GX-2849',
        }),
      );

      expect(alertSpy).toHaveBeenCalledWith(
        'Cancel order',
        'Cancel order GX-2849?',
        expect.any(Array),
      );

      const buttons = alertSpy.mock.calls[0]?.[2];

      const confirmButton = buttons?.find((button) => button.text === 'Cancel order');

      await act(async () => {
        confirmButton?.onPress?.();
      });

      expect(useOrdersStore.getState().orders.find((order) => order.id === 'GX-2849')?.status).toBe(
        'cancelled',
      );

      expect(await screen.findByText('Cancelled')).toBeTruthy();

      alertSpy.mockRestore();
    });

    it('keeps the cancelled order status after switching tabs', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Cancel order GX-2849',
        }),
      );

      const buttons = alertSpy.mock.calls[0]?.[2];

      await act(async () => {
        buttons?.find((button) => button.text === 'Cancel order')?.onPress?.();
      });

      await fireEvent.press(screen.getByRole('button', { name: 'Trades' }));

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      expect(await screen.findByText('Cancelled')).toBeTruthy();

      alertSpy.mockRestore();
    });

    it('shows the updated status in order details', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Orders' }));

      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Cancel order GX-2849',
        }),
      );

      const buttons = alertSpy.mock.calls[0]?.[2];

      await act(async () => {
        buttons?.find((button) => button.text === 'Cancel order')?.onPress?.();
      });

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'View order GX-2849',
        }),
      );

      expect(screen.getByText('Order GX-2849')).toBeTruthy();
      expect(screen.getAllByText('Cancelled')).toHaveLength(2);

      alertSpy.mockRestore();
    });
  });

  //***** Statements tab tests
  describe('Statements tab', () => {
    it('filters statements by type', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Statements' }));

      await selectFilter('Statement type filter', 'All', 'Quarterly');

      expect(screen.getByText(/STMT-2025-Q1/)).toBeTruthy();

      expect(screen.queryByText('STMT-2025-06')).toBeNull();

      expect(screen.getByText('1–1 of 1 · Page 1 of 1')).toBeTruthy();
    });

    it('shows the correct summary after filtering monthly statements', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Statements' }));

      await selectFilter('Statement type filter', 'All', 'Monthly');

      expect(screen.getByText('1–3 of 3 · Page 1 of 1')).toBeTruthy();

      expect(screen.getByText(/STMT-2025-06/)).toBeTruthy();
      expect(screen.getByText(/STMT-2025-05/)).toBeTruthy();
      expect(screen.getByText(/STMT-2025-04/)).toBeTruthy();
    });
  });

  //***** Back navigation tests
  describe('navigation', () => {
    it('calls the back navigation function', async () => {
      await renderHistory();

      await fireEvent.press(screen.getByRole('button', { name: 'Go back' }));

      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });
});
