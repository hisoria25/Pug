import { useCallback, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, Field, H3, Loading, P, Screen } from '../../components/ui';
import { usePets } from '../../lib/pet';
import { linkedClinicIds, listClinics, requestAppointment } from '../../lib/queries';
import type { Clinic } from '../../lib/database.types';
import { useTheme } from '../../theme';

export default function BookAppointment() {
  const { clinicId: presetClinic } = useLocalSearchParams<{ clinicId?: string }>();
  const { activePet } = usePets();
  const router = useRouter();
  const t = useTheme();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [clinicId, setClinicId] = useState<string | undefined>(presetClinic);
  const [reason, setReason] = useState('');
  const [when, setWhen] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        if (!activePet) return;
        const [all, linked] = await Promise.all([listClinics(), linkedClinicIds(activePet.id)]);
        setClinics(all.filter((c) => linked.includes(c.id)));
        setLoading(false);
      })();
    }, [activePet]),
  );

  if (loading) return <Loading />;

  async function submit() {
    if (!activePet) return;
    if (!clinicId) return Alert.alert('Choose a clinic.');
    if (!reason.trim()) return Alert.alert('Add a short reason for the visit.');
    setBusy(true);
    try {
      const appt = await requestAppointment({
        petId: activePet.id, clinicId, reason: reason.trim(), preferredWindow: when.trim(),
      });
      router.replace(`/appointments/${appt.id}`);
    } catch (e: any) {
      Alert.alert('Could not send request', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Card>
        <H3>Clinic</H3>
        {clinics.length === 0 ? (
          <P dim>You have not linked a clinic yet. Go to the Vets tab and link one first.</P>
        ) : (
          clinics.map((c) => {
            const on = c.id === clinicId;
            return (
              <Pressable
                key={c.id}
                onPress={() => setClinicId(c.id)}
                style={{
                  paddingVertical: 12, borderTopColor: t.line, borderTopWidth: 1,
                  flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                }}
              >
                <View style={{ flex: 1 }}>
                  <P>{c.name}</P>
                  <P dim>{[c.area, c.city].filter(Boolean).join(' · ')}</P>
                </View>
                <View
                  style={{
                    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
                    borderColor: on ? t.primary : t.ink3, backgroundColor: on ? t.primary : 'transparent',
                  }}
                />
              </Pressable>
            );
          })
        )}
      </Card>

      <Card>
        <H3>Details</H3>
        <Field label="Reason for the visit" value={reason} onChangeText={setReason} placeholder="e.g. eye looks red, annual check…" />
        <Field label="Preferred time" value={when} onChangeText={setWhen} placeholder="e.g. this week, mornings" />
      </Card>

      <Button title="Send request" variant="primary" onPress={submit} loading={busy} disabled={clinics.length === 0} />
      <P dim>The clinic sees this in their dashboard and digitally approves or proposes a time. You will see every step on the appointment screen.</P>
    </Screen>
  );
}
