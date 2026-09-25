import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { devAutoLogin } from './devAutoLogin';

const DEV_AUTOLOGIN = process.env.EXPO_PUBLIC_DEV_AUTOLOGIN === 'true';

function timeout(ms: number): Promise<'timeout'> {
  return new Promise((resolve) => setTimeout(() => resolve('timeout'), ms));
}

interface AuthState {
  session: Session | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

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
        options: { data: { full_name: fullName, role: 'owner' } },
      });
      if (error) throw error;
    },
    signOut: async () => {
      await supabase.auth.signOut();
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}
