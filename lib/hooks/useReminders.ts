import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addReminder, completeReminder, deleteReminder, upcomingReminders } from '../queries';
import type { Pet, Reminder } from '../types';

export function remindersQueryKey(petId: string) {
  return ['reminders', petId] as const;
}

export function useReminders(pet: Pet | null) {
  return useQuery({
    queryKey: remindersQueryKey(pet?.id ?? ''),
    queryFn: () => upcomingReminders(pet!),
    enabled: !!pet,
  });
}

export function useAddReminder(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Reminder>) => addReminder(input),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: remindersQueryKey(petId) });
    },
  });
}

export function useCompleteReminder(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => completeReminder(id),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: remindersQueryKey(petId) });
    },
  });
}

export function useDeleteReminder(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReminder(id),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: remindersQueryKey(petId) });
    },
  });
}
