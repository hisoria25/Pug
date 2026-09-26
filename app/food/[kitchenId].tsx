import { useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Button, Card, Chip, Disclaimer, H2, H3, Loading, P, RowItem, Screen,
} from '../../components/ui';
import { usePets } from '../../lib/pet';
import { useFoodProfile } from '../../lib/hooks/useFoodProfile';
import { useWeights } from '../../lib/hooks/useWeights';
import { useKitchens, useMenu, usePlaceOrder } from '../../lib/hooks/useKitchens';
import { feedPlan, portionForRecipe } from '../../lib/feeding';
import type { MenuItem } from '../../lib/types';

export default function KitchenMenu() {
  const { kitchenId } = useLocalSearchParams<{ kitchenId: string }>();
  const { activePet } = usePets();
  const router = useRouter();
  const [placing, setPlacing] = useState<string | null>(null);

  const { data: kitchens = [] } = useKitchens();
  const kitchen = kitchens.find((k) => k.id === kitchenId) ?? null;
  const { data: menu = [] } = useMenu(kitchenId);
  const { data: food } = useFoodProfile(activePet?.id);
  const { data: weights = [] } = useWeights(activePet?.id);
  const placeOrder = usePlaceOrder(activePet?.id);

  if (!kitchen || !activePet) return <Loading />;
  const plan = feedPlan(activePet, food, weights[0]?.kg ?? null);
  const kcalPerDay = plan.ready ? plan.kcalPerDay! : null;

  function order(mi: MenuItem, type: 'one_off' | 'subscription') {
    if (!activePet || !kitchen) return;
    if (!kcalPerDay) {
      Alert.alert(
        'Set up feeding first',
        'Add a weight and your food details so the order is portioned for your dog.',
        [{ text: 'OK', onPress: () => router.push('/(tabs)/food') }],
      );
      return;
    }
    if (!mi.kcal_per_kg || !mi.price_per_100g) return Alert.alert('This recipe is missing its calories or price.');
    const gramsPerDay = portionForRecipe(kcalPerDay, mi.kcal_per_kg);
    const packs = 7;
    const gramsEach = gramsPerDay;
    const unitPrice = (gramsEach / 100) * mi.price_per_100g;
    const priceTotal = +(unitPrice * packs).toFixed(2);
    setPlacing(mi.id);
    placeOrder.mutate(
      {
        petId: activePet.id, kitchenId: kitchen.id, menuItemId: mi.id,
        gramsPerDay, priceTotal, type,
        cadence: type === 'subscription' ? 'weekly' : null,
        deliveryArea: '', packs, gramsEach, unitPrice: +unitPrice.toFixed(2),
        currency: kitchen.currency,
      },
      {
        onSuccess: () => {
          setPlacing(null);
          Alert.alert(
            'Order placed',
            `${mi.name} · ${gramsPerDay} g/day · ${packs} packs · about ${kitchen.currency} ${priceTotal}. The kitchen will confirm.`,
            [{ text: 'Done', onPress: () => router.back() }],
          );
        },
        onError: () => setPlacing(null),
      },
    );
  }

  return (
    <Screen>
      <H2>{kitchen.name}</H2>
      <P dim>{kitchen.city} · {kitchen.delivery_promise}</P>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        {kitchen.badges?.map((b) => <Chip key={b} label={b} tone="info" />)}
      </View>

      {menu.map((mi) => {
        const grams = kcalPerDay && mi.kcal_per_kg ? portionForRecipe(kcalPerDay, mi.kcal_per_kg) : null;
        const perDay = grams && mi.price_per_100g ? (grams / 100) * mi.price_per_100g : null;
        return (
          <Card key={mi.id}>
            <H3>{mi.name}</H3>
            {!!mi.description && <P dim>{mi.description}</P>}
            <View style={{ marginTop: 6, gap: 2 }}>
              <P dim>{mi.protein ?? '—'} · {mi.kcal_per_kg ?? '?'} kcal/kg{mi.allergens && mi.allergens !== '—' ? ` · contains ${mi.allergens}` : ''}</P>
              {grams && <P dim>{activePet.name}: ~{grams} g/day{perDay ? ` · about ${kitchen.currency} ${perDay.toFixed(0)}/day` : ''}</P>}
              {!!mi.contact_note && <P dim>Contact: {mi.contact_note}</P>}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <Button title="Order once" onPress={() => order(mi, 'one_off')} loading={placing === mi.id} />
              <Button title="Start weekly plan" variant="primary" onPress={() => order(mi, 'subscription')} loading={placing === mi.id} />
              {!!mi.contact_note && (
                <Button
                  title="Message kitchen"
                  variant="ghost"
                  onPress={() => {
                    const digits = (mi.contact_note || '').replace(/[^\d+]/g, '');
                    Linking.openURL(digits ? `https://wa.me/${digits.replace('+', '')}` : `tel:`);
                  }}
                />
              )}
            </View>
          </Card>
        );
      })}
      {menu.length === 0 && <P dim>This kitchen has no active recipes right now.</P>}

      <Disclaimer text="Prices and portions are estimates from the recipe's stated energy. The kitchen confirms the final order, delivery day and price." />
    </Screen>
  );
}
