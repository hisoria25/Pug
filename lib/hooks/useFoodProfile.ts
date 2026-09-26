import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getFoodProfile, upsertFoodProfile } from '../queries';
import type { FoodProfile } from '../types';

export function foodProfileQueryKey(petId: string) {
  return ['foodProfile', petId] as const;
}

export function useFoodProfile(petId: string | undefined) {
  return useQuery({
    queryKey: foodProfileQueryKey(petId ?? ''),
    queryFn: () => getFoodProfile(petId!),
    enabled: !!petId,
  });
}

export function useSaveFoodProfile(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<FoodProfile>) => upsertFoodProfile(petId!, patch),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: foodProfileQueryKey(petId) });
    },
  });
}
