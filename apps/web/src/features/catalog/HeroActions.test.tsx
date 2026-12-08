import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HeroActions } from './HeroActions';

/** Sets (or, with undefined, removes) a navigator API for one test. */
function stubNavigator(name: 'share' | 'clipboard', value: unknown) {
  Object.defineProperty(navigator, name, { value, configurable: true, writable: true });
}

async function chooseShare() {
  // userEvent.setup() installs its own clipboard, so stub after it.
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <HeroActions shareTitle="Margherita" />
    </MemoryRouter>,
  );
  return async () => {
    await user.click(screen.getByRole('button', { name: 'More actions for Margherita' }));
    await user.click(screen.getByRole('menuitem', { name: 'Share' }));
  };
}

describe('HeroActions Share', () => {
  afterEach(() => {
    stubNavigator('share', undefined);
    vi.restoreAllMocks();
  });

  it('opens the Web Share sheet with the title and this page', async () => {
    const run = await chooseShare();
    const share = vi.fn().mockResolvedValue(undefined);
    stubNavigator('share', share);
    await run();
    expect(share).toHaveBeenCalledWith({ title: 'Margherita', url: window.location.href });
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('says nothing when the person closes the share sheet', async () => {
    const run = await chooseShare();
    stubNavigator('share', vi.fn().mockRejectedValue(new DOMException('', 'AbortError')));
    await run();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('copies the link and says so where Web Share is missing', async () => {
    const run = await chooseShare();
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubNavigator('clipboard', { writeText });
    await run();
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByRole('status')).toHaveTextContent('Link copied');
  });

  it('says when the link could not be copied', async () => {
    const run = await chooseShare();
    stubNavigator('clipboard', { writeText: vi.fn().mockRejectedValue(new Error('denied')) });
    await run();
    expect(await screen.findByRole('status')).toHaveTextContent("Couldn't copy the link");
  });
});
