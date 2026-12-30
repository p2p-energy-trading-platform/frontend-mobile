import { orders as initialOrders } from './constants';
import { useOrdersStore } from './store';

beforeEach(() => {
  useOrdersStore.setState({
    orders: initialOrders.map((order) => ({ ...order })),
  });
});

describe('useOrdersStore', () => {
  it('cancels the selected order', () => {
    const beforeOrders = useOrdersStore.getState().orders;
    const orderId = beforeOrders[0]?.id;

    if (!orderId) {
      throw new Error('No initial orders available for testing');
    }

    useOrdersStore.getState().cancelOrder(orderId);

    const afterOrders = useOrdersStore.getState().orders;

    expect(afterOrders.find((order) => order.id === orderId)?.status).toBe('cancelled');

    expect(afterOrders).toEqual(
      beforeOrders.map((order) =>
        order.id === orderId ? { ...order, status: 'cancelled' } : order,
      ),
    );
  });

  it('does not change any order when the ID is unknown', () => {
    const beforeOrders = useOrdersStore.getState().orders;

    useOrdersStore.getState().cancelOrder('UNKNOWN-ID');

    const afterOrders = useOrdersStore.getState().orders;

    expect(afterOrders).toEqual(beforeOrders);
  });
});
