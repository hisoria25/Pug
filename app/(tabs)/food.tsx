import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Button, Card, Chip, Disclaimer, Field, H2, H3, Loading, P, PremiumGate, RowItem, Screen,
} from '../../components/ui';
import { usePets } from '../../lib/pet';
import { useFoodProfile, useSaveFoodProfile } from '../../lib/hooks/useFoodProfile';
import { useWeights } from '../../lib/hooks/useWeights';
import { useTodaysMeals, useLogMeal } from '../../lib/hooks/useMeals';
import { useKitchens, useOrders, useUpdateOrderStatus } from '../../lib/hooks/useKitchens';
import { useSubscription } from '../../lib/subscription';
import { feedPlan } from '../../lib/feeding';
import { daysUntil, todayISO } from '../../lib/dates';
import { useTheme } from '../../theme';
import type { FoodProfile, Order } from '../../lib/types';

export default function Food() {
  const { activePet, loading } = usePets();
  const router = useRouter();
  const t = useTheme();
  const { isPremium } = useSubscription();
  const [editFood, setEditFood] = useState(false);
  const [logOpen, setLogOpen] = useState<null | 'meal' | 'treat'>(null);

  // food form
  const [kcalKg, setKcalKg] = useState('');
  const [brand, setBrand] = useState('');
  const [targetKg, setTargetKg] = useState('');
  const [newFoodName, setNewFoodName] = useState('');
  // meal form
  const [item, setItem] = useState('');
  const [grams, setGrams] = useState('');
  const [kcal, setKcal] = useState('');
  const [fedBy, setFedBy] = useState('');

  const { data: food } = useFoodProfile(activePet?.id);
  const { data: weights = [] } = useWeights(activePet?.id);
  const { data: meals = [] } = useTodaysMeals(activePet?.id);
  const { data: kitchens = [] } = useKitchens();
  const { data: orders = [] } = useOrders(activePet?.id);
  const saveFoodProfile = useSaveFoodProfile(activePet?.id);
  const logMeal = useLogMeal(activePet?.id);
  const updateOrderStatus = useUpdateOrderStatus(activePet?.id);

  function openEditFood() {
    setBrand(food?.brand ?? '');
    setKcalKg(food?.kcal_per_kg ? String(food.kcal_per_kg) : '');
    setTargetKg(food?.target_kg ? String(food.target_kg) : '');
    setNewFoodName(food?.new_food ?? '');
    setEditFood(true);
  }

  if (loading || !activePet) return <Loading />;
  const weightKg = weights[0]?.kg ?? null;
  const plan = feedPlan(activePet, food, weightKg);
  const kcalToday = meals.reduce((s, m) => s + (m.kcal ?? 0), 0);
  const treatToday = meals.filter((m) => m.kind === 'treat').reduce((s, m) => s + (m.kcal ?? 0), 0);

  // Food switch tracker
  const switchDay = food?.transition_start
    ? Math.max(0, (daysUntil(food.transition_start) ?? 0) * -1)
    : null;
  const isSwitching = switchDay != null && food?.new_food && switchDay <= 10;

  function saveFood() {
    const patch: Partial<FoodProfile> = {
      brand: brand.trim() || null,
      kcal_per_kg: parseInt(kcalKg, 10) || null,
      target_kg: parseFloat(targetKg) || null,
    };
    // Food switch: if a new food name was entered, start the 10-day transition
    if (newFoodName.trim() && newFoodName.trim() !== (food?.new_food ?? '')) {
      patch.new_food = newFoodName.trim();
      patch.transition_start = todayISO();
    } else if (!newFoodName.trim()) {
      patch.new_food = null;
      patch.transition_start = null;
    }
    saveFoodProfile.mutate(patch, { onSuccess: () => setEditFood(false) });
  }

  function saveMeal() {
    if (!activePet || !logOpen) return;
    const g = parseFloat(grams) || 0;
    let c = parseFloat(kcal) || 0;
    if (logOpen === 'meal' && !c && g && food?.kcal_per_kg) c = Math.round(g * (food.kcal_per_kg / 1000));
    if (!c && !g) return Alert.alert('Enter grams or calories.');
    logMeal.mutate(
      {
        pet_id: activePet.id, date: todayISO(), kind: logOpen,
        item: item.trim() || null, grams: g || null, kcal: Math.round(c) || null, fed_by: fedBy.trim() || null,
      },
      { onSuccess: () => { setItem(''); setGrams(''); setKcal(''); setFedBy(''); setLogOpen(null); } },
    );
  }

  function handleOrderAction(order: Order) {
    if (order.status === 'cancelled' || order.status === 'delivered') return;
    const actions: { text: string; onPress?: () => void; style?: 'destructive' | 'cancel' }[] = [
      { text: 'Close', style: 'cancel' },
    ];
    if (order.type === 'subscription' && order.status !== 'cancelled') {
      actions.push({
        text: 'Pause subscription',
        onPress: () => updateOrderStatus.mutate({ id: order.id, status: 'paused' }),
      });
    }
    actions.push({
      text: 'Cancel order',
      style: 'destructive',
      onPress: () => updateOrderStatus.mutate({ id: order.id, status: 'cancelled' }),
    });
    Alert.alert('Order options', `${order.type} · ${order.status}`, actions);
  }

  return (
    <Screen>
      <H2>Food</H2>

      {/* 10-day food switch tracker */}
      {isSwitching && (
        <Card style={{ borderColor: t.accent }}>
          <H3>🔄 Switching to {food!.new_food}</H3>
          <P dim>Day {switchDay} of 10 — mix the new food in gradually.</P>
          <View style={{ height: 8, backgroundColor: t.surface2, borderRadius: 4, marginTop: 8, overflow: 'hidden' }}>
            <View style={{
              height: 8, backgroundColor: t.accent, borderRadius: 4,
              width: `${Math.min(100, (switchDay! / 10) * 100)}%`,
            }} />
          </View>
          <P dim>
            {switchDay! <= 3
              ? 'Days 1–3: 75 % old food, 25 % new food.'
              : switchDay! <= 6
                ? 'Days 4–6: 50 % old, 50 % new.'
                : switchDay! <= 9
                  ? 'Days 7–9: 25 % old, 75 % new.'
                  : 'Day 10: 100 % new food. Watch for stomach upset.'}
          </P>
        </Card>
      )}

      <Card>
        <H3>Daily feeding</H3>
        {plan.ready ? (
          <>
            {plan.gramsPerDay ? (
              <P>Feed {activePet.name} about {plan.gramsPerDay} g a day — {plan.meals} meals of ~{plan.gramsPerMeal} g. Treats up to {plan.treatKcal} kcal.</P>
            ) : (
              <P>{activePet.name} needs about {plan.kcalPerDay} kcal a day. Add your food&rsquo;s energy (kcal/kg) below to turn this into grams.</P>
            )}
            <P dim>Fed so far today: {kcalToday} / {plan.kcalPerDay} kcal</P>
          </>
        ) : (
          <P dim>Add a current weight (Passport tab) and your food&rsquo;s energy below, and the daily portion is worked out for you.</P>
        )}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <Button title="Log meal" variant="primary" onPress={() => setLogOpen('meal')} />
          <Button title="Treat" onPress={() => setLogOpen('treat')} />
          <Button title={editFood ? 'Close' : 'Feeding details'} variant="ghost" onPress={() => (editFood ? setEditFood(false) : openEditFood())} />
        </View>

        {editFood && (
          <View style={{ marginTop: 10 }}>
            <Field label="Brand / recipe" value={brand} onChangeText={setBrand} />
            <Field label="Energy (kcal/kg — on the bag)" value={kcalKg} onChangeText={setKcalKg} keyboardType="number-pad" />
            <Field label="Goal weight (kg — ask your vet)" value={targetKg} onChangeText={setTargetKg} keyboardType="decimal-pad" />
            <Field
              label="Switching to a new food? (name)"
              value={newFoodName}
              onChangeText={setNewFoodName}
              placeholder="Leave blank if not switching"
            />
            <Button title="Save" variant="primary" onPress={saveFood} loading={saveFoodProfile.isPending} />
          </View>
        )}

        {logOpen && (
          <View style={{ marginTop: 10 }}>
            <H3>{logOpen === 'meal' ? 'Log a meal' : 'Log a treat'}</H3>
            <Field label="What" value={item} onChangeText={setItem} placeholder={logOpen === 'meal' ? 'morning kibble' : 'carrot stick'} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Field label="Grams" value={grams} onChangeText={setGrams} keyboardType="decimal-pad" /></View>
              <View style={{ flex: 1 }}><Field label="Calories" value={kcal} onChangeText={setKcal} keyboardType="number-pad" /></View>
            </View>
            <Field label="Fed by" value={fedBy} onChangeText={setFedBy} placeholder="you / partner / sitter" />
            <Button title="Save" variant="primary" onPress={saveMeal} loading={logMeal.isPending} />
          </View>
        )}
      </Card>

      <Card>
        <H3>Today&rsquo;s log</H3>
        {plan.ready && (
          <P dim>Meals {kcalToday - treatToday} kcal · treats {treatToday} / {plan.treatKcal} kcal{treatToday > (plan.treatKcal ?? 0) ? ' — over the treat limit' : ''}</P>
        )}
        {meals.map((m) => (
          <RowItem
            key={m.id}
            title={`${m.kind === 'treat' ? '🦴' : '🍽️'} ${m.item ?? m.kind}`}
            subtitle={`${m.grams ? `${m.grams} g` : ''}${m.fed_by ? ` · by ${m.fed_by}` : ''}`}
            right={<Chip label={`${m.kcal ?? 0} kcal`} tone={m.kind === 'treat' ? 'info' : 'muted'} />}
          />
        ))}
        {meals.length === 0 && <P dim>Nothing logged yet. Recording who fed what stops double-feeding in a household.</P>}
      </Card>

      <PremiumGate feature="Fresh-food delivery" isPremium={isPremium} onUpgrade={() => router.push('/(tabs)/more')}>
        <Card>
          <H3>Fresh food delivery</H3>
          <P dim>
            {plan.ready
              ? `Meals portioned for ${activePet.name} — about ${plan.kcalPerDay} kcal a day.`
              : 'Set up feeding details first so plans are portioned correctly.'}
          </P>
          {orders.length > 0 && (
            <View style={{ marginTop: 6 }}>
              {orders.map((o) => (
                <RowItem
                  key={o.id}
                  title={`${o.type === 'subscription' ? 'Subscription' : 'One-off'} · ${o.grams_per_day ?? '?'} g/day`}
                  subtitle={`${o.status} · ${o.currency} ${o.price_total ?? '—'}`}
                  right={<Chip label={o.status} tone={o.status === 'delivered' ? 'ok' : o.status === 'cancelled' ? 'muted' : 'soon'} />}
                  onPress={() => handleOrderAction(o)}
                />
              ))}
            </View>
          )}
          <View style={{ marginTop: 8, gap: 6 }}>
            {kitchens.map((k) => (
              <RowItem
                key={k.id}
                title={k.name}
                subtitle={`${k.city ?? ''} · ${k.delivery_promise ?? ''}`}
                right={<Chip label="View menu" tone="info" />}
                onPress={() => router.push(`/food/${k.id}`)}
              />
            ))}
            {kitchens.length === 0 && <P dim>No kitchens listed for your area yet.</P>}
          </View>
        </Card>
      </PremiumGate>

      <Disclaimer text="Portions are a starting point from a standard veterinary formula. Adjust to keep a visible waist and steady weight, and follow your vet's advice. Prescription diets override any general plan." />
    </Screen>
  );
}
