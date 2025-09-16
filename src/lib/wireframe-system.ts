/**
 * Wireframe System with Golden Ratio Proportions
 * 
 * This system provides a comprehensive wireframe framework using the golden ratio (φ = 1.618)
 * for consistent, harmonious layouts across the entire application.
 */

// Golden Ratio constant
export const GOLDEN_RATIO = 1.618;
export const GOLDEN_RATIO_INVERSE = 1 / GOLDEN_RATIO; // ≈ 0.618

// Base spacing unit (16px)
export const BASE_UNIT = 16;

// Golden ratio spacing scale
export const SPACING_SCALE = {
  xs: BASE_UNIT * 0.25,      // 4px
  sm: BASE_UNIT * 0.5,        // 8px
  md: BASE_UNIT,              // 16px
  lg: BASE_UNIT * GOLDEN_RATIO,        // 25.888px ≈ 26px
  xl: BASE_UNIT * Math.pow(GOLDEN_RATIO, 2), // 41.888px ≈ 42px
  '2xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 3), // 67.776px ≈ 68px
  '3xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 4), // 109.664px ≈ 110px
  '4xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 5), // 177.44px ≈ 177px
  '5xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 6), // 287.104px ≈ 287px
} as const;

// Golden ratio typography scale
export const TYPOGRAPHY_SCALE = {
  xs: BASE_UNIT * 0.75,       // 12px
  sm: BASE_UNIT * 0.875,      // 14px
  base: BASE_UNIT,             // 16px
  lg: BASE_UNIT * GOLDEN_RATIO_INVERSE * 1.5, // 14.832px ≈ 15px
  xl: BASE_UNIT * GOLDEN_RATIO_INVERSE * 2,   // 19.776px ≈ 20px
  '2xl': BASE_UNIT * GOLDEN_RATIO,            // 25.888px ≈ 26px
  '3xl': BASE_UNIT * GOLDEN_RATIO * 1.5,      // 38.832px ≈ 39px
  '4xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 2), // 41.888px ≈ 42px
  '5xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 2) * 1.5, // 62.832px ≈ 63px
  '6xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 3), // 67.776px ≈ 68px
  '7xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 3) * 1.5, // 101.664px ≈ 102px
  '8xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 4), // 109.664px ≈ 110px
  '9xl': BASE_UNIT * Math.pow(GOLDEN_RATIO, 4) * 1.5, // 164.496px ≈ 164px
} as const;

// Golden ratio breakpoints
export const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
  '3xl': 1920,
  '4xl': 2560,
} as const;

// Golden ratio container widths
export const CONTAINER_WIDTHS = {
  xs: '100%',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
  '3xl': '1920px',
  '4xl': '2560px',
} as const;

// Golden ratio grid system
export const GRID_COLUMNS = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
} as const;

// Golden ratio aspect ratios
export const ASPECT_RATIOS = {
  square: '1:1',
  golden: `${GOLDEN_RATIO}:1`,
  goldenInverse: `1:${GOLDEN_RATIO}`,
  goldenVertical: `1:${GOLDEN_RATIO}`,
  goldenHorizontal: `${GOLDEN_RATIO}:1`,
  goldenRectangle: `${GOLDEN_RATIO}:1`,
  goldenPortrait: `1:${GOLDEN_RATIO}`,
  goldenLandscape: `${GOLDEN_RATIO}:1`,
  doubleGolden: `${Math.pow(GOLDEN_RATIO, 2)}:1`,
  tripleGolden: `${Math.pow(GOLDEN_RATIO, 3)}:1`,
} as const;

// Golden ratio border radius
export const BORDER_RADIUS = {
  none: '0',
  xs: '2px',
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '12px',
  '2xl': '16px',
  '3xl': '24px',
  '4xl': '32px',
  full: '9999px',
} as const;

// Golden ratio shadows
export const SHADOWS = {
  none: 'none',
  xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
} as const;

// Golden ratio z-index scale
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

// Wireframe utility functions
export class WireframeUtils {
  /**
   * Calculate golden ratio spacing
   */
  static getSpacing(level: keyof typeof SPACING_SCALE): string {
    return `${SPACING_SCALE[level]}px`;
  }

  /**
   * Calculate golden ratio typography size
   */
  static getFontSize(level: keyof typeof TYPOGRAPHY_SCALE): string {
    return `${TYPOGRAPHY_SCALE[level]}px`;
  }

  /**
   * Calculate golden ratio line height
   */
  static getLineHeight(fontSize: number): number {
    return fontSize * GOLDEN_RATIO;
  }

  /**
   * Calculate golden ratio container width
   */
  static getContainerWidth(breakpoint: keyof typeof CONTAINER_WIDTHS): string {
    return CONTAINER_WIDTHS[breakpoint];
  }

  /**
   * Calculate golden ratio aspect ratio
   */
  static getAspectRatio(ratio: keyof typeof ASPECT_RATIOS): string {
    return ASPECT_RATIOS[ratio];
  }

  /**
   * Calculate golden ratio grid column span
   */
  static getGridSpan(columns: number, totalColumns: number = 12): number {
    return Math.round((columns / totalColumns) * 100);
  }

  /**
   * Calculate golden ratio responsive spacing
   */
  static getResponsiveSpacing(
    base: keyof typeof SPACING_SCALE,
    scale: number = GOLDEN_RATIO
  ): Record<string, string> {
    return {
      xs: this.getSpacing(base),
      sm: this.getSpacing(base),
      md: `${SPACING_SCALE[base] * scale}px`,
      lg: `${SPACING_SCALE[base] * Math.pow(scale, 2)}px`,
      xl: `${SPACING_SCALE[base] * Math.pow(scale, 3)}px`,
    };
  }

  /**
   * Calculate golden ratio responsive typography
   */
  static getResponsiveTypography(
    base: keyof typeof TYPOGRAPHY_SCALE,
    scale: number = GOLDEN_RATIO
  ): Record<string, string> {
    return {
      xs: this.getFontSize(base),
      sm: this.getFontSize(base),
      md: `${TYPOGRAPHY_SCALE[base] * scale}px`,
      lg: `${TYPOGRAPHY_SCALE[base] * Math.pow(scale, 2)}px`,
      xl: `${TYPOGRAPHY_SCALE[base] * Math.pow(scale, 3)}px`,
    };
  }

  /**
   * Calculate golden ratio margin
   */
  static getMargin(
    top: keyof typeof SPACING_SCALE = 'md',
    right: keyof typeof SPACING_SCALE = 'md',
    bottom: keyof typeof SPACING_SCALE = 'md',
    left: keyof typeof SPACING_SCALE = 'md'
  ): string {
    return `${this.getSpacing(top)} ${this.getSpacing(right)} ${this.getSpacing(bottom)} ${this.getSpacing(left)}`;
  }

  /**
   * Calculate golden ratio padding
   */
  static getPadding(
    top: keyof typeof SPACING_SCALE = 'md',
    right: keyof typeof SPACING_SCALE = 'md',
    bottom: keyof typeof SPACING_SCALE = 'md',
    left: keyof typeof SPACING_SCALE = 'md'
  ): string {
    return `${this.getSpacing(top)} ${this.getSpacing(right)} ${this.getSpacing(bottom)} ${this.getSpacing(left)}`;
  }

  /**
   * Calculate golden ratio border radius
   */
  static getBorderRadius(level: keyof typeof BORDER_RADIUS): string {
    return BORDER_RADIUS[level];
  }

  /**
   * Calculate golden ratio shadow
   */
  static getShadow(level: keyof typeof SHADOWS): string {
    return SHADOWS[level];
  }

  /**
   * Calculate golden ratio z-index
   */
  static getZIndex(level: keyof typeof Z_INDEX): string | number {
    return Z_INDEX[level];
  }
}

// Wireframe component props interface
export interface WireframeProps {
  spacing?: keyof typeof SPACING_SCALE;
  padding?: keyof typeof SPACING_SCALE;
  margin?: keyof typeof SPACING_SCALE;
  fontSize?: keyof typeof TYPOGRAPHY_SCALE;
  borderRadius?: keyof typeof BORDER_RADIUS;
  shadow?: keyof typeof SHADOWS;
  zIndex?: keyof typeof Z_INDEX;
  aspectRatio?: keyof typeof ASPECT_RATIOS;
  maxWidth?: keyof typeof CONTAINER_WIDTHS;
  className?: string;
}

// Wireframe CSS classes generator
export class WireframeCSS {
  /**
   * Generate wireframe CSS classes
   */
  static generateClasses(props: WireframeProps): string {
    const classes: string[] = [];

    if (props.spacing) {
      classes.push(`spacing-${props.spacing}`);
    }

    if (props.padding) {
      classes.push(`p-${props.padding}`);
    }

    if (props.margin) {
      classes.push(`m-${props.margin}`);
    }

    if (props.fontSize) {
      classes.push(`text-${props.fontSize}`);
    }

    if (props.borderRadius) {
      classes.push(`rounded-${props.borderRadius}`);
    }

    if (props.shadow) {
      classes.push(`shadow-${props.shadow}`);
    }

    if (props.zIndex) {
      classes.push(`z-${props.zIndex}`);
    }

    if (props.aspectRatio) {
      classes.push(`aspect-${props.aspectRatio}`);
    }

    if (props.maxWidth) {
      classes.push(`max-w-${props.maxWidth}`);
    }

    return classes.join(' ');
  }

  /**
   * Generate responsive wireframe CSS classes
   */
  static generateResponsiveClasses(props: WireframeProps): string {
    const classes: string[] = [];

    if (props.spacing) {
      const responsiveSpacing = WireframeUtils.getResponsiveSpacing(props.spacing);
      Object.entries(responsiveSpacing).forEach(([breakpoint, value]) => {
        classes.push(`${breakpoint}:spacing-${value}`);
      });
    }

    if (props.fontSize) {
      const responsiveTypography = WireframeUtils.getResponsiveTypography(props.fontSize);
      Object.entries(responsiveTypography).forEach(([breakpoint, value]) => {
        classes.push(`${breakpoint}:text-${value}`);
      });
    }

    return classes.join(' ');
  }
}

export default WireframeUtils;
