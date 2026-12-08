import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DishScreen } from './DishScreen';
import { dishPreviewFrom } from './dishPreview';

function renderLoadingDish(state: unknown) {
  // The dish never arrives, so the screen stays in its loading state.
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
  const router = createMemoryRouter([{ path: '/dishes/:dishId', element: <DishScreen /> }], {
    initialEntries: [{ pathname: '/dishes/pizza', state }],
  });
  const { container } = render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return container;
}

afterEach(() => vi.restoreAllMocks());

describe('dish preview', () => {
  it("shows the card's picture while the dish loads, ready to take its place", () => {
    const container = renderLoadingDish({
      dishPreview: { imageUrl: '/images/pizza.jpg', hint: 'Pizza' },
    });
    expect(screen.getByText('Loading dish')).toBeInTheDocument();
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', '/images/pizza.jpg');
    expect(img?.parentElement).toHaveStyle({ viewTransitionName: 'dish-image' });
  });

  it('shows the plain skeleton on a direct visit', () => {
    const container = renderLoadingDish(null);
    expect(container.querySelector('img')).toBeNull();
  });

  it('ignores state it does not recognise', () => {
    expect(dishPreviewFrom({ dishPreview: { imageUrl: 3, hint: 'x' } })).toBeNull();
    expect(
      dishPreviewFrom({ dishPreview: { imageUrl: null, hint: ['Pizza', 'Italian'] } }),
    ).toEqual({ imageUrl: null, hint: ['Pizza', 'Italian'] });
  });
});
