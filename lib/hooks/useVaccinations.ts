import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addVaccination, listVaccinations } from '../queries';
import { scheduleReminderNotification } from '../notifications';
import type { Vaccination } from '../types';

export function vaccinationsQueryKey(petId: string) {
  return ['vaccinations', petId] as const;
}

export function useVaccinations(petId: string | undefined) {
  return useQuery({
    queryKey: vaccinationsQueryKey(petId ?? ''),
    queryFn: () => listVaccinations(petId!),
    enabled: !!petId,
  });
}

export function useAddVaccination(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Vaccination>) => addVaccination(input),
    onSuccess: (created) => {
      if (petId) qc.invalidateQueries({ queryKey: vaccinationsQueryKey(petId) });
      if (created.next_due) {
        scheduleReminderNotification(`vax_${created.id}`, `${created.name} booster due`, `${created.next_due}T09:00:00Z`);
      }
    },
  });
}
