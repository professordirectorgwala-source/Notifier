import { Platform } from 'react-native';

export const colors = {
  bg: '#F4F7F3',
  card: '#FFFFFF',
  text: '#172D28',
  subtext: '#54685E',
  border: '#DAE4DC',
  primary: '#174C3C',
  accent: '#30A579',
  warning: '#F59E0B',
  danger: '#DC2626',
  success: '#059669',
  blue: '#2563EB',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const spacing = (n: number) => n * 4;

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#172D28',
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#172D28',
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
  }),
};

export const typography = {
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800' as const,
    color: colors.text,
  },
  section: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700' as const,
    color: colors.text,
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.subtext,
  },
};
