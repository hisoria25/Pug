import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  appointmentTimeline, cancelAppointment, listAppointments, requestAppointment, visitForAppointment,
} from '../queries';
import { supabase } from '../supabase';
import type { Appointment, Medication, Reminder, VetVisit } from '../types';

export function appointmentsQueryKey(petId: string) {
  return ['appointments', petId] as const;
}
export function appointmentDetailQueryKey(id: string) {
  return ['appointmentDetail', id] as const;
}

export function useAppointments(petId: string | undefined) {
  return useQuery({
    queryKey: appointmentsQueryKey(petId ?? ''),
    queryFn: () => listAppointments(petId!),
    enabled: !!petId,
  });
}

export function useRequestAppointment(petId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof requestAppointment>[0]) => requestAppointment(input),
    onSuccess: () => {
      if (petId) qc.invalidateQueries({ queryKey: appointmentsQueryKey(petId) });
    },
  });
}

interface AppointmentDetail {
  appt: Appointment;
  events: Awaited<ReturnType<typeof appointmentTimeline>>;
  visit: VetVisit | null;
  meds: Medication[];
  reminders: Reminder[];
}

async function loadAppointmentDetail(id: string): Promise<AppointmentDetail> {
  const { data: appt, error } = await supabase.from('appointments').select('*').eq('id', id).single();
  if (error) throw error;
  const events = await appointmentTimeline(id);
  const visit = (await visitForAppointment(id)) as VetVisit | null;
  let meds: Medication[] = [];
  if (visit) {
    const { data: m, error: medErr } = await supabase.from('medications').select('*').eq('vet_visit_id', visit.id);
    if (medErr) throw medErr;
    meds = (m ?? []) as Medication[];
  }
  const { data: r, error: remErr } = await supabase
    .from('reminders').select('*')
    .eq('source_type', 'appointment').eq('source_id', id).order('due_at');
  if (remErr) throw remErr;
  return { appt: appt as Appointment, events, visit, meds, reminders: (r ?? []) as Reminder[] };
}

export function useAppointmentDetail(id: string | undefined) {
  return useQuery({
    queryKey: appointmentDetailQueryKey(id ?? ''),
    queryFn: () => loadAppointmentDetail(id!),
    enabled: !!id,
  });
}

export function useCancelAppointment(id: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => cancelAppointment(id!),
    onSuccess: () => {
      if (id) qc.invalidateQueries({ queryKey: appointmentDetailQueryKey(id) });
      qc.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
