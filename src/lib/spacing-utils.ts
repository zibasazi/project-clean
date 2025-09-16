/**
 * Spacing Utilities - Golden Ratio Based
 * Provides consistent spacing throughout the application
 */

import { SPACING, GOLDEN_RATIO } from './design-tokens';

// Generate spacing classes for Tailwind CSS
export const generateSpacingClasses = () => {
  const classes: Record<string, string> = {};
  
  Object.entries(SPACING).forEach(([key, value]) => {
    classes[`spacing-${key}`] = `${value}px`;
  });
  
  return classes;
};

// Spacing utility functions
export const spacing = {
  // Get spacing value by key
  get: (key: keyof typeof SPACING) => SPACING[key],
  
  // Get spacing value in rem
  getRem: (key: keyof typeof SPACING) => `${SPACING[key] / 16}rem`,
  
  // Get spacing value in em
  getEm: (key: keyof typeof SPACING) => `${SPACING[key] / 16}em`,
  
  // Calculate spacing based on golden ratio
  calculate: (base: number, multiplier: number = 1) => {
    return base * (GOLDEN_RATIO ** multiplier);
  },
  
  // Get responsive spacing
  responsive: (mobile: keyof typeof SPACING, desktop: keyof typeof SPACING) => ({
    mobile: SPACING[mobile],
    desktop: SPACING[desktop],
  }),
};

// Margin utilities
export const margin = {
  // All sides
  all: (key: keyof typeof SPACING) => ({
    margin: `${SPACING[key]}px`,
  }),
  
  // Horizontal
  x: (key: keyof typeof SPACING) => ({
    marginLeft: `${SPACING[key]}px`,
    marginRight: `${SPACING[key]}px`,
  }),
  
  // Vertical
  y: (key: keyof typeof SPACING) => ({
    marginTop: `${SPACING[key]}px`,
    marginBottom: `${SPACING[key]}px`,
  }),
  
  // Top
  t: (key: keyof typeof SPACING) => ({
    marginTop: `${SPACING[key]}px`,
  }),
  
  // Right
  r: (key: keyof typeof SPACING) => ({
    marginRight: `${SPACING[key]}px`,
  }),
  
  // Bottom
  b: (key: keyof typeof SPACING) => ({
    marginBottom: `${SPACING[key]}px`,
  }),
  
  // Left
  l: (key: keyof typeof SPACING) => ({
    marginLeft: `${SPACING[key]}px`,
  }),
};

// Padding utilities
export const padding = {
  // All sides
  all: (key: keyof typeof SPACING) => ({
    padding: `${SPACING[key]}px`,
  }),
  
  // Horizontal
  x: (key: keyof typeof SPACING) => ({
    paddingLeft: `${SPACING[key]}px`,
    paddingRight: `${SPACING[key]}px`,
  }),
  
  // Vertical
  y: (key: keyof typeof SPACING) => ({
    paddingTop: `${SPACING[key]}px`,
    paddingBottom: `${SPACING[key]}px`,
  }),
  
  // Top
  t: (key: keyof typeof SPACING) => ({
    paddingTop: `${SPACING[key]}px`,
  }),
  
  // Right
  r: (key: keyof typeof SPACING) => ({
    paddingRight: `${SPACING[key]}px`,
  }),
  
  // Bottom
  b: (key: keyof typeof SPACING) => ({
    paddingBottom: `${SPACING[key]}px`,
  }),
  
  // Left
  l: (key: keyof typeof SPACING) => ({
    paddingLeft: `${SPACING[key]}px`,
  }),
};

// Gap utilities
export const gap = {
  // All directions
  all: (key: keyof typeof SPACING) => ({
    gap: `${SPACING[key]}px`,
  }),
  
  // Horizontal
  x: (key: keyof typeof SPACING) => ({
    columnGap: `${SPACING[key]}px`,
  }),
  
  // Vertical
  y: (key: keyof typeof SPACING) => ({
    rowGap: `${SPACING[key]}px`,
  }),
};

// Layout spacing presets
export const layoutSpacing = {
  // Page sections
  section: {
    padding: SPACING['3xl'],
    margin: SPACING['2xl'],
  },
  
  // Card spacing
  card: {
    padding: SPACING.lg,
    margin: SPACING.base,
    gap: SPACING.base,
  },
  
  // Form spacing
  form: {
    padding: SPACING.xl,
    gap: SPACING.lg,
    fieldGap: SPACING.base,
  },
  
  // Navigation spacing
  nav: {
    padding: SPACING.base,
    gap: SPACING.sm,
    itemGap: SPACING.md,
  },
  
  // Content spacing
  content: {
    padding: SPACING.lg,
    margin: SPACING.base,
    lineHeight: SPACING.xl,
  },
  
  // Button spacing
  button: {
    padding: SPACING.base,
    margin: SPACING.sm,
    gap: SPACING.sm,
  },
  
  // Modal spacing
  modal: {
    padding: SPACING.xl,
    margin: SPACING.lg,
    gap: SPACING.lg,
  },
  
  // List spacing
  list: {
    padding: SPACING.base,
    gap: SPACING.sm,
    itemPadding: SPACING.md,
  },
};

// Responsive spacing utilities
export const responsiveSpacing = {
  // Mobile first approach
  mobile: (key: keyof typeof SPACING) => ({
    '@media (min-width: 640px)': {
      padding: `${SPACING[key]}px`,
    },
  }),
  
  // Tablet and up
  tablet: (key: keyof typeof SPACING) => ({
    '@media (min-width: 768px)': {
      padding: `${SPACING[key]}px`,
    },
  }),
  
  // Desktop and up
  desktop: (key: keyof typeof SPACING) => ({
    '@media (min-width: 1024px)': {
      padding: `${SPACING[key]}px`,
    },
  }),
  
  // Large desktop and up
  large: (key: keyof typeof SPACING) => ({
    '@media (min-width: 1280px)': {
      padding: `${SPACING[key]}px`,
    },
  }),
};

// Spacing scale for different contexts
export const spacingScale = {
  // Micro spacing (for fine details)
  micro: {
    xs: SPACING.xs,
    sm: SPACING.sm,
    md: SPACING.md,
  },
  
  // Base spacing (for general use)
  base: {
    xs: SPACING.base,
    sm: SPACING.lg,
    md: SPACING.xl,
    lg: SPACING['2xl'],
  },
  
  // Macro spacing (for large layouts)
  macro: {
    xs: SPACING['3xl'],
    sm: SPACING['4xl'],
    md: SPACING['5xl'],
    lg: SPACING['6xl'],
  },
};

// Export all utilities
export default {
  spacing,
  margin,
  padding,
  gap,
  layoutSpacing,
  responsiveSpacing,
  spacingScale,
  generateSpacingClasses,
};
