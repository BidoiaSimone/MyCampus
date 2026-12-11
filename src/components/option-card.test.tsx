import { fireEvent, render, screen } from '@testing-library/react-native';

import { OptionCard } from './option-card';

describe('OptionCard', () => {
  it('shows title and subtitle and reacts to a tap', async () => {
    const onPress = jest.fn();
    await render(
      <OptionCard title="Microwave" subtitle="Ground floor" icon="microwave" onPress={onPress} />,
    );

    expect(screen.getByText('Microwave')).toBeTruthy();
    expect(screen.getByText('Ground floor')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Microwave, Ground floor' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('OptionCard for a place', () => {
  it('says whether the place is verified', async () => {
    await render(<OptionCard title="Microwave" verified={false} onPress={jest.fn()} />);
    expect(screen.getByText('Not verified yet')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Microwave, not verified yet' })).toBeTruthy();
  });

  it('shows the verified badge', async () => {
    await render(<OptionCard title="Bar" subtitle="Alfa" verified onPress={jest.fn()} />);
    expect(screen.getByText('Verified')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Bar, Alfa, verified' })).toBeTruthy();
  });
});
