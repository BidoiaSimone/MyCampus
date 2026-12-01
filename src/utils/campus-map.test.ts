import { pinsCenter, toCampusMap, type CampusMapRow } from './campus-map';

const url = (path: string) => `https://example.test/campus-maps/${path}`;

const row: CampusMapRow = {
  id: 'scientifico',
  name: 'Campus scientifico via Torino',
  map_light_path: 'scientifico/light.png',
  map_dark_path: 'scientifico/dark.png',
  map_width: 1440,
  map_height: 2560,
  buildings: [
    { id: 'residenza', name: 'Residenza Universitaria', map_label: 'RESIDENZA', map_x: 0.3, map_y: 0.68, map_color_light: '#B02FC2', map_color_dark: '#EA8DFF' },
    { id: 'beta', name: 'Beta', map_label: null, map_x: 0.44, map_y: 0.28, map_color_light: null, map_color_dark: null },
    { id: 'nuovo', name: 'Edificio senza pin', map_label: null, map_x: null, map_y: null, map_color_light: null, map_color_dark: null },
  ],
};

describe('toCampusMap', () => {
  it('builds the image URLs and the pins, top to bottom', () => {
    const map = toCampusMap(row, url);
    expect(map?.lightUrl).toBe('https://example.test/campus-maps/scientifico/light.png');
    expect(map?.darkUrl).toBe('https://example.test/campus-maps/scientifico/dark.png');
    expect(map?.size).toEqual({ width: 1440, height: 2560 });
    expect(map?.pins.map((p) => p.buildingId)).toEqual(['beta', 'residenza']);
  });

  it('uses the building name when there is no short label', () => {
    expect(toCampusMap(row, url)?.pins[0].label).toBe('Beta');
  });

  it('has no dark image when only the light one exists', () => {
    expect(toCampusMap({ ...row, map_dark_path: null }, url)?.darkUrl).toBeNull();
  });

  it('returns null for a campus without a map', () => {
    expect(toCampusMap({ ...row, map_light_path: null, map_width: null, map_height: null }, url)).toBeNull();
  });
});

describe('pinsCenter', () => {
  it('is the middle of the area covered by the pins', () => {
    expect(pinsCenter([{ x: 0.2, y: 0.3 }, { x: 0.8, y: 0.7 }])).toEqual({ x: 0.5, y: 0.5 });
  });

  it('falls back to the middle of the map', () => {
    expect(pinsCenter([])).toEqual({ x: 0.5, y: 0.5 });
  });
});
