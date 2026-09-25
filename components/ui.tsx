import React from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput,
  TextInputProps, View, ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '../theme';

export function Screen({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: space.md, gap: space.md, paddingBottom: 40 }}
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
    <View style={[{ backgroundColor: t.surface, borderColor: t.line, borderWidth: 1, borderRadius: radius.md, padding: space.md }, style]}>
      {children}
    </View>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontSize: 22, fontWeight: '700', color: t.ink }}>{children}</Text>;
}
export function H3({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontSize: 16, fontWeight: '700', color: t.ink }}>{children}</Text>;
}
export function P({ children, dim }: { children: React.ReactNode; dim?: boolean }) {
  const t = useTheme();
  return <Text style={{ fontSize: 14, color: dim ? t.ink2 : t.ink, lineHeight: 20 }}>{children}</Text>;
}
export function Label({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', color: t.ink3 }}>
      {children}
    </Text>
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
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' }}>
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
    default: { backgroundColor: t.surface, borderColor: t.line, borderWidth: 1 },
    primary: { backgroundColor: t.primary, borderColor: t.primary, borderWidth: 1 },
    danger: { backgroundColor: t.crit, borderColor: t.crit, borderWidth: 1 },
    ghost: { backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 1 },
  };
  const fg =
    variant === 'primary' ? t.primaryInk : variant === 'danger' ? t.onCrit : t.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          borderRadius: radius.pill, paddingVertical: 11, paddingHorizontal: 16,
          alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        styles[variant],
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontWeight: '700', fontSize: 14 }}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  const t = useTheme();
  return (
    <View style={{ gap: 5, marginBottom: 11 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: t.ink2 }}>{label}</Text>
      <TextInput
        placeholderTextColor={t.ink3}
        style={{
          fontSize: 15, color: t.ink, backgroundColor: t.surface,
          borderColor: t.line, borderWidth: 1, borderRadius: radius.sm, padding: 11,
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
        paddingVertical: 13, borderTopColor: t.line, borderTopWidth: StyleSheet.hairlineWidth,
        opacity: pressed && onPress ? 0.6 : 1,
      })}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '600', color: t.ink, fontSize: 14 }}>{title}</Text>
        {!!subtitle && <Text style={{ color: t.ink2, fontSize: 12.5, marginTop: 1 }}>{subtitle}</Text>}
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
    <View style={{ backgroundColor: t.surface2, borderColor: t.line, borderWidth: 1, borderRadius: radius.sm, padding: 11 }}>
      <Text style={{ fontSize: 11.5, color: t.ink2, lineHeight: 17 }}>{text}</Text>
    </View>
  );
}
