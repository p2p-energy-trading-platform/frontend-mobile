import { beforeEach } from '@jest/globals';

import { orders as initialOrders } from './constants';
import { useOrdersStore } from './store';


// Reset the Zustand store before every test
beforeEach(() => {

    useOrdersStore.setState({
        orders: initialOrders.map((order) => ({ ...order })),
    });

});


// Unit tests for the useOrdersStore
describe('useOrdersStore', () => {

    // Test 1: Verify that cancelling an order changes its status to cancelled
    it('cancels the selected order', () => {

        const beforeOrders = useOrdersStore.getState().orders;
        const orderId = beforeOrders[0]?.id;

        if (!orderId) {
            throw new Error('No initial orders available for testing');
        }

        useOrdersStore.getState().cancelOrder(orderId);

        const afterOrders = useOrdersStore.getState().orders;

        // Verify that the selected order is cancelled
        expect(
            afterOrders.find((order) => order.id === orderId)?.status,
        ).toBe('cancelled');

        // Verify that other orders remain unchanged
        expect(afterOrders).toEqual(
            beforeOrders.map((order) =>
                order.id === orderId
                    ? { ...order, status: 'cancelled' }
                    : order,
            ),
        );

    });


    // Test 2: Verify that cancelling an unknown order ID changes nothing
    it('does not change any order when the ID is unknown', () => {

        const beforeOrders = useOrdersStore.getState().orders;

        useOrdersStore.getState().cancelOrder('UNKNOWN-ID');

        const afterOrders = useOrdersStore.getState().orders;

        // Verify that all orders remain unchanged
        expect(afterOrders).toEqual(beforeOrders);

    });

});