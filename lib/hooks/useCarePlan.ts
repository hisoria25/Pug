import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCarePlanProgress, toggleCarePlanItem } from '../queries';

export function carePlanQueryKey(petId: string) {
  return ['carePlan', petId] as const;
}

export function useCarePlan(petId: string | undefined) {
  return useQuery({
    queryKey: carePlanQueryKey(petId ?? ''),
    queryFn: () => getCarePlanProgress(petId!),
    enabled: !!petId,
  });
}

export function useToggleCarePlanItem(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, done }: { key: string; done: boolean }) => toggleCarePlanItem(petId!, key, done),
    onMutate: async ({ key, done }) => {
      if (!petId) return;
      const qk = carePlanQueryKey(petId);
      await qc.cancelQueries({ queryKey: qk });
      const previous = qc.getQueryData<Record<string, boolean>>(qk);
      qc.setQueryData(qk, { ...(previous ?? {}), [key]: done });
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (petId && context?.previous) qc.setQueryData(carePlanQueryKey(petId), context.previous);
    },
    onSettled: () => {
      if (petId) qc.invalidateQueries({ queryKey: carePlanQueryKey(petId) });
    },
  });
}
