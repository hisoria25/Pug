import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, Card, Chip, Disclaimer, H2, H3, Loading, P, PremiumGate, RowItem, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { usePets } from '../../lib/pet';
import { useSubscription } from '../../lib/subscription';
import { getMyProfile } from '../../lib/queries';
import { ageMonths } from '../../lib/feeding';
import type { Profile } from '../../lib/types';
import type { PurchasesPackage } from 'react-native-purchases';

export default function More() {
  const { signOut } = useAuth();
  const { pets, activePet, setActivePet } = usePets();
  const { isPremium, offering, purchasePackage, restorePurchases } = useSubscription();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useFocusEffect(useCallback(() => { getMyProfile().then(setProfile); }, []));

  if (!activePet) return <Loading />;

  async function handlePurchase(pkg: PurchasesPackage) {
    setPurchasing(pkg.identifier);
    try {
      await purchasePackage(pkg);
    } catch (e: any) {
      if (!e?.userCancelled) Alert.alert('Purchase failed', e?.message ?? String(e));
    } finally {
      setPurchasing(null);
    }
  }

  return (
    <Screen>
      <H2>More</H2>

      <Card>
        <H3>Premium</H3>
        {isPremium ? (
          <P dim>
            You have Premium — thank you! Document scans, the vet finder &amp; clinic linking,
            and fresh-food delivery are all unlocked.
          </P>
        ) : (
          <>
            <P dim>
              Free: 1 pug, vaccination list, feeding calculator, reminders, and all heat &amp; food safety guidance — that stays free for everyone. Premium adds document scans, the vet finder &amp; clinic linking, and fresh-food delivery.
            </P>
            {offering ? (
              <View style={{ marginTop: 10, gap: 8 }}>
                {offering.availablePackages.map((pkg) => (
                  <Button
                    key={pkg.identifier}
                    title={`${pkg.product.title} — ${pkg.product.priceString}`}
                    variant="primary"
                    onPress={() => handlePurchase(pkg)}
                    loading={purchasing === pkg.identifier}
                  />
                ))}
                <Button title="Restore purchases" variant="ghost" onPress={() => restorePurchases().catch(() => {})} />
              </View>
            ) : (
              <P dim>Planned: about AED 24.99 / month or AED 199 / year, 7-day free trial, billed through the App Store and Google Play (via RevenueCat). Not live yet.</P>
            )}
          </>
        )}
      </Card>

      <Card>
        <H3>Documents</H3>
        <P dim>Vaccination booklet scans, health certificates, import permits, insurance policies and licences.</P>
        <View style={{ marginTop: 10 }}>
          <Button title="Open document vault" variant="primary" onPress={() => router.push('/documents')} />
        </View>
      </Card>

      <Card>
        <H3>Your pugs</H3>
        {pets.map((p) => {
          const m = ageMonths(p.dob);
          return (
            <RowItem
              key={p.id}
              title={p.name}
              subtitle={m == null ? 'age not set' : `${Math.floor(m / 12)} yr ${m % 12} mo`}
              right={p.id === activePet.id ? <Chip label="active" tone="info" /> : <Button title="Switch" onPress={() => setActivePet(p.id)} />}
            />
          );
        })}
        <View style={{ marginTop: 10 }}>
          <PremiumGate
            feature="A second (or third) pug"
            isPremium={isPremium}
            onUpgrade={() => Alert.alert('Upgrade to Premium', 'See the Premium card above to add another pug.')}
          >
            <Button title="+ Add another pug" onPress={() => router.push('/pet/add')} />
          </PremiumGate>
        </View>
      </Card>

      <Card>
        <H3>Account</H3>
        <P dim>{profile?.full_name ?? '—'}</P>
        <P dim>{profile?.city ? `City: ${profile.city}` : 'City not set'}</P>
        <View style={{ marginTop: 10 }}>
          <Button title="Sign out" variant="ghost" onPress={() => Alert.alert('Sign out?', '', [{ text: 'Cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => signOut().then(() => router.replace('/')) }])} />
        </View>
      </Card>

      <Card>
        <H3>Credits</H3>
        <P dim>
          Health guidance in this app was compiled from standard veterinary references and reviewed by licensed vets in the region. For specific concerns, always consult your own vet.
        </P>
        <P dim>Vet reviewers: (pending — contact us if you are a licensed vet in the Gulf or Egypt)</P>
      </Card>

      <Disclaimer text="Pug Passport is a personal record-keeping and education tool. It does not diagnose, treat or give veterinary advice. Confirm vaccination schedules, licensing and import rules with your vet and local authority. In an emergency, contact a vet immediately." />
    </Screen>
  );
}
