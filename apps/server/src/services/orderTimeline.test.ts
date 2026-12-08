import { describe, expect, it } from 'vitest';
import { orderProgress, STEP_MS } from './orderTimeline';

const placedAt = '2026-12-08T12:00:00.000Z';
const after = (ms: number) => new Date(Date.parse(placedAt) + ms);
const delivery = { placedAt, fulfillment: 'delivery' as const, cancelAtStep: null };

describe('orderProgress', () => {
  it('starts confirmed, with the later steps still ahead', () => {
    const progress = orderProgress(delivery, after(0));
    expect(progress.status).toBe('confirmed');
    expect(progress.isActive).toBe(true);
    expect(progress.timeline).toEqual([
      { status: 'confirmed', at: placedAt, done: true },
      { status: 'preparing', at: null, done: false },
      { status: 'on_the_way', at: null, done: false },
      { status: 'delivered', at: null, done: false },
    ]);
    expect(progress.estimatedReadyAt).toBe(after(3 * STEP_MS).toISOString());
  });

  it('moves one step every interval and stops when delivered', () => {
    expect(orderProgress(delivery, after(STEP_MS - 1)).status).toBe('confirmed');
    expect(orderProgress(delivery, after(STEP_MS)).status).toBe('preparing');
    expect(orderProgress(delivery, after(2 * STEP_MS)).status).toBe('on_the_way');
    const done = orderProgress(delivery, after(10 * STEP_MS));
    expect(done.status).toBe('delivered');
    expect(done.isActive).toBe(false);
    expect(done.timeline.every((s) => s.done)).toBe(true);
    expect(done.timeline[3]!.at).toBe(after(3 * STEP_MS).toISOString());
  });

  it('uses the pickup steps for pickup', () => {
    const pickup = { ...delivery, fulfillment: 'pickup' as const };
    expect(orderProgress(pickup, after(0)).timeline.map((s) => s.status)).toEqual([
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'picked_up',
    ]);
    expect(orderProgress(pickup, after(2 * STEP_MS)).status).toBe('ready_for_pickup');
  });

  it('is confirmed even when the clock reads earlier than the order', () => {
    expect(orderProgress(delivery, after(-5000)).status).toBe('confirmed');
  });

  it('ends cancelled at the chosen step, and not before', () => {
    const cancels = { ...delivery, cancelAtStep: 'preparing' as const };
    expect(orderProgress(cancels, after(STEP_MS - 1)).status).toBe('confirmed');
    const cancelled = orderProgress(cancels, after(STEP_MS));
    expect(cancelled.status).toBe('cancelled');
    expect(cancelled.isActive).toBe(false);
    expect(cancelled.timeline).toEqual([
      { status: 'confirmed', at: placedAt, done: true },
      { status: 'cancelled', at: after(STEP_MS).toISOString(), done: true },
    ]);
    expect(cancelled.estimatedReadyAt).toBe(after(STEP_MS).toISOString());
  });

  it('never cancels at confirmed, or at a step the fulfillment does not have', () => {
    for (const cancelAtStep of ['confirmed', 'ready_for_pickup'] as const) {
      const progress = orderProgress({ ...delivery, cancelAtStep }, after(3 * STEP_MS));
      expect(progress.status).toBe('delivered');
    }
  });
});
