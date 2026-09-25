import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../lib/auth';
import { PetProvider } from '../lib/pet';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PetProvider>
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
        </PetProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
