import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listKitchens, listMenu, myOrders, placeOrder, updateOrderStatus } from '../queries';

export function kitchensQueryKey(city?: string) {
  return ['kitchens', city ?? null] as const;
}
export function menuQueryKey(kitchenId: string) {
  return ['menu', kitchenId] as const;
}
export function ordersQueryKey(petId: string) {
  return ['orders', petId] as const;
}

export function useKitchens(city?: string) {
  return useQuery({ queryKey: kitchensQueryKey(city), queryFn: () => listKitchens(city) });
}

export function useMenu(kitchenId: string | undefined) {
  return useQuery({
    queryKey: menuQueryKey(kitchenId ?? ''),
    queryFn: () => listMenu(kitchenId!),
    enabled: !!kitchenId,
  });
}

export function useOrders(petId: string | undefined) {
  return useQuery({
    queryKey: ordersQueryKey(petId ?? ''),
    queryFn: () => myOrders(petId!),
    enabled: !!petId,
  });
}

export function usePlaceOrder(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof placeOrder>[0]) => placeOrder(input),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: ordersQueryKey(petId) });
    },
  });
}

export function useUpdateOrderStatus(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateOrderStatus(id, status),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: ordersQueryKey(petId) });
    },
  });
}
