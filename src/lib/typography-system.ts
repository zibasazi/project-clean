/**
 * Typography System - Golden Ratio Based
 * Provides consistent typography throughout the application
 */

import { TYPOGRAPHY, LINE_HEIGHTS, GOLDEN_RATIO } from './design-tokens';

// Font families
export const FONT_FAMILIES = {
  sans: [
    'Inter',
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Helvetica Neue',
    'Arial',
    'sans-serif',
  ],
  serif: [
    'Georgia',
    'Cambria',
    'Times New Roman',
    'Times',
    'serif',
  ],
  mono: [
    'JetBrains Mono',
    'Fira Code',
    'Monaco',
    'Consolas',
    'Liberation Mono',
    'Courier New',
    'monospace',
  ],
  display: [
    'Inter',
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Helvetica Neue',
    'Arial',
    'sans-serif',
  ],
} as const;

// Font weights
export const FONT_WEIGHTS = {
  thin: '100',
  extralight: '200',
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
} as const;

// Letter spacing
export const LETTER_SPACING = {
  tighter: '-0.05em',
  tight: '-0.025em',
  normal: '0em',
  wide: '0.025em',
  wider: '0.05em',
  widest: '0.1em',
} as const;

// Typography scale based on golden ratio
export const TYPOGRAPHY_SCALE = {
  // Display styles
  'display-2xl': {
    fontSize: TYPOGRAPHY['9xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.display,
  },
  'display-xl': {
    fontSize: TYPOGRAPHY['8xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.display,
  },
  'display-lg': {
    fontSize: TYPOGRAPHY['7xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.display,
  },
  'display-md': {
    fontSize: TYPOGRAPHY['6xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.display,
  },
  'display-sm': {
    fontSize: TYPOGRAPHY['5xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.display,
  },
  'display-xs': {
    fontSize: TYPOGRAPHY['4xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.display,
  },

  // Heading styles
  'heading-2xl': {
    fontSize: TYPOGRAPHY['3xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.sans,
  },
  'heading-xl': {
    fontSize: TYPOGRAPHY['2xl'],
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.sans,
  },
  'heading-lg': {
    fontSize: TYPOGRAPHY.xl,
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.semibold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.sans,
  },
  'heading-md': {
    fontSize: TYPOGRAPHY.lg,
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.semibold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.sans,
  },
  'heading-sm': {
    fontSize: TYPOGRAPHY.base,
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.semibold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.sans,
  },
  'heading-xs': {
    fontSize: TYPOGRAPHY.sm,
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.semibold,
    letterSpacing: LETTER_SPACING.tight,
    fontFamily: FONT_FAMILIES.sans,
  },

  // Body text styles
  'body-xl': {
    fontSize: TYPOGRAPHY.xl,
    lineHeight: LINE_HEIGHTS.relaxed,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },
  'body-lg': {
    fontSize: TYPOGRAPHY.lg,
    lineHeight: LINE_HEIGHTS.relaxed,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },
  'body-md': {
    fontSize: TYPOGRAPHY.base,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },
  'body-sm': {
    fontSize: TYPOGRAPHY.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },
  'body-xs': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },

  // Label styles
  'label-lg': {
    fontSize: TYPOGRAPHY.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.medium,
    letterSpacing: LETTER_SPACING.wide,
    fontFamily: FONT_FAMILIES.sans,
  },
  'label-md': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.medium,
    letterSpacing: LETTER_SPACING.wide,
    fontFamily: FONT_FAMILIES.sans,
  },
  'label-sm': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.semibold,
    letterSpacing: LETTER_SPACING.wider,
    fontFamily: FONT_FAMILIES.sans,
  },

  // Caption styles
  'caption-lg': {
    fontSize: TYPOGRAPHY.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },
  'caption-md': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.sans,
  },
  'caption-sm': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.wide,
    fontFamily: FONT_FAMILIES.sans,
  },

  // Code styles
  'code-lg': {
    fontSize: TYPOGRAPHY.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.mono,
  },
  'code-md': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.mono,
  },
  'code-sm': {
    fontSize: TYPOGRAPHY.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.normal,
    letterSpacing: LETTER_SPACING.normal,
    fontFamily: FONT_FAMILIES.mono,
  },
} as const;

// Typography utility functions
export const typography = {
  // Get typography style by key
  get: (key: keyof typeof TYPOGRAPHY_SCALE) => TYPOGRAPHY_SCALE[key],
  
  // Calculate font size based on golden ratio
  calculateSize: (baseSize: number, scale: number = 1) => {
    return `${baseSize * (GOLDEN_RATIO ** scale)}px`;
  },
  
  // Get responsive typography
  responsive: (mobile: keyof typeof TYPOGRAPHY_SCALE, desktop: keyof typeof TYPOGRAPHY_SCALE) => ({
    mobile: TYPOGRAPHY_SCALE[mobile],
    desktop: TYPOGRAPHY_SCALE[desktop],
  }),
  
  // Get typography for different contexts
  context: {
    // Page titles
    pageTitle: TYPOGRAPHY_SCALE['display-lg'],
    
    // Section titles
    sectionTitle: TYPOGRAPHY_SCALE['heading-xl'],
    
    // Card titles
    cardTitle: TYPOGRAPHY_SCALE['heading-md'],
    
    // Body text
    body: TYPOGRAPHY_SCALE['body-md'],
    
    // Small text
    small: TYPOGRAPHY_SCALE['body-sm'],
    
    // Labels
    label: TYPOGRAPHY_SCALE['label-md'],
    
    // Captions
    caption: TYPOGRAPHY_SCALE['caption-md'],
    
    // Code
    code: TYPOGRAPHY_SCALE['code-md'],
  },
};

// Typography classes for Tailwind CSS
export const generateTypographyClasses = () => {
  const classes: Record<string, any> = {};
  
  Object.entries(TYPOGRAPHY_SCALE).forEach(([key, style]) => {
    classes[`text-${key}`] = style;
  });
  
  return classes;
};

// Export all typography utilities
export default {
  FONT_FAMILIES,
  FONT_WEIGHTS,
  LETTER_SPACING,
  TYPOGRAPHY_SCALE,
  typography,
  generateTypographyClasses,
};
