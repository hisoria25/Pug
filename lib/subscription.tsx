import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesOffering, type PurchasesPackage } from 'react-native-purchases';
import { useAuth } from './auth';

const ENTITLEMENT_ID = 'premium';
const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;

// RevenueCat has no web SDK and this app has no web purchase flow — and,
// same lesson as Google sign-in, never call into a native-only SDK without
// checking real config first. Configured only on iOS/Android with a real key.
const API_KEY = Platform.OS === 'ios' ? IOS_KEY : Platform.OS === 'android' ? ANDROID_KEY : undefined;
const CONFIGURED = !!API_KEY;

interface SubscriptionState {
  isPremium: boolean;
  loading: boolean;
  offering: PurchasesOffering | null;
  purchasePackage: (pkg: PurchasesPackage) => Promise<void>;
  restorePurchases: () => Promise<void>;
}

const Ctx = createContext<SubscriptionState | undefined>(undefined);

function hasPremium(info: CustomerInfo | null): boolean {
  return !!info?.entitlements.active[ENTITLEMENT_ID];
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [ready, setReady] = useState(!CONFIGURED);

  // One-time SDK configuration.
  useEffect(() => {
    if (!CONFIGURED) return;
    Purchases.configure({ apiKey: API_KEY! });
    const listener = (info: CustomerInfo) => setCustomerInfo(info);
    Purchases.addCustomerInfoUpdateListener(listener);
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, []);

  // Identify the RevenueCat user as the Supabase auth user, so the
  // webhook's app_user_id lines up with subscriptions.owner_id.
  useEffect(() => {
    if (!CONFIGURED) return;
    (async () => {
      try {
        if (session?.user.id) {
          const { customerInfo: info } = await Purchases.logIn(session.user.id);
          setCustomerInfo(info);
        } else {
          await Purchases.logOut();
          setCustomerInfo(null);
        }
      } finally {
        setReady(true);
      }
    })();
  }, [session?.user.id]);

  useEffect(() => {
    if (!CONFIGURED) return;
    Purchases.getOfferings()
      .then((o) => setOffering(o.current))
      .catch(() => {});
  }, []);

  const value: SubscriptionState = {
    isPremium: hasPremium(customerInfo),
    loading: !ready,
    offering,
    purchasePackage: async (pkg) => {
      const { customerInfo: info } = await Purchases.purchasePackage(pkg);
      setCustomerInfo(info);
    },
    restorePurchases: async () => {
      const info = await Purchases.restorePurchases();
      setCustomerInfo(info);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSubscription() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSubscription must be used inside <SubscriptionProvider>');
  return v;
}
