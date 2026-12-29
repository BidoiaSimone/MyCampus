import { fireEvent, render, screen } from '@testing-library/react-native';

import { LoadingImage } from './loading-image';

const image = (uri: string) => <LoadingImage uri={uri} style={{}} accessibilityLabel="Photo" />;

describe('LoadingImage', () => {
  it('shows the spinner until the image has loaded', async () => {
    await render(image('https://example.test/a.png'));
    expect(screen.getByTestId('image-spinner')).toBeTruthy();

    await fireEvent(screen.getByLabelText('Photo'), 'loadEnd');
    expect(screen.queryByTestId('image-spinner')).toBeNull();
  });

  it('shows it again when the image changes (e.g. dark theme)', async () => {
    await render(image('https://example.test/light.png'));
    await fireEvent(screen.getByLabelText('Photo'), 'loadEnd');
    await screen.rerender(image('https://example.test/dark.png'));
    expect(screen.getByTestId('image-spinner')).toBeTruthy();
  });
});
