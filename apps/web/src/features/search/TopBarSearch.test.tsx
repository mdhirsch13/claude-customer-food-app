import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pizza } from '../../test/fixtures';
import { TopBarSearch } from './TopBarSearch';

function Where() {
  const { pathname, search } = useLocation();
  return <p data-testid="where">{pathname + search}</p>;
}

function renderSearch() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider
        router={createMemoryRouter([
          {
            path: '*',
            element: (
              <>
                <TopBarSearch />
                <button type="button">Elsewhere</button>
                <Where />
              </>
            ),
          },
        ])}
      />
    </QueryClientProvider>,
  );
}

describe('TopBarSearch', () => {
  // What GET /api/typeahead answers; none unless a test sets them.
  let completions: { text: string; kind: string }[] = [];

  beforeEach(() => {
    completions = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/typeahead')) return Response.json({ suggestions: completions });
      if (url.includes('/categories')) {
        return Response.json({ categories: [{ id: 'pizza', name: 'Pizza', imageUrl: null }] });
      }
      return Response.json({ dishes: [pizza], restaurants: [], totalWithoutFilters: 1 });
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it('opens suggestions as you type, and Escape closes them', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox', { name: 'Search dishes and restaurants' });
    await user.type(input, 'piz');
    expect(await screen.findByRole('link', { name: /Pizza/ })).toHaveAttribute('href', '/dishes/p');
    expect(document.getElementById(input.getAttribute('aria-controls')!)).toBeVisible();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: /Pizza/ })).not.toBeInTheDocument();
    expect(document.getElementById(input.getAttribute('aria-controls')!)).not.toBeVisible();
    expect(input).toHaveFocus();
  });

  it('Escape from inside the popover closes it and returns to the field', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'piz');
    await screen.findByRole('link', { name: /Pizza/ });
    await user.tab();
    await user.tab();
    expect(screen.getByRole('link', { name: /Pizza/ })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(input).toHaveFocus();
    expect(document.getElementById(input.getAttribute('aria-controls')!)).not.toBeVisible();
  });

  it('keeps focus in the field when a suggestion is pressed, so Safari still gets the click', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'piz');
    const link = await screen.findByRole('link', { name: /Pizza/ });
    // fireEvent returns false when the default (moving focus) was prevented.
    expect(fireEvent.mouseDown(link)).toBe(false);
    expect(input).toHaveFocus();
  });

  it('closes when focus moves elsewhere', async () => {
    const user = userEvent.setup();
    renderSearch();
    await user.type(screen.getByRole('searchbox'), 'piz');
    await screen.findByRole('link', { name: /Pizza/ });
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('link', { name: /Pizza/ })).not.toBeInTheDocument();
  });

  it('opening a suggestion closes the popover and clears the field', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'piz');
    await user.click(await screen.findByRole('link', { name: /Pizza/ }));
    expect(screen.getByTestId('where')).toHaveTextContent('/dishes/p');
    expect(input).toHaveValue('');
    expect(screen.queryByRole('link', { name: /Pizza/ })).not.toBeInTheDocument();
  });

  it('Enter opens Results and clears the field', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'margherita{Enter}');
    expect(screen.getByTestId('where')).toHaveTextContent('/results?q=margherita');
    expect(input).toHaveValue('');
  });

  it('an exact category name opens that category', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    // Let the categories load first, as they would on any real page.
    await vi.waitFor(() =>
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/categories'),
        expect.anything(),
      ),
    );
    await new Promise((r) => setTimeout(r, 0));
    await user.type(input, 'pizza{Enter}');
    expect(screen.getByTestId('where')).toHaveTextContent('/results?category=pizza');
  });

  it('completes what is typed inline, and Enter searches the completion', async () => {
    completions = [{ text: 'Pizza', kind: 'category' }];
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'pi');
    expect(await screen.findByText('zza')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByTestId('where')).toHaveTextContent('/results?category=pizza');
  });

  it('the first Escape hides the completion, the second closes the popover', async () => {
    completions = [{ text: 'Pizza', kind: 'category' }];
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'piz');
    await screen.findByText('za');
    await screen.findByRole('link', { name: /Pizza/ });
    await user.keyboard('{Escape}');
    expect(screen.queryByText('za')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Pizza/ })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: /Pizza/ })).not.toBeInTheDocument();
  });
});
