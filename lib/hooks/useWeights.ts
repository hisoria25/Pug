import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addWeight, listWeights } from '../queries';
import { todayISO } from '../dates';

export function weightsQueryKey(petId: string) {
  return ['weights', petId] as const;
}

export function useWeights(petId: string | undefined) {
  return useQuery({
    queryKey: weightsQueryKey(petId ?? ''),
    queryFn: () => listWeights(petId!),
    enabled: !!petId,
  });
}

export function useAddWeight(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (kg: number) => addWeight(petId!, kg, todayISO()),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: weightsQueryKey(petId) });
    },
  });
}
