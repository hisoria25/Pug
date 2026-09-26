import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addVaccination, listVaccinations } from '../queries';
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
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: vaccinationsQueryKey(petId) });
    },
  });
}
