import React from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput,
  TextInputProps, View, ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font, radius, space, useTheme } from '../theme';
import { useToastQueue } from '../lib/toast';
import { Sentry } from '../lib/sentry';

export function Screen({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.surface, borderRadius: radius.md, padding: space.lg,
          borderWidth: 1.5, borderColor: 'transparent',
          shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontSize: font.h2.fontSize, fontWeight: font.h2.fontWeight, letterSpacing: -0.3, color: t.ink }}>{children}</Text>;
}
export function H3({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontSize: font.h3.fontSize, fontWeight: font.h3.fontWeight, color: t.ink }}>{children}</Text>;
}
export function P({ children, dim }: { children: React.ReactNode; dim?: boolean }) {
  const t = useTheme();
  return <Text style={{ fontSize: font.body.fontSize, color: dim ? t.ink2 : t.ink, lineHeight: 23 }}>{children}</Text>;
}
export function Label({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Text style={{ fontSize: font.label.fontSize, fontWeight: font.label.fontWeight, letterSpacing: 0.8, textTransform: 'uppercase', color: t.ink3 }}>
      {children}
    </Text>
  );
}

export function StatTile({ value, label }: { value: string | number; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: t.ink }}>{value}</Text>
      <Text style={{ fontSize: 11.5, color: t.ink2 }}>{label}</Text>
    </View>
  );
}

type Tone = 'ok' | 'soon' | 'over' | 'info' | 'muted';
export function Chip({ label, tone = 'muted' }: { label: string; tone?: Tone }) {
  const t = useTheme();
  const map: Record<Tone, [string, string]> = {
    ok: [t.goodSoft, t.good],
    soon: [t.warnSoft, t.warn],
    over: [t.critSoft, t.crit],
    info: [t.primarySoft, t.primary],
    muted: [t.surface2, t.ink2],
  };
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text style={{ color: fg, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function Button({
  title, onPress, variant = 'default', disabled, loading,
}: {
  title: string; onPress: () => void;
  variant?: 'default' | 'primary' | 'danger' | 'ghost';
  disabled?: boolean; loading?: boolean;
}) {
  const t = useTheme();
  const styles: Record<string, ViewStyle> = {
    default: { backgroundColor: t.surface2 },
    primary: { backgroundColor: t.primary },
    danger: { backgroundColor: t.crit },
    ghost: { backgroundColor: 'transparent' },
  };
  const fg =
    variant === 'primary' ? t.primaryInk : variant === 'danger' ? t.onCrit : variant === 'ghost' ? t.primary : t.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: 18,
          alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
        styles[variant],
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontWeight: '700', fontSize: 14.5 }}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  const t = useTheme();
  return (
    <View style={{ gap: 6, marginBottom: space.sm }}>
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: t.ink2 }}>{label}</Text>
      <TextInput
        placeholderTextColor={t.ink3}
        style={{
          fontSize: 15, color: t.ink, backgroundColor: t.surface2,
          borderRadius: radius.sm, padding: 13,
        }}
        {...props}
      />
    </View>
  );
}

export function RowItem({
  title, subtitle, right, onPress,
}: {
  title: string; subtitle?: string; right?: React.ReactNode; onPress?: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: 'row', gap: 12, alignItems: 'center',
        paddingVertical: 15, borderTopColor: t.line, borderTopWidth: StyleSheet.hairlineWidth,
        opacity: pressed && onPress ? 0.6 : 1,
      })}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '600', color: t.ink, fontSize: 14.5 }}>{title}</Text>
        {!!subtitle && <Text style={{ color: t.ink2, fontSize: 13, marginTop: 2 }}>{subtitle}</Text>}
      </View>
      {right}
    </Pressable>
  );
}

export function Loading() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
      <ActivityIndicator color={t.primary} />
    </View>
  );
}

export function Disclaimer({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.surface2, borderRadius: radius.sm, padding: 13 }}>
      <Text style={{ fontSize: 11.5, color: t.ink2, lineHeight: 17 }}>{text}</Text>
    </View>
  );
}

/** Shows `children` when premium, otherwise a Card-style upsell in its place. */
export function PremiumGate({
  feature, isPremium, onUpgrade, children,
}: {
  feature: string; isPremium: boolean; onUpgrade: () => void; children: React.ReactNode;
}) {
  const t = useTheme();
  if (isPremium) return <>{children}</>;
  return (
    <Card style={{ borderColor: t.accent }}>
      <H3>Premium feature</H3>
      <P dim>{feature} is part of Pug Passport Premium.</P>
      <View style={{ marginTop: 10 }}>
        <Button title="See Premium" variant="primary" onPress={onUpgrade} />
      </View>
    </Card>
  );
}

/** Renders queued toasts as a floating overlay — mount once near the app root. */
export function ToastHost() {
  const queue = useToastQueue();
  const t = useTheme();
  if (queue.length === 0) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 90,
        alignItems: 'center', gap: 8, paddingHorizontal: space.lg,
      }}
    >
      {queue.map((toast) => (
        <View
          key={toast.id}
          style={{
            backgroundColor: toast.tone === 'error' ? t.crit : t.ink,
            borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 16,
            maxWidth: 440, width: '100%',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '600' }}>{toast.message}</Text>
        </View>
      ))}
    </View>
  );
}

interface ErrorBoundaryState {
  error: Error | null;
}

/** Catches render-time crashes so one broken screen doesn't blank the whole app. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    Sentry.captureException(error, { contexts: { react: { componentStack: info.componentStack } } });
  }

  render() {
    if (this.state.error) {
      return <ErrorFallback error={this.state.error} onRetry={() => this.setState({ error: null })} />;
    }
    return this.props.children;
  }
}

function ErrorFallback({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg, gap: space.md, backgroundColor: t.bg }}>
      <H2>Something went wrong</H2>
      <P dim>{error.message}</P>
      <Button title="Try again" variant="primary" onPress={onRetry} />
    </View>
  );
}
