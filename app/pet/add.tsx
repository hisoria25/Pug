import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Disclaimer, Field, H2, P, Screen } from '../../components/ui';
import { createPet, addWeight } from '../../lib/queries';
import { usePets } from '../../lib/pet';
import { todayISO } from '../../lib/dates';

/**
 * Reachable only from the premium-gated "+ Add another pug" button in
 * (tabs)/more.tsx — free accounts stay capped at the one pug from
 * onboarding. Deliberately a smaller form than onboarding (no first
 * vaccination / city / push-token prompt — those are a one-time,
 * first-run thing, not relevant to an owner adding a second pet).
 */
export default function AddPet() {
  const { refresh, setActivePet } = usePets();
  const router = useRouter();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [weight, setWeight] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return Alert.alert('Give your pug a name.');
    setBusy(true);
    try {
      const pet = await createPet({
        name: name.trim(),
        breed: 'pug',
        dob: dob.match(/^\d{4}-\d{2}-\d{2}$/) ? dob : null,
        dob_is_estimate: !!dob,
      });
      const kg = parseFloat(weight);
      if (!isNaN(kg) && kg > 0) {
        await addWeight(pet.id, kg, todayISO());
      }
      await refresh();
      setActivePet(pet.id);
      router.replace('/(tabs)/passport');
    } catch (e: any) {
      Alert.alert('Could not save', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 40, marginBottom: 10 }}>
        <H2>Add another pug</H2>
        <P dim>Only the name is required — you can fill in the rest later from their Passport tab.</P>
      </View>

      <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Simba" />
      <Field
        label="Date of birth (YYYY-MM-DD, estimate is fine)"
        value={dob}
        onChangeText={setDob}
        placeholder="2022-06-01"
        autoCapitalize="none"
      />
      <Field
        label="Current weight in kg (optional)"
        value={weight}
        onChangeText={setWeight}
        placeholder="8.2"
        keyboardType="decimal-pad"
      />

      <View style={{ marginVertical: 10 }}>
        <Disclaimer text="Pug Passport is an educational record-keeper, not veterinary advice." />
      </View>

      <Button title="Add pug" variant="primary" onPress={save} loading={busy} />
    </Screen>
  );
}
