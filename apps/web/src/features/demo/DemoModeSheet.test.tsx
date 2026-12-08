import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError, apiGet } from '../../api/client';
import { demoHeaders } from '../../lib/demoMode';
import { DemoModeSheet } from './DemoModeSheet';
import { DemoPill } from './DemoPill';
import { setDemoSheetOpen } from './demoSheet';
import { useDemoOffline } from './useDemoOffline';
import { z } from 'zod';

function renderDemo() {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <DemoPill />
      <main>
        <h1>Home</h1>
      </main>
      <DemoModeSheet />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  act(() => setDemoSheetOpen(false));
  vi.restoreAllMocks();
});

describe('Demo Mode', () => {
  it('saves a scenario and a delay, shows the pill, and Reset all turns both off', async () => {
    const user = userEvent.setup();
    renderDemo();
    expect(screen.queryByRole('button', { name: /^Demo:/ })).not.toBeInTheDocument();
    act(() => setDemoSheetOpen(true));

    await user.click(screen.getByRole('radio', { name: /Restaurant closed/ }));
    await user.click(screen.getByRole('radio', { name: '5s' }));
    expect(screen.getByRole('radio', { name: /Restaurant closed/ })).toBeChecked();
    expect(demoHeaders()).toEqual({
      'X-Demo-Scenario': 'restaurant_closed',
      'X-Demo-Latency': '5000',
    });
    // The sheet hides the rest of the page from screen readers while it is open.
    expect(
      screen.getByRole('button', { name: /Demo: Restaurant closed · 5s delay/, hidden: true }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset all' }));
    expect(demoHeaders()).toEqual({});
    expect(screen.queryByRole('button', { name: /^Demo:/, hidden: true })).not.toBeInTheDocument();
  });

  it('returns focus to the screen title when it closes with Demo Mode off', async () => {
    const user = userEvent.setup();
    renderDemo();
    act(() => setDemoSheetOpen(true));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('heading', { name: 'Home' })).toHaveFocus();
  });

  it('sends the headers with API requests', async () => {
    localStorage.setItem(
      'food.demo.v1',
      JSON.stringify({ scenario: 'item_sold_out', latencyMs: 0 }),
    );
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ ok: true }));
    await apiGet('/health', z.object({ ok: z.boolean() }));
    const headers = new Headers(fetchMock.mock.calls[0]![1]!.headers);
    expect(headers.get('X-Demo-Scenario')).toBe('item_sold_out');
    expect(headers.has('X-Demo-Latency')).toBe(false);
  });

  it('ignores saved settings it does not recognise', () => {
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'drop_db', latencyMs: 0 }));
    expect(demoHeaders()).toEqual({});
  });

  it('plays offline out in the client: nothing is sent, and the server is never told', async () => {
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 1500 }));
    expect(demoHeaders()).toEqual({ 'X-Demo-Latency': '1500' });
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const failed = apiGet('/health', z.object({ ok: z.boolean() }));
    await expect(failed).rejects.toBeInstanceOf(ApiRequestError);
    await expect(failed).rejects.toMatchObject({ code: 'NETWORK' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('offline tells TanStack Query the app is offline, so loaded screens keep their data', () => {
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 0 }));
    const { unmount } = renderHook(() => useDemoOffline());
    expect(onlineManager.isOnline()).toBe(false);

    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: null, latencyMs: 0 }));
    act(() => window.dispatchEvent(new StorageEvent('storage')));
    expect(onlineManager.isOnline()).toBe(true);
    unmount();
    localStorage.removeItem('food.demo.v1');
  });
});
