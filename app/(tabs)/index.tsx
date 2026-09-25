import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, Card, Chip, Disclaimer, Field, H2, H3, Loading, P, RowItem } from '../../components/ui';
import { Screen } from '../../components/ui';
import { usePets } from '../../lib/pet';
import {
  addReminder, completeReminder, deleteReminder,
  getFoodProfile, listWeights, todaysMeals, upcomingReminders,
} from '../../lib/queries';
import { feedPlan } from '../../lib/feeding';
import { dueTone, fmtDate, heatStatus, todayISO } from '../../lib/dates';
import { useTheme } from '../../theme';

export default function Today() {
  const { activePet, loading } = usePets();
  const router = useRouter();
  const t = useTheme();
  const [reminders, setReminders] = useState<any[]>([]);
  const [kcalToday, setKcalToday] = useState(0);
  const [plan, setPlan] = useState<ReturnType<typeof feedPlan> | null>(null);
  const [busy, setBusy] = useState(true);
  const [showAddReminder, setShowAddReminder] = useState(false);

  // reminder form
  const [rTitle, setRTitle] = useState('');
  const [rDueDate, setRDueDate] = useState('');
  const [rKind, setRKind] = useState('custom');

  const loadData = useCallback(async () => {
    if (!activePet) return;
    setBusy(true);
    const [rem, food, weights, meals] = await Promise.all([
      upcomingReminders(activePet),
      getFoodProfile(activePet.id),
      listWeights(activePet.id),
      todaysMeals(activePet.id),
    ]);
    setReminders(rem.slice(0, 8));
    setPlan(feedPlan(activePet, food, weights[0]?.kg ?? null));
    setKcalToday(meals.reduce((s, m) => s + (m.kcal ?? 0), 0));
    setBusy(false);
  }, [activePet]);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        await loadData();
      })();
      return () => { alive = false; };
    }, [loadData]),
  );

  if (loading || !activePet) return <Loading />;
  const heat = heatStatus();

  async function handleAddReminder() {
    if (!rTitle.trim()) return Alert.alert('Enter a title for the reminder.');
    if (!rDueDate.match(/^\d{4}-\d{2}-\d{2}$/)) return Alert.alert('Enter the due date as YYYY-MM-DD.');
    try {
      await addReminder({
        pet_id: activePet!.id,
        title: rTitle.trim(),
        kind: rKind,
        due_at: `${rDueDate}T09:00:00Z`,
        source_type: 'manual',
      });
      setRTitle(''); setRDueDate(''); setShowAddReminder(false);
      loadData();
    } catch (e: any) {
      Alert.alert('Error', e.message ?? String(e));
    }
  }

  function handleReminderAction(r: any) {
    if (!r.manual) return; // derived reminders can't be completed/deleted here
    Alert.alert(r.title, 'What would you like to do?', [
      { text: 'Cancel' },
      {
        text: 'Mark done', onPress: async () => {
          await completeReminder(r.id);
          loadData();
        },
      },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await deleteReminder(r.id);
          loadData();
        },
      },
    ]);
  }

  return (
    <Screen>
      <H2>Hi {activePet.name} 🐾</H2>

      <Disclaimer text="Pug Passport keeps your records and reminds you what to ask about. It is educational only and never replaces your vet or local pet-licensing rules." />

      <Card style={{ borderColor: heat.tone === 'over' ? t.crit : heat.tone === 'soon' ? t.warn : t.line }}>
        <H3>{heat.title}</H3>
        <P dim>{heat.body}</P>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <Button title="Heat guide" onPress={() => router.push('/(tabs)/health')} />
          <Button title="Emergency vet" variant="danger" onPress={() => router.push('/(tabs)/vets')} />
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H3>Next up</H3>
          <Button title={showAddReminder ? 'Cancel' : '+ Reminder'} onPress={() => setShowAddReminder(!showAddReminder)} />
        </View>

        {showAddReminder && (
          <View style={{ marginTop: 8 }}>
            <Field label="Reminder title" value={rTitle} onChangeText={setRTitle} placeholder="Flea treatment, grooming…" />
            <Field label="Due date (YYYY-MM-DD)" value={rDueDate} onChangeText={setRDueDate} autoCapitalize="none" />
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {['custom', 'grooming', 'medication', 'appointment'].map((k) => (
                <Button
                  key={k}
                  title={k}
                  variant={k === rKind ? 'primary' : 'default'}
                  onPress={() => setRKind(k)}
                />
              ))}
            </View>
            <Button title="Add reminder" variant="primary" onPress={handleAddReminder} />
          </View>
        )}

        {busy ? (
          <P dim>Loading…</P>
        ) : reminders.length ? (
          reminders.map((r) => {
            const d = dueTone(r.due_at);
            return (
              <RowItem
                key={r.id}
                title={r.title}
                subtitle={`${r.kind} · ${fmtDate(r.due_at)}`}
                right={<Chip label={d.label} tone={d.tone} />}
                onPress={r.manual ? () => handleReminderAction(r) : undefined}
              />
            );
          })
        ) : (
          <P dim>Nothing due in the next 45 days.</P>
        )}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <H3>Today&rsquo;s food</H3>
          <Button title="Open" onPress={() => router.push('/(tabs)/food')} />
        </View>
        {plan?.ready ? (
          <P dim>
            {kcalToday} / {plan.kcalPerDay} kcal
            {plan.gramsPerDay ? ` · aim ${plan.gramsPerDay} g/day` : ''}
          </P>
        ) : (
          <P dim>Set up feeding to get {activePet.name}&rsquo;s daily portion.</P>
        )}
      </Card>

      <Card>
        <H3>Appointments</H3>
        <P dim>Book a visit with a linked clinic. When the vet approves, the diagnosis, medicines and follow-ups appear here.</P>
        <View style={{ marginTop: 10 }}>
          <Button title="Open appointments" onPress={() => router.push('/appointments')} />
        </View>
      </Card>
    </Screen>
  );
}
