/**
 * Design Tokens - Golden Ratio Based Design System
 * Based on the golden ratio (φ = 1.618) for harmonious proportions
 */

// Golden ratio constant
export const GOLDEN_RATIO = 1.618;

// Base unit for calculations
export const BASE_UNIT = 8; // 8px base unit

// Spacing scale based on golden ratio
export const SPACING = {
  // Micro spacing (0.25x, 0.5x, 0.75x base unit)
  xs: BASE_UNIT * 0.25,    // 2px
  sm: BASE_UNIT * 0.5,     // 4px
  md: BASE_UNIT * 0.75,    // 6px
  
  // Base spacing (1x, 1.618x base unit)
  base: BASE_UNIT,         // 8px
  lg: BASE_UNIT * GOLDEN_RATIO, // 12.944px ≈ 13px
  
  // Large spacing (2.618x, 4.236x base unit)
  xl: BASE_UNIT * (GOLDEN_RATIO ** 2), // 20.944px ≈ 21px
  '2xl': BASE_UNIT * (GOLDEN_RATIO ** 3), // 33.888px ≈ 34px
  
  // Extra large spacing (6.854x, 11.09x base unit)
  '3xl': BASE_UNIT * (GOLDEN_RATIO ** 4), // 54.832px ≈ 55px
  '4xl': BASE_UNIT * (GOLDEN_RATIO ** 5), // 88.72px ≈ 89px
  
  // Massive spacing
  '5xl': BASE_UNIT * (GOLDEN_RATIO ** 6), // 143.552px ≈ 144px
  '6xl': BASE_UNIT * (GOLDEN_RATIO ** 7), // 232.272px ≈ 232px
} as const;

// Typography scale based on golden ratio
export const TYPOGRAPHY = {
  // Font sizes (base: 16px)
  xs: '0.75rem',      // 12px (16 * 0.75)
  sm: '0.875rem',     // 14px (16 * 0.875)
  base: '1rem',       // 16px (base)
  lg: '1.125rem',     // 18px (16 * 1.125)
  xl: '1.25rem',      // 20px (16 * 1.25)
  '2xl': '1.5rem',    // 24px (16 * 1.5)
  '3xl': '1.875rem',  // 30px (16 * 1.875)
  '4xl': '2.25rem',   // 36px (16 * 2.25)
  '5xl': '3rem',      // 48px (16 * 3)
  '6xl': '3.75rem',   // 60px (16 * 3.75)
  '7xl': '4.5rem',    // 72px (16 * 4.5)
  '8xl': '6rem',      // 96px (16 * 6)
  '9xl': '8rem',      // 128px (16 * 8)
} as const;

// Line heights based on golden ratio
export const LINE_HEIGHTS = {
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
} as const;

// Border radius based on golden ratio
export const BORDER_RADIUS = {
  none: '0',
  sm: '0.125rem',     // 2px
  base: '0.25rem',    // 4px
  md: '0.375rem',     // 6px
  lg: '0.5rem',       // 8px
  xl: '0.75rem',      // 12px
  '2xl': '1rem',      // 16px
  '3xl': '1.5rem',    // 24px
  full: '9999px',
} as const;

// Shadows based on golden ratio
export const SHADOWS = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
} as const;

// Grid system based on golden ratio
export const GRID = {
  // Container max widths
  container: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  
  // Grid columns (12-column system)
  columns: 12,
  
  // Gutter sizes
  gutter: {
    sm: SPACING.sm,
    md: SPACING.base,
    lg: SPACING.lg,
    xl: SPACING.xl,
  },
  
  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
} as const;

// Aspect ratios based on golden ratio
export const ASPECT_RATIOS = {
  square: '1 / 1',
  video: '16 / 9',
  golden: `${GOLDEN_RATIO} / 1`,
  portrait: '3 / 4',
  landscape: '4 / 3',
  wide: '21 / 9',
} as const;

// Z-index scale
export const Z_INDEX = {
  hide: -1,
  auto: 'auto',
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  skipLink: 1600,
  toast: 1700,
  tooltip: 1800,
} as const;

// Animation durations based on golden ratio
export const ANIMATION = {
  duration: {
    fastest: '75ms',
    faster: '100ms',
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
    slower: '500ms',
    slowest: '700ms',
  },
  easing: {
    linear: 'linear',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// Layout constants
export const LAYOUT = {
  // Header heights
  header: {
    sm: '3.5rem',    // 56px
    md: '4rem',      // 64px
    lg: '4.5rem',    // 72px
  },
  
  // Sidebar widths
  sidebar: {
    sm: '16rem',     // 256px
    md: '20rem',     // 320px
    lg: '24rem',     // 384px
  },
  
  // Content max widths
  content: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  
  // Footer heights
  footer: {
    sm: '4rem',      // 64px
    md: '5rem',      // 80px
    lg: '6rem',      // 96px
  },
} as const;

// Component specific tokens
export const COMPONENTS = {
  button: {
    height: {
      sm: '2rem',      // 32px
      md: '2.5rem',    // 40px
      lg: '3rem',      // 48px
      xl: '3.5rem',    // 56px
    },
    padding: {
      sm: `${SPACING.sm}px ${SPACING.base}px`,
      md: `${SPACING.base}px ${SPACING.lg}px`,
      lg: `${SPACING.lg}px ${SPACING.xl}px`,
      xl: `${SPACING.xl}px ${SPACING['2xl']}px`,
    },
  },
  
  input: {
    height: {
      sm: '2rem',      // 32px
      md: '2.5rem',    // 40px
      lg: '3rem',      // 48px
    },
    padding: {
      sm: `${SPACING.sm}px ${SPACING.base}px`,
      md: `${SPACING.base}px ${SPACING.lg}px`,
      lg: `${SPACING.lg}px ${SPACING.xl}px`,
    },
  },
  
  card: {
    padding: {
      sm: SPACING.base,
      md: SPACING.lg,
      lg: SPACING.xl,
    },
    radius: BORDER_RADIUS.lg,
    shadow: SHADOWS.md,
  },
  
  modal: {
    padding: SPACING.xl,
    radius: BORDER_RADIUS['2xl'],
    shadow: SHADOWS['2xl'],
  },
} as const;

// Export all tokens as a single object
export const DESIGN_TOKENS = {
  GOLDEN_RATIO,
  BASE_UNIT,
  SPACING,
  TYPOGRAPHY,
  LINE_HEIGHTS,
  BORDER_RADIUS,
  SHADOWS,
  GRID,
  ASPECT_RATIOS,
  Z_INDEX,
  ANIMATION,
  LAYOUT,
  COMPONENTS,
} as const;

export default DESIGN_TOKENS;
