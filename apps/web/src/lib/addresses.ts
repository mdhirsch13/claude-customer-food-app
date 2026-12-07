import { useLocalStorage } from './useLocalStorage';

/** Fixed demo addresses (SPEC §1: no address entry form). */
export const ADDRESSES = [
  { id: 'office', label: 'Viome Lab office', detail: '1600 Innovation Way, Suite 300' },
  { id: 'home', label: 'Home', detail: '42 Maple Street, Apt 5B' },
  { id: 'gym', label: 'Gym', detail: '890 Harbor Blvd' },
] as const;

export type AddressId = (typeof ADDRESSES)[number]['id'];

const isAddressId = (value: unknown): value is AddressId => ADDRESSES.some((a) => a.id === value);

export function useSelectedAddress() {
  const [id, setId] = useLocalStorage<AddressId>('food.address.v1', 'office', isAddressId);
  const address = ADDRESSES.find((a) => a.id === id) ?? ADDRESSES[0];
  return { address, select: setId };
}
