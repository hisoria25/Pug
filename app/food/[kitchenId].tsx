import { useCallback, useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Button, Card, Chip, Disclaimer, H2, H3, Loading, P, RowItem, Screen,
} from '../../components/ui';
import { usePets } from '../../lib/pet';
import {
  getFoodProfile, listKitchens, listMenu, listWeights, placeOrder,
} from '../../lib/queries';
import { feedPlan, portionForRecipe } from '../../lib/feeding';
import type { Kitchen, MenuItem } from '../../lib/types';

export default function KitchenMenu() {
  const { kitchenId } = useLocalSearchParams<{ kitchenId: string }>();
  const { activePet } = usePets();
  const router = useRouter();
  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [kcalPerDay, setKcalPerDay] = useState<number | null>(null);
  const [placing, setPlacing] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        if (!activePet || !kitchenId) return;
        const [all, m, food, w] = await Promise.all([
          listKitchens(),
          listMenu(kitchenId),
          getFoodProfile(activePet.id),
          listWeights(activePet.id),
        ]);
        setKitchen(all.find((k) => k.id === kitchenId) ?? null);
        setMenu(m);
        const plan = feedPlan(activePet, food, w[0]?.kg ?? null);
        setKcalPerDay(plan.ready ? plan.kcalPerDay! : null);
      })();
    }, [activePet, kitchenId]),
  );

  if (!kitchen || !activePet) return <Loading />;

  async function order(mi: MenuItem, type: 'one_off' | 'subscription') {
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
    try {
      await placeOrder({
        petId: activePet!.id, kitchenId: kitchen!.id, menuItemId: mi.id,
        gramsPerDay, priceTotal, type,
        cadence: type === 'subscription' ? 'weekly' : null,
        deliveryArea: '', packs, gramsEach, unitPrice: +unitPrice.toFixed(2),
        currency: kitchen!.currency,
      });
      Alert.alert(
        'Order placed',
        `${mi.name} · ${gramsPerDay} g/day · ${packs} packs · about ${kitchen!.currency} ${priceTotal}. The kitchen will confirm.`,
        [{ text: 'Done', onPress: () => router.back() }],
      );
    } catch (e: any) {
      Alert.alert('Could not place order', e.message ?? String(e));
    } finally {
      setPlacing(null);
    }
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
