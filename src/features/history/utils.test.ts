import { formatPageSummary, orderDetailRows, paginate, tradeDetailRows } from './utils';

const items = Array.from({ length: 12 }, (_, i) => i + 1);

describe('paginate', () => {
  it('returns the first page', () => {
    const result = paginate(items, 1, 5);

    expect(result.items).toEqual([1, 2, 3, 4, 5]);
    expect(result.page).toBe(1);
    expect(result.totalPages).toBe(3);
    expect(result.total).toBe(12);
    expect(result.from).toBe(1);
    expect(result.to).toBe(5);
  });

  it('returns a middle page', () => {
    const result = paginate(items, 2, 5);

    expect(result.items).toEqual([6, 7, 8, 9, 10]);
    expect(result.page).toBe(2);
    expect(result.from).toBe(6);
    expect(result.to).toBe(10);
  });

  it('returns the last page', () => {
    const result = paginate(items, 3, 5);

    expect(result.items).toEqual([11, 12]);
    expect(result.page).toBe(3);
    expect(result.from).toBe(11);
    expect(result.to).toBe(12);
  });

  it('handles an empty list', () => {
    const result = paginate([], 1, 5);

    expect(result.items).toEqual([]);
    expect(result.page).toBe(1);
    expect(result.totalPages).toBe(1);
    expect(result.total).toBe(0);
    expect(result.from).toBe(0);
    expect(result.to).toBe(0);
  });

  it('clamps a page number above the last page', () => {
    const result = paginate(items, 10, 5);

    expect(result.page).toBe(3);
    expect(result.items).toEqual([11, 12]);
  });

  it('clamps a page number below 1', () => {
    const result = paginate(items, 0, 5);

    expect(result.page).toBe(1);
    expect(result.items).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('formatPageSummary', () => {
  it('returns the correct pagination summary', () => {
    const page = paginate(items, 1, 5);

    expect(formatPageSummary(page, 'No records found')).toBe('1–5 of 12 · Page 1 of 3');
  });

  it('returns the empty label when there are no items', () => {
    const page = paginate([], 1, 5);

    expect(formatPageSummary(page, 'No trades found')).toBe('No trades found');
  });
});

describe('tradeDetailRows', () => {
  const trade = {
    id: 'GX-2847',
    side: 'buy' as const,
    status: 'settled' as const,
    slot: '14:00–14:30',
    date: '17 Jul',
    placedAt: '14:32',
    energy: '8.4 kWh',
    price: 'AED 0.380/kWh',
    total: 'AED 3.192',
    role: 'Participant',
    zone: 'Dubai South',
  };

  it('returns the correct detail rows for a trade', () => {
    const result = tradeDetailRows(trade);

    expect(result).toEqual([
      { label: 'Side', value: 'Buy' },
      { label: 'Status', value: 'Settled' },
      { label: 'Delivery slot', value: '14:00–14:30' },
      { label: 'Date', value: '17 Jul' },
      { label: 'Placed at', value: '14:32' },
      { label: 'Energy', value: '8.4 kWh' },
      { label: 'Price', value: 'AED 0.380/kWh' },
      { label: 'Total', value: 'AED 3.192' },
      { label: 'Role', value: 'Participant' },
      { label: 'Zone', value: 'Dubai South' },
    ]);
  });
});

describe('orderDetailRows', () => {
  const order = {
    id: 'GX-2848',
    side: 'sell' as const,
    type: 'limit' as const,
    status: 'partial' as const,
    slot: '15:00–15:30',
    date: '18 Jul',
    placedAt: '14:28',
    filledKwh: 5,
    totalKwh: 10,
  };

  it('returns the correct detail rows for an order', () => {
    const result = orderDetailRows(order);

    expect(result).toEqual([
      { label: 'Side', value: 'Sell' },
      { label: 'Type', value: 'Limit' },
      { label: 'Status', value: 'Partial' },
      { label: 'Delivery slot', value: '15:00–15:30' },
      { label: 'Date', value: '18 Jul' },
      { label: 'Placed at', value: '14:28' },
      { label: 'Filled', value: '5 / 10 kWh' },
    ]);
  });
});
