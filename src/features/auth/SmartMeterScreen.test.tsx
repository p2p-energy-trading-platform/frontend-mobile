import { useLocalSearchParams } from 'expo-router';

import { fireEvent, renderWithProviders, screen } from '@/test/render';

import SmartMeterScreen from './SmartMeterScreen';
import { smartMeterContent } from './constants';

const mockedParams = jest.mocked(useLocalSearchParams);

describe('SmartMeterScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedParams.mockReturnValue({});
  });

  it('hides sign-up navigation outside the sign-up flow', async () => {
    await renderWithProviders(<SmartMeterScreen />);

    expect(screen.queryByText('Step 4 of 4')).toBeNull();
    expect(screen.queryByText(smartMeterContent.skip)).toBeNull();
  });

  it('shows the step and skip link during sign-up', async () => {
    mockedParams.mockReturnValue({ flow: 'signup' });
    await renderWithProviders(<SmartMeterScreen />);

    expect(screen.getByText('Step 4 of 4')).toBeOnTheScreen();
    expect(screen.getByText(smartMeterContent.skip)).toBeOnTheScreen();
  });

  it('uses the app confirmation dialog before sending a meter request', async () => {
    await renderWithProviders(<SmartMeterScreen />);

    await fireEvent.changeText(screen.getByLabelText(smartMeterContent.meterIdLabel), 'METER-1');
    await fireEvent.press(screen.getByRole('button', { name: smartMeterContent.submit }));

    expect(await screen.findByText(smartMeterContent.confirmTitle)).toBeOnTheScreen();
    expect(screen.getByRole('alert')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: smartMeterContent.confirmCancel })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: smartMeterContent.confirmSend })).toBeOnTheScreen();
  });
});
