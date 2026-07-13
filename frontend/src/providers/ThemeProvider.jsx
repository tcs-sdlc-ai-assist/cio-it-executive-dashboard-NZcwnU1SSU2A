'use client';

import React, { createContext, useContext, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  COLORS,
  RAG_COLORS,
  RAG_BACKGROUND_COLORS,
  RAG_LABELS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
  BREAKPOINTS,
  MEDIA_QUERIES,
  Z_INDEX,
  GRID,
  TRANSITIONS,
  CHART_COLORS,
} from '../constants/tokens';

/**
 * @typedef {object} ThemeContextValue
 * @property {object} colors - Canon India color palette
 * @property {object} ragColors - RAG status color mappings
 * @property {object} ragBackgroundColors - RAG status background color mappings
 * @property {object} ragLabels - RAG status label mappings
 * @property {object} typography - Typography tokens (fontFamily, fontSize, fontWeight, lineHeight)
 * @property {object} spacing - Spacing scale tokens
 * @property {object} borderRadius - Border radius tokens
 * @property {object} shadows - Shadow tokens
 * @property {object} breakpoints - Breakpoint values
 * @property {object} mediaQueries - Media query strings
 * @property {object} zIndex - Z-index scale
 * @property {object} grid - Grid configuration
 * @property {object} transitions - Transition tokens
 * @property {Array<string>} chartColors - Ordered chart color palette
 */

const ThemeContext = createContext(null);

/**
 * Generates CSS custom properties from the Canon India design tokens.
 * These are injected into the :root element for global availability.
 *
 * @returns {string} CSS custom properties string
 */
const generateCSSCustomProperties = () => {
  const properties = [];

  // Colors
  properties.push(`--color-canon-red: ${COLORS.canonRed}`);
  properties.push(`--color-black: ${COLORS.black}`);
  properties.push(`--color-grey: ${COLORS.grey}`);
  properties.push(`--color-grey-light: ${COLORS.greyLight}`);
  properties.push(`--color-grey-dark: ${COLORS.greyDark}`);
  properties.push(`--color-white: ${COLORS.white}`);
  properties.push(`--color-background: ${COLORS.background}`);
  properties.push(`--color-background-alt: ${COLORS.backgroundAlt}`);
  properties.push(`--color-success-green: ${COLORS.successGreen}`);
  properties.push(`--color-warning-amber: ${COLORS.warningAmber}`);
  properties.push(`--color-danger-red: ${COLORS.dangerRed}`);
  properties.push(`--color-info: ${COLORS.info}`);
  properties.push(`--color-link: ${COLORS.link}`);
  properties.push(`--color-link-hover: ${COLORS.linkHover}`);
  properties.push(`--color-border: ${COLORS.border}`);
  properties.push(`--color-border-light: ${COLORS.borderLight}`);
  properties.push(`--color-text-primary: ${COLORS.textPrimary}`);
  properties.push(`--color-text-secondary: ${COLORS.textSecondary}`);
  properties.push(`--color-text-muted: ${COLORS.textMuted}`);
  properties.push(`--color-overlay: ${COLORS.overlay}`);

  // RAG Colors
  properties.push(`--rag-green: ${RAG_COLORS.Green}`);
  properties.push(`--rag-amber: ${RAG_COLORS.Amber}`);
  properties.push(`--rag-red: ${RAG_COLORS.Red}`);
  properties.push(`--rag-bg-green: ${RAG_BACKGROUND_COLORS.Green}`);
  properties.push(`--rag-bg-amber: ${RAG_BACKGROUND_COLORS.Amber}`);
  properties.push(`--rag-bg-red: ${RAG_BACKGROUND_COLORS.Red}`);

  // Typography
  properties.push(`--font-family: ${TYPOGRAPHY.fontFamily}`);
  properties.push(`--font-family-mono: ${TYPOGRAPHY.fontFamilyMono}`);
  properties.push(`--font-size-xs: ${TYPOGRAPHY.fontSize.xs}`);
  properties.push(`--font-size-sm: ${TYPOGRAPHY.fontSize.sm}`);
  properties.push(`--font-size-base: ${TYPOGRAPHY.fontSize.base}`);
  properties.push(`--font-size-md: ${TYPOGRAPHY.fontSize.md}`);
  properties.push(`--font-size-lg: ${TYPOGRAPHY.fontSize.lg}`);
  properties.push(`--font-size-xl: ${TYPOGRAPHY.fontSize.xl}`);
  properties.push(`--font-size-2xl: ${TYPOGRAPHY.fontSize['2xl']}`);
  properties.push(`--font-size-3xl: ${TYPOGRAPHY.fontSize['3xl']}`);
  properties.push(`--font-size-4xl: ${TYPOGRAPHY.fontSize['4xl']}`);
  properties.push(`--font-weight-light: ${TYPOGRAPHY.fontWeight.light}`);
  properties.push(`--font-weight-normal: ${TYPOGRAPHY.fontWeight.normal}`);
  properties.push(`--font-weight-medium: ${TYPOGRAPHY.fontWeight.medium}`);
  properties.push(`--font-weight-semibold: ${TYPOGRAPHY.fontWeight.semibold}`);
  properties.push(`--font-weight-bold: ${TYPOGRAPHY.fontWeight.bold}`);
  properties.push(`--line-height-tight: ${TYPOGRAPHY.lineHeight.tight}`);
  properties.push(`--line-height-normal: ${TYPOGRAPHY.lineHeight.normal}`);
  properties.push(`--line-height-relaxed: ${TYPOGRAPHY.lineHeight.relaxed}`);
  properties.push(`--line-height-loose: ${TYPOGRAPHY.lineHeight.loose}`);

  // Spacing
  properties.push(`--spacing-xxs: ${SPACING.xxs}`);
  properties.push(`--spacing-xs: ${SPACING.xs}`);
  properties.push(`--spacing-sm: ${SPACING.sm}`);
  properties.push(`--spacing-md: ${SPACING.md}`);
  properties.push(`--spacing-lg: ${SPACING.lg}`);
  properties.push(`--spacing-xl: ${SPACING.xl}`);
  properties.push(`--spacing-2xl: ${SPACING['2xl']}`);
  properties.push(`--spacing-3xl: ${SPACING['3xl']}`);
  properties.push(`--spacing-4xl: ${SPACING['4xl']}`);

  // Border Radius
  properties.push(`--radius-none: ${BORDER_RADIUS.none}`);
  properties.push(`--radius-sm: ${BORDER_RADIUS.sm}`);
  properties.push(`--radius-base: ${BORDER_RADIUS.base}`);
  properties.push(`--radius-md: ${BORDER_RADIUS.md}`);
  properties.push(`--radius-lg: ${BORDER_RADIUS.lg}`);
  properties.push(`--radius-xl: ${BORDER_RADIUS.xl}`);
  properties.push(`--radius-2xl: ${BORDER_RADIUS['2xl']}`);
  properties.push(`--radius-full: ${BORDER_RADIUS.full}`);

  // Shadows
  properties.push(`--shadow-none: ${SHADOWS.none}`);
  properties.push(`--shadow-sm: ${SHADOWS.sm}`);
  properties.push(`--shadow-base: ${SHADOWS.base}`);
  properties.push(`--shadow-md: ${SHADOWS.md}`);
  properties.push(`--shadow-lg: ${SHADOWS.lg}`);
  properties.push(`--shadow-xl: ${SHADOWS.xl}`);
  properties.push(`--shadow-card: ${SHADOWS.card}`);
  properties.push(`--shadow-card-hover: ${SHADOWS.cardHover}`);

  // Breakpoints
  properties.push(`--breakpoint-mobile: ${BREAKPOINTS.mobile}px`);
  properties.push(`--breakpoint-tablet: ${BREAKPOINTS.tablet}px`);
  properties.push(`--breakpoint-desktop: ${BREAKPOINTS.desktop}px`);
  properties.push(`--breakpoint-wide: ${BREAKPOINTS.wide}px`);

  // Z-Index
  properties.push(`--z-base: ${Z_INDEX.base}`);
  properties.push(`--z-dropdown: ${Z_INDEX.dropdown}`);
  properties.push(`--z-sticky: ${Z_INDEX.sticky}`);
  properties.push(`--z-overlay: ${Z_INDEX.overlay}`);
  properties.push(`--z-modal: ${Z_INDEX.modal}`);
  properties.push(`--z-popover: ${Z_INDEX.popover}`);
  properties.push(`--z-tooltip: ${Z_INDEX.tooltip}`);
  properties.push(`--z-toast: ${Z_INDEX.toast}`);

  // Grid
  properties.push(`--grid-columns: ${GRID.columns}`);
  properties.push(`--grid-gutter: ${GRID.gutter}`);
  properties.push(`--grid-max-width: ${GRID.maxWidth}`);

  // Transitions
  properties.push(`--transition-fast: ${TRANSITIONS.fast}`);
  properties.push(`--transition-base: ${TRANSITIONS.base}`);
  properties.push(`--transition-slow: ${TRANSITIONS.slow}`);

  // Chart Colors
  CHART_COLORS.forEach((color, index) => {
    properties.push(`--chart-color-${index}: ${color}`);
  });

  return properties.join(';\n  ');
};

const STYLE_ELEMENT_ID = 'canon-theme-tokens';

/**
 * ThemeProvider component that injects Canon India design tokens into the
 * component tree via React context and CSS custom properties on :root.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Child components to wrap
 * @returns {React.ReactElement} Provider-wrapped children
 */
const ThemeProvider = ({ children }) => {
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    let styleElement = document.getElementById(STYLE_ELEMENT_ID);

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = STYLE_ELEMENT_ID;
      styleElement.setAttribute('data-theme', 'canon-india');
      document.head.appendChild(styleElement);
    }

    const cssProperties = generateCSSCustomProperties();
    styleElement.textContent = `:root {\n  ${cssProperties};\n}`;

    return () => {
      const existing = document.getElementById(STYLE_ELEMENT_ID);
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
    };
  }, []);

  const themeValue = useMemo(() => ({
    colors: COLORS,
    ragColors: RAG_COLORS,
    ragBackgroundColors: RAG_BACKGROUND_COLORS,
    ragLabels: RAG_LABELS,
    typography: TYPOGRAPHY,
    spacing: SPACING,
    borderRadius: BORDER_RADIUS,
    shadows: SHADOWS,
    breakpoints: BREAKPOINTS,
    mediaQueries: MEDIA_QUERIES,
    zIndex: Z_INDEX,
    grid: GRID,
    transitions: TRANSITIONS,
    chartColors: CHART_COLORS,
  }), []);

  return (
    <ThemeContext.Provider value={themeValue}>
      {children}
    </ThemeContext.Provider>
  );
};

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Custom hook to access Canon India design tokens from the ThemeProvider context.
 *
 * @returns {ThemeContextValue} The theme context value containing all design tokens
 * @throws {Error} If used outside of a ThemeProvider
 */
const useTheme = () => {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error('useTheme must be used within a ThemeProvider. Wrap your component tree with <ThemeProvider>.');
  }

  return context;
};

export { ThemeProvider, useTheme, ThemeContext };
export default ThemeProvider;