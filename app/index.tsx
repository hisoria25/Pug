import { Redirect } from 'expo-router';
import { useAuth } from '../lib/auth';
import { usePets } from '../lib/pet';
import { Loading } from '../components/ui';

export default function Index() {
  const { session, loading: authLoading } = useAuth();
  const { pets, loading: petsLoading } = usePets();

  if (authLoading) return <Loading />;
  if (!session) return <Redirect href="/(auth)/sign-in" />;
  if (petsLoading) return <Loading />;
  if (pets.length === 0) return <Redirect href="/(onboarding)" />;
  return <Redirect href="/(tabs)" />;
}
