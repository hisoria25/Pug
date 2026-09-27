import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addReminder, completeReminder, deleteReminder, upcomingReminders } from '../queries';
import { cancelReminderNotification, scheduleReminderNotification } from '../notifications';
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
    onSuccess: (created) => {
      if (petId) qc.invalidateQueries({ queryKey: remindersQueryKey(petId) });
      scheduleReminderNotification(created.id, created.title, created.due_at);
    },
  });
}

export function useCompleteReminder(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => completeReminder(id),
    onSuccess: (_data, id) => {
      if (petId) qc.invalidateQueries({ queryKey: remindersQueryKey(petId) });
      cancelReminderNotification(id);
    },
  });
}

export function useDeleteReminder(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReminder(id),
    onSuccess: (_data, id) => {
      if (petId) qc.invalidateQueries({ queryKey: remindersQueryKey(petId) });
      cancelReminderNotification(id);
    },
  });
}
