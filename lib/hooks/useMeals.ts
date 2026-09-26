import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { logMeal, todaysMeals } from '../queries';
import { todayISO } from '../dates';
import type { MealLog } from '../types';

export function mealsQueryKey(petId: string) {
  return ['meals', petId, todayISO()] as const;
}

export function useTodaysMeals(petId: string | undefined) {
  return useQuery({
    queryKey: mealsQueryKey(petId ?? ''),
    queryFn: () => todaysMeals(petId!),
    enabled: !!petId,
  });
}

export function useLogMeal(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: Partial<MealLog>) => logMeal(m),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: mealsQueryKey(petId) });
    },
  });
}
