import { describe, expect, it } from 'vitest';
import { visibleCount } from './PanelTabs';

// Five tabs of 70, "More" 50, the chevron 18.
const sizes = (room: number) => ({ tabs: [70, 70, 70, 70, 70], more: 50, chevron: 18, room });

describe('a side panel’s tabs', () => {
  it('shows every tab when they fit', () => {
    expect(visibleCount(sizes(350), 0)).toBe(5);
  });

  it('keeps as many as fit, in order, beside More', () => {
    expect(visibleCount(sizes(300), 0)).toBe(3);
  });

  it('makes room for the open tab’s name when it’s in the dropdown', () => {
    // 3 tabs (210) + the open one as the dropdown (88) fit in 300; with a longer open tab, only 2 do.
    expect(visibleCount(sizes(300), 4)).toBe(3);
    expect(visibleCount({ ...sizes(300), tabs: [70, 70, 70, 70, 120] }, 4)).toBe(2);
  });

  it('always keeps the first as a tab', () => {
    expect(visibleCount(sizes(60), 3)).toBe(1);
  });
});
