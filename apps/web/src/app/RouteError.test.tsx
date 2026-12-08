import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouteError } from './RouteError';
import { routes } from './router';

function Shell() {
  return (
    <>
      <p>Top bar</p>
      <Link to="/broken">Open</Link>
      <Outlet />
    </>
  );
}

describe('RouteError', () => {
  afterEach(() => vi.restoreAllMocks());

  it('keeps the shell and offers a reload when a screen chunk fails to load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const router = createMemoryRouter([
      {
        element: <Shell />,
        children: [
          {
            ErrorBoundary: RouteError,
            children: [
              { path: '/', element: <p>Home</p> },
              {
                path: '/broken',
                lazy: () =>
                  Promise.reject(new TypeError('Failed to fetch dynamically imported module')),
              },
            ],
          },
        ],
      },
    ]);
    render(<RouterProvider router={router} />);
    await userEvent.click(screen.getByRole('link', { name: 'Open' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load this page");
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    expect(screen.getByText('Top bar')).toBeInTheDocument();
  });

  it('guards every screen in the app', () => {
    const shell = routes[0]!;
    expect(shell.children).toHaveLength(1);
    const boundary = shell.children[0]!;
    expect(boundary.ErrorBoundary).toBe(RouteError);
    expect(boundary.children.length).toBeGreaterThan(5);
  });
});
