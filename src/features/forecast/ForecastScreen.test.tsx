import ForecastScreen from './ForecastScreen';
import { forecastPrices } from './constants';
import { formatSlotWindow, getPriceSummary } from '@/features/energy/chart-utils';
import { renderWithProviders, screen } from '@/test/render';

describe('ForecastScreen', () => {
  it('shows stats, buy and sell windows, and insights from the forecast prices', async () => {
    await renderWithProviders(<ForecastScreen />);
    const summary = getPriceSummary(forecastPrices);

    expect(screen.getByText('24-Hour Price Forecast')).toBeTruthy();
    expect(screen.getAllByText(summary.low.value.toFixed(3)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(summary.high.value.toFixed(3)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(summary.average.toFixed(3)).length).toBeGreaterThan(0);
    expect(screen.getByText(`${summary.low.time} GST`)).toBeTruthy();
    expect(screen.getByText(`${summary.high.time} GST`)).toBeTruthy();
    expect(screen.getAllByText(formatSlotWindow(summary.low.index)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(formatSlotWindow(summary.high.index)).length).toBeGreaterThan(0);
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
});
