import { jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useGoBack } from '@/shared/hooks/use-go-back';
import HistoryScreen from './HistoryScreen';
import { orders as initialOrders } from './constants';
import { useOrdersStore } from './store';


// Mock the navigation hook so we can test back navigation without actually navigating to another screen.
jest.mock('@/shared/hooks/use-go-back', () => ({
  useGoBack: jest.fn(),
}));

const mockGoBack = jest.fn();


// Render HistoryScreen with SafeAreaProvider because the Screen component uses SafeAreaView from react-native-safe-area-context
function renderHistory() {

  return render(

    <SafeAreaProvider>
      <HistoryScreen />
    </SafeAreaProvider>,

  );

}


// Reusable helper to select an option from a FilterDropdown
function selectFilter(
  accessibilityLabel: string,
  currentValue: string,
  nextValue: string,
) {

  fireEvent.press(
    screen.getByRole('button', {
      name: `${accessibilityLabel}: ${currentValue}`,
    }),
  );

  fireEvent.press(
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

    it('renders the History heading and Trades tab by default', () => {
      
        renderHistory();

      expect(screen.getByText('History')).toBeTruthy();
      expect(
        screen.getByText('Trades, orders, and account statements'),
      ).toBeTruthy();

      expect(
        screen.getByRole('button', { name: 'Trades' }),
      ).toBeTruthy();

      expect(
        screen.getByText('1–5 of 12 · Page 1 of 3'),
      ).toBeTruthy();

    });

    it('switches to the Orders tab', () => {

      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      expect(
        screen.getByRole('button', {
          name: 'Order status filter: All',
        }),
      ).toBeTruthy();

      expect(
        screen.getByText('1–4 of 10 · Page 1 of 3'),
      ).toBeTruthy();

    });

    it('switches to the Statements tab', () => {

      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Statements' }),
      );

      expect(
        screen.getByRole('button', {
          name: 'Statement type filter: All',
        }),
      ).toBeTruthy();

      expect(
        screen.getByText('1–4 of 4 · Page 1 of 1'),
      ).toBeTruthy();

    });

  });



  //**** Trades tab tests
  describe('Trades tab', () => {

    it('filters trades by status', () => {

      renderHistory();

      selectFilter('Trade status filter', 'All', 'Pending');

      expect(screen.getByText('GX-2845')).toBeTruthy();
      expect(screen.getByText('GX-2840')).toBeTruthy();

      expect(
        screen.queryByText('GX-2847'),
      ).toBeNull();

      expect(
        screen.getByText('1–2 of 2 · Page 1 of 1'),
      ).toBeTruthy();

    });

    it('moves between trade pages', () => {

      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Next page' }),
      );

      expect(screen.getByText('GX-2842')).toBeTruthy();

      expect(
        screen.getByText('6–10 of 12 · Page 2 of 3'),
      ).toBeTruthy();

      fireEvent.press(
        screen.getByRole('button', { name: 'Previous page' }),
      );

      expect(screen.getByText('GX-2847')).toBeTruthy();

    });

    it('resets pagination to page one after changing the filter', () => {
      
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Next page' }),
      );

      fireEvent.press(
        screen.getByRole('button', { name: 'Next page' }),
      );

      expect(
        screen.getByText('11–12 of 12 · Page 3 of 3'),
      ).toBeTruthy();

      selectFilter('Trade status filter', 'All', 'Settled');

      expect(
        screen.getByText('1–5 of 8 · Page 1 of 2'),
      ).toBeTruthy();

    });

    it('opens and closes trade details', () => {

      renderHistory();

      fireEvent.press(
        screen.getByRole('button', {
          name: 'Sell GX-2847, Settled',
        }),
      );

      expect(screen.getByText('Trade GX-2847')).toBeTruthy();
      expect(screen.getByText('Delivery slot')).toBeTruthy();

      fireEvent.press(
        screen.getByRole('button', { name: 'Close' }),
      );

      expect(
        screen.queryByText('Trade GX-2847'),
      ).toBeNull();

    });

  });


  //***** Orders tab tests
  describe('Orders tab', () => {

    it('filters orders by status', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      selectFilter('Order status filter', 'All', 'Open');

      expect(screen.getByText('GX-2849')).toBeTruthy();
      expect(screen.getByText('GX-2840')).toBeTruthy();

      expect(
        screen.queryByText('GX-2847'),
      ).toBeNull();

      expect(
        screen.getByText('1–2 of 2 · Page 1 of 1'),
      ).toBeTruthy();
    });

    it('moves between order pages', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      fireEvent.press(
        screen.getByRole('button', { name: 'Next page' }),
      );

      expect(screen.getByText('GX-2845')).toBeTruthy();

      expect(
        screen.getByText('5–8 of 10 · Page 2 of 3'),
      ).toBeTruthy();
    });

    it('cancels an order after confirmation', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      const alertSpy = jest
        .spyOn(Alert, 'alert')
        .mockImplementation(() => {});

      fireEvent.press(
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

      const confirmButton = buttons?.find(
        (button) => button.text === 'Cancel order',
      );

      confirmButton?.onPress?.();

      expect(
        useOrdersStore
          .getState()
          .orders.find((order) => order.id === 'GX-2849')?.status,
      ).toBe('cancelled');

      expect(screen.getByText('Cancelled')).toBeTruthy();

      alertSpy.mockRestore();
    });

    it('keeps the cancelled order status after switching tabs', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      const alertSpy = jest
        .spyOn(Alert, 'alert')
        .mockImplementation(() => {});

      fireEvent.press(
        screen.getByRole('button', {
          name: 'Cancel order GX-2849',
        }),
      );

      const buttons = alertSpy.mock.calls[0]?.[2];

      buttons
        ?.find((button) => button.text === 'Cancel order')
        ?.onPress?.();

      fireEvent.press(
        screen.getByRole('button', { name: 'Trades' }),
      );

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      expect(screen.getByText('Cancelled')).toBeTruthy();

      alertSpy.mockRestore();
    });

    it('shows the updated status in order details', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Orders' }),
      );

      const alertSpy = jest
        .spyOn(Alert, 'alert')
        .mockImplementation(() => {});

      fireEvent.press(
        screen.getByRole('button', {
          name: 'Cancel order GX-2849',
        }),
      );

      const buttons = alertSpy.mock.calls[0]?.[2];

      buttons
        ?.find((button) => button.text === 'Cancel order')
        ?.onPress?.();

      fireEvent.press(
        screen.getByRole('button', {
          name: 'View order GX-2849',
        }),
      );

      expect(screen.getByText('Order GX-2849')).toBeTruthy();
      expect(screen.getByText('Cancelled')).toBeTruthy();

      alertSpy.mockRestore();
    });

  });


  //***** Statements tab tests
  describe('Statements tab', () => {

    it('filters statements by type', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Statements' }),
      );

      selectFilter(
        'Statement type filter',
        'All',
        'Quarterly',
      );

      expect(screen.getByText('STMT-2025-Q1')).toBeTruthy();

      expect(
        screen.queryByText('STMT-2025-06'),
      ).toBeNull();

      expect(
        screen.getByText('1–1 of 1 · Page 1 of 1'),
      ).toBeTruthy();
    });

    it('shows the correct summary after filtering monthly statements', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Statements' }),
      );

      selectFilter(
        'Statement type filter',
        'All',
        'Monthly',
      );

      expect(
        screen.getByText('1–3 of 3 · Page 1 of 1'),
      ).toBeTruthy();

      expect(screen.getByText('STMT-2025-06')).toBeTruthy();
      expect(screen.getByText('STMT-2025-05')).toBeTruthy();
      expect(screen.getByText('STMT-2025-04')).toBeTruthy();
    });

  });


  //***** Back navigation tests
  describe('navigation', () => {
    it('calls the back navigation function', () => {
      renderHistory();

      fireEvent.press(
        screen.getByRole('button', { name: 'Go back' }),
      );

      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });

});