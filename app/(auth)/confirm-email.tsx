import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { Button, H2, Loading, P, Screen } from '../../components/ui';
import { exchangeAuthLinkTokens } from '../../lib/auth';

/**
 * Opened via the deep link in the sign-up confirmation email (see
 * lib/auth.tsx#signUp's emailRedirectTo). Confirming the email also signs
 * the user in — same token-exchange as (auth)/reset-password, just
 * dropping straight into the app afterwards instead of asking for input.
 */
export default function ConfirmEmail() {
  const router = useRouter();
  const url = Linking.useURL();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    exchangeAuthLinkTokens(url).then((err) => {
      if (err) setError(err);
      else router.replace('/');
    });
  }, [url]);

  if (!error) return <Loading />;

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 40, marginBottom: 20 }}>
        <H2>Couldn&rsquo;t confirm your email</H2>
        <P dim>{error}</P>
      </View>
      <Button title="Back to sign in" onPress={() => router.replace('/(auth)/sign-in')} />
    </Screen>
  );
}
