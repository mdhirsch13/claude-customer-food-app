import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../../api/queryClient';
import { DishLink } from './DishLink';
import { HOVER_INTENT_MS } from './openDish';

function renderLink() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <DishLink dishId="p">Pizza</DishLink>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return screen.getByRole('link', { name: 'Pizza' });
}

describe('DishLink prefetch', () => {
  let fetch: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    vi.useFakeTimers();
    fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('fetches the dish once a mouse rests on the link', () => {
    const link = renderLink();
    fireEvent.pointerOver(link, { pointerType: 'mouse' });
    act(() => vi.advanceTimersByTime(HOVER_INTENT_MS));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('ignores a mouse passing over the link', () => {
    const link = renderLink();
    fireEvent.pointerOver(link, { pointerType: 'mouse' });
    fireEvent.pointerOut(link, { pointerType: 'mouse' });
    act(() => vi.advanceTimersByTime(HOVER_INTENT_MS));
    expect(fetch).not.toHaveBeenCalled();
  });

  it("doesn't treat a finger touching the link as a hover", () => {
    const link = renderLink();
    fireEvent.pointerOver(link, { pointerType: 'touch' });
    act(() => vi.advanceTimersByTime(HOVER_INTENT_MS));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('fetches at once when the link is pressed', () => {
    const link = renderLink();
    fireEvent.pointerDown(link, { pointerType: 'touch' });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
