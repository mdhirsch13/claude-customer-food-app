import type { MenuSection } from '@food/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pizza } from '../../test/fixtures';
import { MenuSections } from './MenuSections';

const dish = (id: string, name: string) => ({ ...pizza, id, name });

const MENU: MenuSection[] = [
  {
    category: { id: 'burger', name: 'Burger' },
    dishes: [dish('b1', 'Classic'), dish('b2', 'Bacon')],
  },
  { category: { id: 'pizza', name: 'Pizza' }, dishes: [dish('p1', 'Margherita')] },
  { category: { id: 'drinks', name: 'Drinks' }, dishes: [dish('d1', 'Lemonade')] },
];

/** Where each section's top sits in the window; the chips' bottom edge is at 100px. */
let sectionTops: Record<string, number>;

function renderMenu(url = '/') {
  const router = createMemoryRouter([{ path: '/', element: <MenuSections menu={MENU} /> }], {
    initialEntries: [url],
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return within(screen.getByRole('navigation', { name: 'Menu categories' }));
}

const current = () => document.querySelector('nav [aria-current="location"]')?.textContent ?? null;

async function scrollTo(tops: Record<string, number>) {
  sectionTops = tops;
  await act(async () => {
    window.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });
}

describe('MenuSections', () => {
  beforeEach(() => {
    sectionTops = { burger: 120, pizza: 900, drinks: 1500 };
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const top = this.tagName === 'NAV' ? 0 : (sectionTops[this.id.replace('menu-', '')] ?? 0);
      const height = this.tagName === 'NAV' ? 100 : 400;
      return {
        top,
        bottom: top + height,
        left: 0,
        right: 0,
        width: 0,
        height,
        x: 0,
        y: top,
        toJSON() {},
      };
    });
    window.scrollTo = vi.fn() as typeof window.scrollTo;
  });
  afterEach(() => vi.restoreAllMocks());

  it('shows every category as its own section, with its count', () => {
    renderMenu();
    expect(screen.getByRole('heading', { level: 2, name: 'Burger (2)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Pizza (1)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Drinks (1)' })).toBeInTheDocument();
    expect(screen.getByText('Margherita')).toBeInTheDocument();
    expect(screen.getByText('Lemonade')).toBeInTheDocument();
  });

  it('highlights the chip of the section being read as the page scrolls', async () => {
    renderMenu();
    expect(current()).toBe('Burger');
    await scrollTo({ burger: -700, pizza: 80, drinks: 700 });
    expect(current()).toBe('Pizza');
    await scrollTo({ burger: -1400, pizza: -620, drinks: 60 });
    expect(current()).toBe('Drinks');
    await scrollTo({ burger: 120, pizza: 900, drinks: 1500 });
    expect(current()).toBe('Burger');
  });

  it('moves on as soon as a section has scrolled under the chips', async () => {
    renderMenu();
    // Burger ends at 98px, just under the chips' 100px edge; Pizza's heading is still 30px below.
    await scrollTo({ burger: -302, pizza: 130, drinks: 700 });
    expect(current()).toBe('Pizza');
  });

  it('a chip scrolls to its section, below the chips, and moves focus there', async () => {
    const user = userEvent.setup();
    const chips = renderMenu();
    const link = chips.getByRole('link', { name: 'Pizza' });
    expect(link).toHaveAttribute('href', '#menu-pizza');
    await user.click(link);
    // 900px down, less the chips' height (none in jsdom) and a 12px gap.
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 888 }));
    expect(link).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('heading', { name: 'Pizza (1)' })).toHaveFocus();
  });

  it("keeps a tapped chip highlighted until the person scrolls, even if its section can't reach the top", async () => {
    const user = userEvent.setup();
    const chips = renderMenu();
    await user.click(chips.getByRole('link', { name: 'Drinks' }));
    // The page could only scroll far enough to bring Pizza up.
    await scrollTo({ burger: -700, pizza: 80, drinks: 500 });
    expect(current()).toBe('Drinks');
    window.dispatchEvent(new Event('wheel'));
    await scrollTo({ burger: -700, pizza: 80, drinks: 500 });
    expect(current()).toBe('Pizza');
  });

  it('lets the highlight follow when focus moves on to another section', async () => {
    const user = userEvent.setup();
    const chips = renderMenu();
    await user.click(chips.getByRole('link', { name: 'Pizza' }));
    await scrollTo({ burger: -700, pizza: 80, drinks: 700 });
    // Tabbing within the chosen section keeps it.
    act(() => screen.getAllByRole('link', { name: /Margherita/ })[0]!.focus());
    await scrollTo({ burger: -1400, pizza: -620, drinks: 60 });
    expect(current()).toBe('Pizza');
    // Focus in the next section (as Tab scrolls the page to it) lets the scroll-spy take over.
    act(() => screen.getAllByRole('link', { name: /Lemonade/ })[0]!.focus());
    await scrollTo({ burger: -1400, pizza: -620, drinks: 60 });
    expect(current()).toBe('Drinks');
  });

  it.each(['/#menu-drinks', '/?menu=drinks'])('opens a link to a section (%s) there', (url) => {
    renderMenu(url);
    expect(window.scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: 1488, behavior: 'auto' }),
    );
    expect(current()).toBe('Drinks');
  });

  it('ignores a link to a section that this menu does not have', () => {
    renderMenu('/#menu-sushi');
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(current()).toBe('Burger');
  });

  it('lines a linked section up again when the layout above it changes', () => {
    let resized = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    renderMenu('/#menu-drinks');
    // Late fonts or photos make the page above 22px shorter.
    sectionTops = { burger: 120, pizza: 878, drinks: 1478 };
    resized();
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 1466 }));
    vi.unstubAllGlobals();
  });
});
