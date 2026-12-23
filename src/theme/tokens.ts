/**
 * Design tokens from docs/02-design/HomeMate-UI-UX-Brand-v1.0.md (section 2), in the backend repository.
 * Semantic status colours are implementation proposals; always pair them with text or an icon.
 */
export const palette = {
  primary: '#146B53',
  mint: '#B8E8CB',
  darkText: '#183C31',
  lightBackground: '#F6F8F7',
  darkBackground: '#10241E',
  lightSurface: '#FFFFFF',
} as const;

export type ColorScheme = 'light' | 'dark';

export const colors = {
  light: {
    background: palette.lightBackground,
    surface: palette.lightSurface,
    text: palette.darkText,
    textSecondary: '#4A6158',
    primary: palette.primary,
    onPrimary: '#FFFFFF',
    accent: palette.mint,
    border: '#D5DFDA',
    success: '#1E7B4F',
    warning: '#8A5A00',
    error: '#B3261E',
  },
  dark: {
    background: palette.darkBackground,
    surface: '#18342B',
    text: '#E8F2EE',
    textSecondary: '#A9C2B8',
    primary: palette.mint,
    onPrimary: palette.darkBackground,
    accent: palette.primary,
    border: '#2C4A40',
    success: '#7FD3A6',
    warning: '#F2C46B',
    error: '#F2B8B5',
  },
} as const;

export type ThemeColors = { [K in keyof (typeof colors)['light']]: string };

/** Spacing scale in dp. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 40, giant: 48 } as const;

export const layout = {
  screenPadding: 20,
  referenceWidth: 390,
  minTouchTarget: 48,
  primaryButtonHeight: 52,
} as const;

export const radii = { card: 16, control: 12 } as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** Proposed scale: 28/24 headings, 18 section titles, 16 body, 14 secondary, 12 captions. */
export const typography = {
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 30 },
  section: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  secondary: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 22 },
} as const;

export type TypographyVariant = keyof typeof typography;
