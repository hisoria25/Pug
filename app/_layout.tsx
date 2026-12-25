import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../lib/auth';
import { PetProvider } from '../lib/pet';
import { Sentry } from '../lib/sentry';
import { SubscriptionProvider } from '../lib/subscription';
import { ToastProvider } from '../lib/toast';
import { QueryProvider } from '../lib/queryClient';
import { ErrorBoundary, ToastHost } from '../components/ui';

function RootLayout() {
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <QueryProvider>
          <AuthProvider>
            <SubscriptionProvider>
              <PetProvider>
                <ErrorBoundary>
                  <StatusBar style="auto" />
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="(auth)" />
                    <Stack.Screen name="(onboarding)" />
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="food/[kitchenId]" options={{ headerShown: true, title: 'Menu', presentation: 'card' }} />
                    <Stack.Screen name="appointments/index" options={{ headerShown: true, title: 'Appointments' }} />
                    <Stack.Screen name="appointments/book" options={{ headerShown: true, title: 'Book an appointment', presentation: 'modal' }} />
                    <Stack.Screen name="appointments/[id]" options={{ headerShown: true, title: 'Appointment' }} />
                  </Stack>
                  <ToastHost />
                </ErrorBoundary>
              </PetProvider>
            </SubscriptionProvider>
          </AuthProvider>
        </QueryProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}

// Sentry.wrap is a no-op when EXPO_PUBLIC_SENTRY_DSN isn't set (lib/sentry.ts
// never calls Sentry.init) — safe to apply unconditionally.
export default Sentry.wrap(RootLayout);
