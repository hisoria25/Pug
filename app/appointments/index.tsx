import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, Card, Chip, H3, Loading, P, RowItem, Screen } from '../../components/ui';
import { usePets } from '../../lib/pet';
import { listAppointments } from '../../lib/queries';
import { fmtDate } from '../../lib/dates';
import type { Appointment } from '../../lib/database.types';

const TONE: Record<Appointment['status'], 'ok' | 'soon' | 'over' | 'muted' | 'info'> = {
  requested: 'soon',
  approved: 'info',
  scheduled: 'info',
  completed: 'ok',
  declined: 'over',
  cancelled: 'muted',
};

export default function Appointments() {
  const { activePet } = usePets();
  const router = useRouter();
  const [rows, setRows] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!activePet) return;
      setLoading(true);
      listAppointments(activePet.id).then((r) => {
        setRows(r);
        setLoading(false);
      });
    }, [activePet]),
  );

  if (loading) return <Loading />;

  return (
    <Screen>
      <Button title="Book an appointment" variant="primary" onPress={() => router.push('/appointments/book')} />
      <Card>
        <H3>Your appointments</H3>
        {rows.map((a) => (
          <RowItem
            key={a.id}
            title={a.reason || 'Visit'}
            subtitle={`${fmtDate(a.scheduled_for ?? a.created_at)} · ${a.preferred_window ?? ''}`}
            right={<Chip label={a.status} tone={TONE[a.status]} />}
            onPress={() => router.push(`/appointments/${a.id}`)}
          />
        ))}
        {rows.length === 0 && <P dim>No appointments yet. Book one with a linked clinic.</P>}
      </Card>
    </Screen>
  );
}
