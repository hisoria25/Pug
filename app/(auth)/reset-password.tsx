import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { Button, Field, H2, Loading, P, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase';

/**
 * Opened via the deep link in the password-reset email (see
 * lib/auth.tsx#sendPasswordReset). Supabase puts the one-time tokens in the
 * URL fragment (after #), the same implicit-flow shape it uses on web —
 * detectSessionInUrl is off for this app (see lib/supabase.ts), so they're
 * parsed and exchanged for a session by hand here instead.
 */
export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const router = useRouter();
  const url = Linking.useURL();
  const [checking, setChecking] = useState(true);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!url) return;
    const fragment = url.split('#')[1];
    const params = new URLSearchParams(fragment ?? '');
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');

    if (!access_token || !refresh_token) {
      setLinkError('This reset link is invalid or has expired. Request a new one.');
      setChecking(false);
      return;
    }
    supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => {
      setLinkError(error ? error.message : null);
      setChecking(false);
    });
  }, [url]);

  async function save() {
    if (password.length < 6) return Alert.alert('Use at least 6 characters.');
    if (password !== confirm) return Alert.alert("Passwords don't match.");
    setBusy(true);
    try {
      await updatePassword(password);
      Alert.alert('Password updated', "You're all set.");
      router.replace('/');
    } catch (e: any) {
      Alert.alert('Could not update password', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  if (checking) return <Loading />;

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 40, marginBottom: 20 }}>
        <H2>Set a new password</H2>
        <P dim>{linkError ?? 'Choose a new password for your account.'}</P>
      </View>

      {linkError ? (
        <Button title="Request a new link" onPress={() => router.replace('/(auth)/forgot-password')} />
      ) : (
        <>
          <Field
            label="New password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password-new"
          />
          <Field
            label="Confirm password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoComplete="password-new"
          />
          <Button title="Save password" variant="primary" onPress={save} loading={busy} />
        </>
      )}
    </Screen>
  );
}
