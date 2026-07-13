/**
 * Canon India Design Tokens
 * CIO IT Executive Dashboard
 *
 * Brand-aligned design constants for visual consistency,
 * accessibility (WCAG AA), and responsive layout.
 */

// ---- Color Palette ----
export const COLORS = Object.freeze({
  canonRed: '#C4161C',
  black: '#000000',
  grey: '#666666',
  greyLight: '#E0E0E0',
  greyDark: '#333333',
  white: '#FFFFFF',
  background: '#F5F5F5',
  backgroundAlt: '#FAFAFA',
  successGreen: '#28A745',
  warningAmber: '#FFC107',
  dangerRed: '#DC3545',
  info: '#17A2B8',
  link: '#0056B3',
  linkHover: '#003D80',
  border: '#DEE2E6',
  borderLight: '#E9ECEF',
  textPrimary: '#212529',
  textSecondary: '#6C757D',
  textMuted: '#ADB5BD',
  overlay: 'rgba(0, 0, 0, 0.5)',
});

// ---- RAG Status Color Mappings ----
export const RAG_COLORS = Object.freeze({
  green: COLORS.successGreen,
  Green: COLORS.successGreen,
  amber: COLORS.warningAmber,
  Amber: COLORS.warningAmber,
  red: COLORS.dangerRed,
  Red: COLORS.dangerRed,
});

export const RAG_BACKGROUND_COLORS = Object.freeze({
  green: 'rgba(40, 167, 69, 0.1)',
  Green: 'rgba(40, 167, 69, 0.1)',
  amber: 'rgba(255, 193, 7, 0.1)',
  Amber: 'rgba(255, 193, 7, 0.1)',
  red: 'rgba(220, 53, 69, 0.1)',
  Red: 'rgba(220, 53, 69, 0.1)',
});

export const RAG_LABELS = Object.freeze({
  green: 'On Track',
  Green: 'On Track',
  amber: 'At Risk',
  Amber: 'At Risk',
  red: 'Critical',
  Red: 'Critical',
});

// ---- Typography ----
export const TYPOGRAPHY = Object.freeze({
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
  fontFamilyMono: 'SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  fontSize: Object.freeze({
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    md: '1.125rem',
    lg: '1.25rem',
    xl: '1.5rem',
    '2xl': '1.75rem',
    '3xl': '2rem',
    '4xl': '2.5rem',
  }),
  fontWeight: Object.freeze({
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  }),
  lineHeight: Object.freeze({
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  }),
});

// ---- Spacing Scale ----
export const SPACING = Object.freeze({
  xxs: '4px',
  xs: '8px',
  sm: '12px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
  '4xl': '96px',
});

// ---- Border Radii ----
export const BORDER_RADIUS = Object.freeze({
  none: '0',
  sm: '2px',
  base: '4px',
  md: '6px',
  lg: '8px',
  xl: '12px',
  '2xl': '16px',
  full: '9999px',
});

// ---- Shadows ----
export const SHADOWS = Object.freeze({
  none: 'none',
  sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
  card: '0 2px 8px rgba(0, 0, 0, 0.08)',
  cardHover: '0 4px 12px rgba(0, 0, 0, 0.12)',
});

// ---- Breakpoints ----
export const BREAKPOINTS = Object.freeze({
  mobile: 768,
  tablet: 1024,
  desktop: 1200,
  wide: 1440,
});

export const MEDIA_QUERIES = Object.freeze({
  mobile: `@media (max-width: ${BREAKPOINTS.mobile - 1}px)`,
  tablet: `@media (min-width: ${BREAKPOINTS.mobile}px) and (max-width: ${BREAKPOINTS.tablet - 1}px)`,
  desktop: `@media (min-width: ${BREAKPOINTS.tablet}px)`,
  wide: `@media (min-width: ${BREAKPOINTS.wide}px)`,
});

// ---- Z-Index Scale ----
export const Z_INDEX = Object.freeze({
  base: 0,
  dropdown: 100,
  sticky: 200,
  overlay: 300,
  modal: 400,
  popover: 500,
  tooltip: 600,
  toast: 700,
});

// ---- Grid ----
export const GRID = Object.freeze({
  columns: 12,
  gutter: SPACING.md,
  maxWidth: '1440px',
});

// ---- Transitions ----
export const TRANSITIONS = Object.freeze({
  fast: '150ms ease-in-out',
  base: '200ms ease-in-out',
  slow: '300ms ease-in-out',
});

// ---- Chart Colors (ordered palette for data visualizations) ----
export const CHART_COLORS = Object.freeze([
  COLORS.canonRed,
  '#2C5F8A',
  COLORS.successGreen,
  COLORS.warningAmber,
  '#6F42C1',
  '#17A2B8',
  '#FD7E14',
  '#20C997',
  '#E83E8C',
  COLORS.grey,
]);