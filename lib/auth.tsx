import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabase';
import { devAutoLogin } from './devAutoLogin';

WebBrowser.maybeCompleteAuthSession();

const DEV_AUTOLOGIN = process.env.EXPO_PUBLIC_DEV_AUTOLOGIN === 'true';

function timeout(ms: number): Promise<'timeout'> {
  return new Promise((resolve) => setTimeout(() => resolve('timeout'), ms));
}

/**
 * Shared by (auth)/reset-password and (auth)/confirm-email: Supabase puts
 * the one-time tokens from an auth email link in the URL fragment (the same
 * implicit-flow shape it uses on web). detectSessionInUrl is off for this
 * RN app (see lib/supabase.ts), so they're exchanged for a session by hand.
 * Returns an error message, or null on success.
 */
export async function exchangeAuthLinkTokens(url: string): Promise<string | null> {
  const fragment = url.split('#')[1];
  const params = new URLSearchParams(fragment ?? '');
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) {
    return 'This link is invalid or has expired. Request a new one.';
  }
  const { error } = await supabase.auth.setSession({ access_token, refresh_token });
  return error ? error.message : null;
}

interface AuthState {
  session: Session | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  /** false until Google sign-in has real client IDs configured (EXPO_PUBLIC_GOOGLE_*_CLIENT_ID). */
  googleSignInReady: boolean;
  signInWithGoogle: () => Promise<void>;
  /** Emails a recovery link that deep-links back into (auth)/reset-password. */
  sendPasswordReset: (email: string) => Promise<void>;
  /** Call once a recovery-link session is active (see (auth)/reset-password). */
  updatePassword: (newPassword: string) => Promise<void>;
}

const Ctx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // useAuthRequest throws synchronously if the client ID required for the
  // *current* platform is missing (crashing the whole app, not just this
  // feature) — fall back to harmless placeholders so the hook never throws,
  // and gate real availability on the actual env vars via googleSignInReady.
  const googleConfigured = !!(
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ||
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
  );
  const [googleRequest, googleResponse, promptGoogleAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || 'not-configured.apps.googleusercontent.com',
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || 'not-configured.apps.googleusercontent.com',
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || 'not-configured.apps.googleusercontent.com',
  });

  useEffect(() => {
    if (googleResponse?.type === 'success' && googleResponse.params.id_token) {
      supabase.auth.signInWithIdToken({ provider: 'google', token: googleResponse.params.id_token });
    }
  }, [googleResponse]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Guard every network call here with a timeout: if Supabase is
      // unreachable (paused project, no internet, etc.) the app must still
      // fall through to the sign-in screen instead of spinning forever.
      const initial = await Promise.race([supabase.auth.getSession(), timeout(8000)]);
      const initialSession = initial === 'timeout' ? null : initial.data.session;

      if (!initialSession && DEV_AUTOLOGIN) {
        await Promise.race([devAutoLogin(), timeout(8000)]);
        const after = await Promise.race([supabase.auth.getSession(), timeout(5000)]);
        if (!cancelled) setSession(after === 'timeout' ? null : after.data.session);
      } else if (!cancelled) {
        setSession(initialSession);
      }
      if (!cancelled) setLoading(false);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value: AuthState = {
    session,
    loading,
    signInWithPassword: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    signUp: async (email, password, fullName) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, role: 'owner' },
          emailRedirectTo: Linking.createURL('/confirm-email'),
        },
      });
      if (error) throw error;
    },
    signOut: async () => {
      await supabase.auth.signOut();
    },
    signInWithApple: async () => {
      if (Platform.OS !== 'ios') return;
      try {
        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });
        if (!credential.identityToken) throw new Error('Apple did not return an identity token.');
        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'apple',
          token: credential.identityToken,
        });
        if (error) throw error;
      } catch (e: any) {
        if (e?.code === 'ERR_REQUEST_CANCELED') return; // user dismissed the sheet
        throw e;
      }
    },
    googleSignInReady: googleConfigured && !!googleRequest,
    signInWithGoogle: async () => {
      await promptGoogleAsync();
    },
    sendPasswordReset: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: Linking.createURL('/reset-password'),
      });
      if (error) throw error;
    },
    updatePassword: async (newPassword) => {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}
