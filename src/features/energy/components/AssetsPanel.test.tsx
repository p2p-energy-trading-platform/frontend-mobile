import { renderWithProviders, screen } from '@/test/render';

import type { Device } from '../types';

import { AssetsPanel } from './AssetsPanel';

const device: Device = {
  key: 'ev-1',
  name: 'Electric vehicle',
  model: '60.0 kWh · up to 7.0 kW',
  icon: 'car',
  category: 'ev',
  status: 'online',
  tone: 'purple',
  value: '+1.2',
  unit: 'kW',
  activity: 'Charging',
  stateOfCharge: 42,
  health: 'good',
  lastSeen: '2 min ago',
  control: 'controllable',
};

describe('AssetsPanel', () => {
  it('keeps the existing device list visible when a live refresh fails', async () => {
    await renderWithProviders(
      <AssetsPanel
        devices={[device]}
        loading={false}
        failed={false}
        refreshFailed
        onRetry={jest.fn()}
      />,
    );

    expect(screen.getByText('Some readings could not be refreshed')).toBeOnTheScreen();
    expect(screen.getByText('Electric vehicle')).toBeOnTheScreen();
  });
});
