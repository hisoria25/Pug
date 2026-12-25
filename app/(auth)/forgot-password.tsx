import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Field, H2, P, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit() {
    if (!email.trim()) return Alert.alert('Enter the email you signed up with.');
    setBusy(true);
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (e: any) {
      Alert.alert('Could not send reset link', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 40, marginBottom: 20 }}>
        <H2>Reset your password</H2>
        <P dim>
          {sent
            ? `If an account exists for ${email.trim()}, a reset link is on its way. Open it on this device to set a new password.`
            : "Enter your account's email and we'll send a link to set a new password."}
        </P>
      </View>

      {!sent && (
        <>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <Button title="Send reset link" variant="primary" onPress={submit} loading={busy} />
        </>
      )}

      <View style={{ marginTop: 10 }}>
        <Button title="Back to sign in" variant="ghost" onPress={() => router.replace('/(auth)/sign-in')} />
      </View>
    </Screen>
  );
}
