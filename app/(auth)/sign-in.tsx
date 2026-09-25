import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Field, H2, P, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { usePets } from '../../lib/pet';

export default function SignIn() {
  const { signInWithPassword, signUp } = useAuth();
  const { refresh } = usePets();
  const router = useRouter();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email || !password) return Alert.alert('Enter your email and a password.');
    setBusy(true);
    try {
      if (mode === 'in') {
        await signInWithPassword(email.trim(), password);
      } else {
        await signUp(email.trim(), password, name.trim());
        Alert.alert(
          'Account created',
          'If email confirmation is on in your Supabase project, confirm the link first, then sign in.',
        );
        setMode('in');
        return;
      }
      await refresh();
      router.replace('/');
    } catch (e: any) {
      Alert.alert('Could not continue', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 40, marginBottom: 10 }}>
        <H2>Pug Passport</H2>
        <P dim>Your pug&rsquo;s whole health story, in one place.</P>
      </View>

      {mode === 'up' && (
        <Field label="Your name" value={name} onChangeText={setName} autoCapitalize="words" />
      )}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
      />

      <View style={{ gap: 10, marginTop: 8 }}>
        <Button
          title={mode === 'in' ? 'Sign in' : 'Create account'}
          variant="primary"
          onPress={submit}
          loading={busy}
        />
        <Button
          title={mode === 'in' ? 'New here? Create an account' : 'I already have an account'}
          variant="ghost"
          onPress={() => setMode(mode === 'in' ? 'up' : 'in')}
        />
      </View>
    </Screen>
  );
}
