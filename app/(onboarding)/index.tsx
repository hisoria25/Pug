import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Disclaimer, Field, H2, H3, P, Screen } from '../../components/ui';
import { addVaccination, addWeight, createPet, updatePushToken } from '../../lib/queries';
import { supabase } from '../../lib/supabase';
import { usePets } from '../../lib/pet';
import { todayISO } from '../../lib/dates';
import { getExpoPushToken, scheduleReminderNotification } from '../../lib/notifications';

export default function Onboarding() {
  const { refresh } = usePets();
  const router = useRouter();
  const [name, setName] = useState('');
  const [dob, setDob] = useState(''); // YYYY-MM-DD
  const [city, setCity] = useState('');
  const [weight, setWeight] = useState('');
  const [showVax, setShowVax] = useState(false);
  const [vaxName, setVaxName] = useState('');
  const [vaxNext, setVaxNext] = useState('');
  const [busy, setBusy] = useState(false);

  async function finish() {
    if (!name.trim()) return Alert.alert('Give your pug a name to start.');
    setBusy(true);
    try {
      const pet = await createPet({
        name: name.trim(),
        breed: 'pug',
        dob: dob.match(/^\d{4}-\d{2}-\d{2}$/) ? dob : null,
        dob_is_estimate: !!dob,
      });
      if (city.trim()) {
        const { data: u } = await supabase.auth.getUser();
        await supabase.from('profiles').update({ city: city.trim() }).eq('id', u.user!.id);
      }
      const kg = parseFloat(weight);
      if (!isNaN(kg) && kg > 0) {
        await addWeight(pet.id, kg, todayISO());
      }
      if (vaxName.trim()) {
        const vax = await addVaccination({
          pet_id: pet.id,
          name: vaxName.trim(),
          date_given: todayISO(),
          next_due: vaxNext.match(/^\d{4}-\d{2}-\d{2}$/) ? vaxNext : null,
        });
        if (vax.next_due) {
          scheduleReminderNotification(`vax_${vax.id}`, `${vax.name} booster due`, `${vax.next_due}T09:00:00Z`);
        }
      }
      // Ask for notification permission now that there's a pet to remind
      // about — contextual, not on cold start. Silently no-ops if denied.
      const pushToken = await getExpoPushToken();
      if (pushToken) await updatePushToken(pushToken);

      await refresh();
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Could not save', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: 8, marginTop: 30, marginBottom: 6 }}>
        <H2>Add your pug</H2>
        <P dim>Only the name is required — you can fill in the rest later.</P>
      </View>

      <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Mishmish" />
      <Field
        label="Date of birth (YYYY-MM-DD, estimate is fine)"
        value={dob}
        onChangeText={setDob}
        placeholder="2020-03-15"
        autoCapitalize="none"
      />
      <Field label="Your city" value={city} onChangeText={setCity} placeholder="e.g. Dubai" />
      <Field
        label="Current weight in kg (optional)"
        value={weight}
        onChangeText={setWeight}
        placeholder="8.2"
        keyboardType="decimal-pad"
      />

      <View style={{ marginTop: -6 }}>
        <Button
          title={showVax ? 'Skip the first vaccination' : '+ Add a vaccination already given'}
          variant="ghost"
          onPress={() => setShowVax(!showVax)}
        />
      </View>
      {showVax && (
        <View style={{ gap: 4 }}>
          <H3>First vaccination</H3>
          <Field label="Vaccine" value={vaxName} onChangeText={setVaxName} placeholder="DHPP, Rabies…" />
          <Field
            label="Next due (YYYY-MM-DD, optional)"
            value={vaxNext}
            onChangeText={setVaxNext}
            placeholder="2026-03-15"
            autoCapitalize="none"
          />
        </View>
      )}

      <View style={{ marginVertical: 10 }}>
        <Disclaimer text="Pug Passport is an educational record-keeper, not veterinary advice. Always confirm vaccination schedules and licensing with your vet and local authority." />
      </View>

      <Button title="Start" variant="primary" onPress={finish} loading={busy} />
    </Screen>
  );
}
