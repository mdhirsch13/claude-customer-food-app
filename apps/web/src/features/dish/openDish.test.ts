import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LoaderFunctionArgs } from 'react-router';
import { catalogKeys } from '../../api/catalog';
import { createQueryClient } from '../../api/queryClient';
import { pizza } from '../../test/fixtures';
import { DISH_OPEN_BUDGET_MS, dishLoader } from './openDish';

const args = (dishId: string) => ({ params: { dishId } }) as unknown as LoaderFunctionArgs;

/** Resolves to 'settled' if the loader finishes within `ms`, else 'waiting'. */
async function stateAfter(load: Promise<unknown>, ms: number) {
  const outcome = Promise.race([
    load.then(() => 'settled'),
    new Promise((r) => setTimeout(r, ms, 'waiting')),
  ]);
  await vi.advanceTimersByTimeAsync(ms);
  return outcome;
}

const notFirstLoad = () => false;

describe('dishLoader', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('opens at once when the dish is already cached', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    const queryClient = createQueryClient();
    queryClient.setQueryData(catalogKeys.dish('p'), {
      dish: { ...pizza, image: { url: null, alt: '' } },
    });
    await expect(dishLoader(queryClient, notFirstLoad)(args('p'))).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('opens at once with a stale cached dish, refreshing it in the background', async () => {
    vi.useFakeTimers();
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
    const queryClient = createQueryClient();
    queryClient.setQueryData(
      catalogKeys.dish('p'),
      { dish: { ...pizza, image: { url: null, alt: '' } } },
      { updatedAt: Date.now() - 60 * 60_000 },
    );
    expect(await stateAfter(dishLoader(queryClient, notFirstLoad)(args('p')), 1)).toBe('settled');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('waits for the dish, so the page opens with its content', async () => {
    vi.useFakeTimers();
    let respond: (r: Response) => void = () => {};
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise((r) => (respond = r)));
    const queryClient = createQueryClient();
    const load = dishLoader(queryClient, notFirstLoad)(args('p'));
    expect(await stateAfter(load, 100)).toBe('waiting');
    respond(Response.json({ dish: { ...pizza, image: { url: null, alt: '' } } }));
    expect(await stateAfter(load, 1)).toBe('settled');
    expect(queryClient.getQueryData(catalogKeys.dish('p'))).toBeDefined();
  });

  it('gives up after its budget, so a slow network never freezes the tap', async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
    const load = dishLoader(createQueryClient(), notFirstLoad)(args('p'));
    expect(await stateAfter(load, DISH_OPEN_BUDGET_MS - 10)).toBe('waiting');
    expect(await stateAfter(load, 10)).toBe('settled');
  });

  it("opens anyway when the dish can't be fetched, leaving the error to the screen", async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json({ error: { code: 'NOT_FOUND', message: 'No' } }, { status: 404 }),
    );
    await expect(dishLoader(createQueryClient(), notFirstLoad)(args('p'))).resolves.toBeNull();
  });

  it("doesn't wait on the first page load, which has no transition to protect", async () => {
    vi.useFakeTimers();
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
    const load = dishLoader(createQueryClient(), () => true)(args('p'));
    expect(await stateAfter(load, 1)).toBe('settled');
    // It still starts fetching, so the screen's own query finds it in flight.
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
