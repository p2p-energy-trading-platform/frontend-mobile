import { router } from 'expo-router';

import ForecastScreen from './ForecastScreen';
import { forecastPrices } from './constants';
import { formatSlotWindow, getPriceSummary } from '@/features/energy/chart-utils';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

describe('ForecastScreen', () => {
  it('shows stats and insights from the forecast prices', async () => {
    await renderWithProviders(<ForecastScreen />);
    const summary = getPriceSummary(forecastPrices);

    expect(screen.getByText('24-Hour Price Forecast')).toBeTruthy();
    expect(screen.getAllByText(summary.low.value.toFixed(3)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(summary.high.value.toFixed(3)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(summary.average.toFixed(3)).length).toBeGreaterThan(0);
    expect(screen.getByText(`${summary.low.time} GST`)).toBeTruthy();
    expect(screen.getByText(`${summary.high.time} GST`)).toBeTruthy();
    expect(
      screen.getByText(
        `AED ${summary.low.value.toFixed(3)}/kWh at ${formatSlotWindow(summary.low.index)} GST.`,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        `AED ${summary.high.value.toFixed(3)}/kWh at ${formatSlotWindow(summary.high.index)} GST.`,
      ),
    ).toBeTruthy();
  });

  it('only suggests buy and sell windows that are still to come', async () => {
    await renderWithProviders(<ForecastScreen />);

    expect(screen.getByText('16:00–16:30')).toBeOnTheScreen();
    expect(screen.getByText('09:30–10:00')).toBeOnTheScreen();
  });

  it('opens Trade for an upcoming slot but not for a past one', async () => {
    await renderWithProviders(<ForecastScreen />);

    const pastSlot = screen.getByRole('button', { name: /^08:30, AED/ });
    expect(pastSlot).toBeDisabled();
    await fireEvent.press(pastSlot);
    expect(router.push).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: /^09:00, AED/ }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/(tabs)/trade',
      params: { slot: '09:00-09:30' },
    });
  });
});
