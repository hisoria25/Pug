import { useColorScheme } from 'react-native';

// Palette ported from the Pug Passport web prototype: warm Gulf sand,
// pug-fawn accent, deep Gulf-water teal as the primary action colour.
const light = {
  bg: '#FBF8F3',
  surface: '#FFFFFF',
  surface2: '#F5EFE4',
  ink: '#2A2320',
  ink2: '#6C5E53',
  ink3: '#93857A',
  line: '#E8DFCF',
  primary: '#1F5C63',
  primaryInk: '#FFFFFF',
  primarySoft: '#DCEBEC',
  accent: '#C1803F',
  accentSoft: '#F3E4D2',
  good: '#3E7C4A',
  goodSoft: '#E1EFE1',
  warn: '#A9711F',
  warnSoft: '#F6E8CF',
  crit: '#B23B3B',
  critSoft: '#F6DEDB',
  onCrit: '#FFFFFF',
};

const dark: typeof light = {
  bg: '#17130F',
  surface: '#221D18',
  surface2: '#2B2520',
  ink: '#F3ECE1',
  ink2: '#B7A896',
  ink3: '#8A7C6D',
  line: '#3A322A',
  primary: '#54B9C3',
  primaryInk: '#08282B',
  primarySoft: '#1C3B3D',
  accent: '#DBA062',
  accentSoft: '#3A2C1D',
  good: '#71B57E',
  goodSoft: '#22331F',
  warn: '#D79C55',
  warnSoft: '#3A2E1A',
  crit: '#E58080',
  critSoft: '#3C2321',
  onCrit: '#2A1210',
};

export type Palette = typeof light;

export const radius = { sm: 10, md: 15, pill: 999 };
export const space = { xs: 6, sm: 10, md: 14, lg: 18, xl: 24 };
export const font = {
  h1: { fontSize: 24, fontWeight: '700' as const },
  h2: { fontSize: 19, fontWeight: '700' as const },
  h3: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  label: { fontSize: 12, fontWeight: '600' as const },
  mono: { fontFamily: 'monospace' as const },
};

export function useTheme(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
