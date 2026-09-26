import { Alert, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Disclaimer, H3, Loading, P, RowItem, Screen } from '../../components/ui';
import { useAppointmentDetail, useCancelAppointment } from '../../lib/hooks/useAppointments';
import { fmtDate } from '../../lib/dates';

export default function AppointmentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useAppointmentDetail(id);
  const cancelAppointment = useCancelAppointment(id);

  if (isLoading || !data) return <Loading />;
  const { appt, events, visit, meds, reminders } = data;
  const canCancel = ['requested', 'approved', 'scheduled'].includes(appt.status);

  return (
    <Screen>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>{appt.reason || 'Visit'}</H3>
          <Chip label={appt.status} tone={appt.status === 'completed' ? 'ok' : appt.status === 'declined' ? 'over' : 'info'} />
        </View>
        <P dim>Preferred: {appt.preferred_window || '—'}</P>
        {appt.scheduled_for && <P dim>Scheduled for {fmtDate(appt.scheduled_for)}</P>}
        {canCancel && (
          <View style={{ marginTop: 10 }}>
            <Button
              title="Cancel this appointment"
              variant="ghost"
              onPress={() =>
                Alert.alert('Cancel?', 'Let the clinic know if it is short notice.', [
                  { text: 'Keep it' },
                  { text: 'Cancel appointment', style: 'destructive', onPress: () => cancelAppointment.mutate() },
                ])
              }
            />
          </View>
        )}
      </Card>

      <Card>
        <H3>Progress</H3>
        {events.map((e) => (
          <RowItem
            key={e.id}
            title={labelFor(e.type)}
            subtitle={`${fmtDate(e.created_at)}${(e.payload as any)?.text ? ` · ${(e.payload as any).text}` : ''}`}
          />
        ))}
        {events.length === 0 && <P dim>Waiting for the clinic to respond.</P>}
      </Card>

      {visit && (
        <Card>
          <H3>Diagnosis &amp; plan</H3>
          {!!visit.diagnosis && <P>{visit.diagnosis}</P>}
          {!!visit.notes && <P dim>{visit.notes}</P>}
          {meds.length > 0 && (
            <View style={{ marginTop: 8 }}>
              <P dim>Medicines to get:</P>
              {meds.map((m) => (
                <RowItem key={m.id} title={m.name} subtitle={[m.dose, m.frequency].filter(Boolean).join(' · ')} />
              ))}
            </View>
          )}
          {reminders.length > 0 && (
            <View style={{ marginTop: 8 }}>
              <P dim>Follow-ups added to your reminders:</P>
              {reminders.map((r) => (
                <RowItem key={r.id} title={r.title} subtitle={fmtDate(r.due_at)} />
              ))}
            </View>
          )}
        </Card>
      )}

      <Disclaimer text="Notes here are written by your clinic and shared into your app. Contact the clinic directly with any questions about your pug's treatment." />
    </Screen>
  );
}

function labelFor(type: string): string {
  return (
    {
      requested: 'You requested this visit',
      approved: 'Clinic approved the visit',
      declined: 'Clinic could not take this',
      rescheduled: 'Time changed',
      note: 'Note from the clinic',
      completed: 'Visit completed',
    }[type] ?? type
  );
}
