import * as Sentry from '@sentry/react-native';

const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

/** No-op (and no network calls) until EXPO_PUBLIC_SENTRY_DSN is set — same
 * pattern as RevenueCat's key check in lib/subscription.tsx. */
export const sentryEnabled = !!DSN;

if (sentryEnabled) {
  Sentry.init({
    dsn: DSN,
    tracesSampleRate: 0.2,
    enableNativeCrashHandling: true,
  });
}

export { Sentry };
