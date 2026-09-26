import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addDocument, deleteDocument, listDocuments } from '../queries';
import type { Doc } from '../types';

export function documentsQueryKey(petId: string) {
  return ['documents', petId] as const;
}

export function useDocuments(petId: string | undefined) {
  return useQuery({
    queryKey: documentsQueryKey(petId ?? ''),
    queryFn: () => listDocuments(petId!),
    enabled: !!petId,
  });
}

export function useAddDocument(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (doc: Partial<Doc>) => addDocument(doc),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: documentsQueryKey(petId) });
    },
  });
}

export function useDeleteDocument(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDocument(id),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: documentsQueryKey(petId) });
    },
  });
}
