import { render, screen } from '@testing-library/react-native';

import { BuildingPhoto } from './building-photo';

describe('BuildingPhoto', () => {
  it('shows the photo when the building has one', async () => {
    await render(<BuildingPhoto uri="https://example.com/gamma.jpg" name="Gamma" />);

    expect(screen.getByLabelText('Photo of Gamma')).toBeTruthy();
    expect(screen.queryByText('No image yet')).toBeNull();
  });

  it('says there is no image yet when the building has none', async () => {
    await render(<BuildingPhoto uri={null} name="Eta" />);

    expect(screen.getByText('No image yet')).toBeTruthy();
    expect(screen.queryByLabelText('Photo of Eta')).toBeNull();
  });
});
