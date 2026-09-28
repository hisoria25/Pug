import { Linking, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Chip, Disclaimer, H2, H3, Loading, P, PremiumGate, RowItem, Screen } from '../../components/ui';
import { usePets } from '../../lib/pet';
import { useClinics, useClinicLinks, useLinkClinic } from '../../lib/hooks/useClinics';
import { useSubscription } from '../../lib/subscription';
import type { Clinic } from '../../lib/types';

export default function Vets() {
  const { activePet, loading } = usePets();
  const router = useRouter();
  const { isPremium } = useSubscription();
  const { data: clinics = [] } = useClinics();
  const { data: linked = [] } = useClinicLinks(activePet?.id);
  const linkClinic = useLinkClinic(activePet?.id);

  if (loading || !activePet) return <Loading />;
  const emergency = clinics.find((c) => linked.includes(c.id) && c.is_24h) || clinics.find((c) => c.is_24h);

  function link(c: Clinic) {
    linkClinic.mutate(c.id);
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

      <PremiumGate feature="The vet finder" isPremium={isPremium} onUpgrade={() => router.push('/(tabs)/more')}>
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
                    <Button title="Link this clinic" onPress={() => link(c)} loading={linkClinic.isPending && linkClinic.variables === c.id} />
                  )}
                  {!!c.phone && <Button title="Call" variant="ghost" onPress={() => Linking.openURL(`tel:${c.phone}`)} />}
                </View>
              </View>
            );
          })}
          {clinics.length === 0 && <P dim>No clinics listed for your city yet. In the live app you can also add your own.</P>}
        </Card>
      </PremiumGate>

      <Disclaimer text="Linking a clinic lets that clinic see this pet's shared passport summary in their dashboard. You can remove a link at any time." />
    </Screen>
  );
}
