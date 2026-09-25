import { useColorScheme } from 'react-native';

// Airy / premium palette: one confident deep-teal accent, quieter
// neutrals, shadows instead of borders for separation.
const light = {
  bg: '#F7F6F4',
  surface: '#FFFFFF',
  surface2: '#EFEDE9',
  ink: '#171512',
  ink2: '#5C574F',
  ink3: '#938D83',
  line: '#EAE7E1',
  primary: '#123F44',
  primaryInk: '#FFFFFF',
  primarySoft: '#DCE8E9',
  accent: '#AD6A2E',
  accentSoft: '#F0E1CD',
  good: '#2F6E3B',
  goodSoft: '#E3EEE4',
  warn: '#95641B',
  warnSoft: '#F2E6CE',
  crit: '#A23434',
  critSoft: '#F3DEDB',
  onCrit: '#FFFFFF',
};

const dark: typeof light = {
  bg: '#121110',
  surface: '#1C1A18',
  surface2: '#242220',
  ink: '#F3F1EE',
  ink2: '#B8B2A8',
  ink3: '#867F74',
  line: '#312E2A',
  primary: '#5FB8BE',
  primaryInk: '#08282B',
  primarySoft: '#1C3B3D',
  accent: '#DBA062',
  accentSoft: '#3A2C1D',
  good: '#78BF83',
  goodSoft: '#22331F',
  warn: '#D79C55',
  warnSoft: '#3A2E1A',
  crit: '#E58080',
  critSoft: '#3C2321',
  onCrit: '#2A1210',
};

export type Palette = typeof light;

export const radius = { sm: 12, md: 20, pill: 999 };
export const space = { xs: 8, sm: 12, md: 18, lg: 24, xl: 32 };
export const font = {
  h1: { fontSize: 28, fontWeight: '800' as const },
  h2: { fontSize: 25, fontWeight: '800' as const },
  h3: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15.5, fontWeight: '400' as const },
  label: { fontSize: 11.5, fontWeight: '700' as const },
  mono: { fontFamily: 'monospace' as const },
};

export function useTheme(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
