import { Fulfillment } from '@food/shared';
import { useLocalStorage } from '../../lib/useLocalStorage';

const isFulfillment = (value: unknown): value is Fulfillment =>
  Fulfillment.safeParse(value).success;

/** Delivery or pickup, remembered on the device like the address (SPEC §7). */
export function useFulfillment() {
  return useLocalStorage<Fulfillment>('food.fulfillment.v1', 'delivery', isFulfillment);
}
