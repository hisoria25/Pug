import { useCallback, useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, Card, Chip, Disclaimer, H2, H3, Loading, P, RowItem, Screen } from '../../components/ui';
import { usePets } from '../../lib/pet';
import { linkClinic, linkedClinicIds, listClinics } from '../../lib/queries';
import type { Clinic } from '../../lib/database.types';

export default function Vets() {
  const { activePet, loading } = usePets();
  const router = useRouter();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [linked, setLinked] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!activePet) return;
    const [c, l] = await Promise.all([listClinics(), linkedClinicIds(activePet.id)]);
    setClinics(c);
    setLinked(l);
  }, [activePet]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading || !activePet) return <Loading />;
  const emergency = clinics.find((c) => linked.includes(c.id) && c.is_24h) || clinics.find((c) => c.is_24h);

  async function link(c: Clinic) {
    if (!activePet) return;
    setBusy(c.id);
    try {
      await linkClinic(c.id, activePet.id);
      await load();
    } catch (e: any) {
      Alert.alert('Could not link', e.message ?? String(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen>
      <H2>Vets &amp; care</H2>

      <Card style={{ backgroundColor: '#00000000' }}>
        <H3>Emergency</H3>
        <P dim>
          Struggling to breathe, blue or purple gums, collapse, a seizure, or suspected heatstroke — go to the nearest emergency vet now.
        </P>
        {emergency ? (
          <RowItem
            title={emergency.name}
            subtitle={`${emergency.area ?? emergency.city}${emergency.phone ? ` · ${emergency.phone}` : ' · no number listed'}`}
            right={emergency.phone ? <Button title="Call" variant="danger" onPress={() => Linking.openURL(`tel:${emergency.phone}`)} /> : undefined}
          />
        ) : (
          <P dim>Link a 24-hour clinic below so it is one tap away here.</P>
        )}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Appointments</H3>
          <Button title="Open" onPress={() => router.push('/appointments')} />
        </View>
        <P dim>
          Book with a clinic you have linked. The vet approves the request in their dashboard, then the diagnosis, medicines and next-visit reminders flow back into your app.
        </P>
      </Card>

      <Card>
        <H3>Clinics near you</H3>
        {clinics.map((c) => {
          const isLinked = linked.includes(c.id);
          return (
            <View key={c.id} style={{ paddingVertical: 12, borderTopColor: '#0000001a', borderTopWidth: 1 }}>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <P>{c.name}</P>
                {c.is_24h && <Chip label="24h" tone="over" />}
                {c.brachy_experienced && <Chip label="flat-face experienced" tone="info" />}
              </View>
              <P dim>{[c.area, c.city].filter(Boolean).join(' · ')}</P>
              {!!c.hours && <P dim>{c.hours}</P>}
              {!!c.services?.length && <P dim>{c.services.join(' · ')}</P>}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                {isLinked ? (
                  <>
                    <Chip label="Linked" tone="ok" />
                    <Button title="Book appointment" variant="primary" onPress={() => router.push(`/appointments/book?clinicId=${c.id}`)} />
                  </>
                ) : (
                  <Button title="Link this clinic" onPress={() => link(c)} loading={busy === c.id} />
                )}
                {!!c.phone && <Button title="Call" variant="ghost" onPress={() => Linking.openURL(`tel:${c.phone}`)} />}
              </View>
            </View>
          );
        })}
        {clinics.length === 0 && <P dim>No clinics listed for your city yet. In the live app you can also add your own.</P>}
      </Card>

      <Disclaimer text="Linking a clinic lets that clinic see this pet's shared passport summary in their dashboard. You can remove a link at any time." />
    </Screen>
  );
}
