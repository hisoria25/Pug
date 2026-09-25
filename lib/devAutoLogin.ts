import { supabase } from './supabase';

const EMAIL = process.env.EXPO_PUBLIC_DEV_EMAIL ?? 'dev.tester@pugpassport.local';
const PASSWORD = process.env.EXPO_PUBLIC_DEV_PASSWORD ?? 'devpass123!';

/**
 * TEMPORARY: signs in (or creates, on first run) a fixed local account so the
 * sign-in screen can be skipped while the app is still being built.
 * To bring the sign-in screen back: delete this file, remove the one call to
 * it in lib/auth.tsx, and unset EXPO_PUBLIC_DEV_AUTOLOGIN in .env.
 */
export async function devAutoLogin() {
  const { error } = await supabase.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
  if (!error) return;

  const { error: signUpError } = await supabase.auth.signUp({
    email: EMAIL,
    password: PASSWORD,
    options: { data: { full_name: 'Dev Tester', role: 'owner' } },
  });
  if (signUpError) {
    console.warn(
      '[dev-autologin] could not create dev account (' + signUpError.message + '). ' +
        'If this says the account already exists but sign-in still fails above, it is stuck ' +
        'unconfirmed — delete it in Supabase (Authentication > Users) and reload, or set a new ' +
        'EXPO_PUBLIC_DEV_EMAIL in .env.',
    );
    return;
  }
  const { error: retryError } = await supabase.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
  if (retryError) {
    console.warn(
      '[dev-autologin] signed up but could not sign in — check "Confirm email" is OFF in ' +
        'Supabase (Authentication > Providers > Email):',
      retryError.message,
    );
  }
}
