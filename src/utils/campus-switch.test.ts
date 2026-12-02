import { campusSwitchAction } from './campus-switch';

describe('campusSwitchAction', () => {
  it('does nothing until a campus is picked', () => {
    expect(campusSwitchAction('via-torino', null)).toBe('none');
    expect(campusSwitchAction(null, null)).toBe('none');
  });

  it('does nothing when the picked campus is the current one', () => {
    expect(campusSwitchAction('via-torino', 'via-torino')).toBe('none');
  });

  it('asks for confirmation when switching from one campus to another', () => {
    expect(campusSwitchAction('via-torino', 'other')).toBe('confirm');
  });

  it('saves straight away when there was no campus yet', () => {
    expect(campusSwitchAction(null, 'via-torino')).toBe('save');
  });
});
