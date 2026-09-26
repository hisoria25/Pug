import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { linkClinic, linkedClinicIds, listClinics } from '../queries';

export function clinicsQueryKey(city?: string) {
  return ['clinics', city ?? null] as const;
}
export function clinicLinksQueryKey(petId: string) {
  return ['clinicLinks', petId] as const;
}

export function useClinics(city?: string) {
  return useQuery({ queryKey: clinicsQueryKey(city), queryFn: () => listClinics(city) });
}

export function useClinicLinks(petId: string | undefined) {
  return useQuery({
    queryKey: clinicLinksQueryKey(petId ?? ''),
    queryFn: () => linkedClinicIds(petId!),
    enabled: !!petId,
  });
}

export function useLinkClinic(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (clinicId: string) => linkClinic(clinicId, petId!),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: clinicLinksQueryKey(petId) });
    },
  });
}
