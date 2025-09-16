/**
 * Responsive Wireframe System with Golden Ratio Proportions
 * 
 * This system provides responsive breakpoints and layouts using the golden ratio
 * for consistent, harmonious designs across all device sizes.
 */

import { GOLDEN_RATIO, BASE_UNIT, BREAKPOINTS, CONTAINER_WIDTHS, GRID_COLUMNS } from './wireframe-system';

// Responsive breakpoint utilities
export class ResponsiveWireframe {
  /**
   * Get responsive breakpoint value
   */
  static getBreakpoint(breakpoint: keyof typeof BREAKPOINTS): number {
    return BREAKPOINTS[breakpoint];
  }

  /**
   * Get responsive container width
   */
  static getContainerWidth(breakpoint: keyof typeof CONTAINER_WIDTHS): string {
    return CONTAINER_WIDTHS[breakpoint];
  }

  /**
   * Get responsive grid columns
   */
  static getGridColumns(breakpoint: keyof typeof GRID_COLUMNS): number {
    return GRID_COLUMNS[breakpoint];
  }

  /**
   * Calculate responsive spacing based on breakpoint
   */
  static getResponsiveSpacing(
    baseSpacing: number,
    breakpoint: keyof typeof BREAKPOINTS
  ): number {
    const breakpointMultiplier = BREAKPOINTS[breakpoint] / BREAKPOINTS.sm;
    return baseSpacing * Math.pow(GOLDEN_RATIO, Math.log2(breakpointMultiplier));
  }

  /**
   * Calculate responsive typography based on breakpoint
   */
  static getResponsiveTypography(
    baseFontSize: number,
    breakpoint: keyof typeof BREAKPOINTS
  ): number {
    const breakpointMultiplier = BREAKPOINTS[breakpoint] / BREAKPOINTS.sm;
    return baseFontSize * Math.pow(GOLDEN_RATIO, Math.log2(breakpointMultiplier));
  }

  /**
   * Generate responsive CSS classes for spacing
   */
  static generateSpacingClasses(
    baseSpacing: number,
    property: 'padding' | 'margin' | 'gap' = 'padding'
  ): Record<string, string> {
    const classes: Record<string, string> = {};

    Object.entries(BREAKPOINTS).forEach(([breakpoint, value]) => {
      if (breakpoint === 'xs') return; // Skip xs as it's the base
      
      const responsiveSpacing = this.getResponsiveSpacing(baseSpacing, breakpoint as keyof typeof BREAKPOINTS);
      const spacingValue = Math.round(responsiveSpacing);
      
      classes[`${breakpoint}:${property}-${spacingValue}`] = `${property}: ${spacingValue}px`;
    });

    return classes;
  }

  /**
   * Generate responsive CSS classes for typography
   */
  static generateTypographyClasses(baseFontSize: number): Record<string, string> {
    const classes: Record<string, string> = {};

    Object.entries(BREAKPOINTS).forEach(([breakpoint, value]) => {
      if (breakpoint === 'xs') return; // Skip xs as it's the base
      
      const responsiveFontSize = this.getResponsiveTypography(baseFontSize, breakpoint as keyof typeof BREAKPOINTS);
      const fontSizeValue = Math.round(responsiveFontSize);
      
      classes[`${breakpoint}:text-${fontSizeValue}`] = `font-size: ${fontSizeValue}px`;
    });

    return classes;
  }

  /**
   * Generate responsive grid classes
   */
  static generateGridClasses(): Record<string, string> {
    const classes: Record<string, string> = {};

    Object.entries(GRID_COLUMNS).forEach(([breakpoint, columns]) => {
      classes[`${breakpoint}:grid-cols-${columns}`] = `grid-template-columns: repeat(${columns}, minmax(0, 1fr))`;
    });

    return classes;
  }

  /**
   * Generate responsive container classes
   */
  static generateContainerClasses(): Record<string, string> {
    const classes: Record<string, string> = {};

    Object.entries(CONTAINER_WIDTHS).forEach(([breakpoint, width]) => {
      if (breakpoint === 'xs') {
        classes['container'] = `max-width: ${width}`;
      } else {
        classes[`${breakpoint}:container`] = `max-width: ${width}`;
      }
    });

    return classes;
  }
}

// Responsive wireframe breakpoint hooks
export const useResponsiveWireframe = () => {
  /**
   * Get current breakpoint based on window width
   */
  const getCurrentBreakpoint = (width: number): keyof typeof BREAKPOINTS => {
    if (width >= BREAKPOINTS['4xl']) return '4xl';
    if (width >= BREAKPOINTS['3xl']) return '3xl';
    if (width >= BREAKPOINTS['2xl']) return '2xl';
    if (width >= BREAKPOINTS.xl) return 'xl';
    if (width >= BREAKPOINTS.lg) return 'lg';
    if (width >= BREAKPOINTS.md) return 'md';
    if (width >= BREAKPOINTS.sm) return 'sm';
    return 'xs';
  };

  /**
   * Check if current breakpoint matches
   */
  const isBreakpoint = (breakpoint: keyof typeof BREAKPOINTS, width: number): boolean => {
    return getCurrentBreakpoint(width) === breakpoint;
  };

  /**
   * Check if current breakpoint is mobile
   */
  const isMobile = (width: number): boolean => {
    return width < BREAKPOINTS.md;
  };

  /**
   * Check if current breakpoint is tablet
   */
  const isTablet = (width: number): boolean => {
    return width >= BREAKPOINTS.md && width < BREAKPOINTS.lg;
  };

  /**
   * Check if current breakpoint is desktop
   */
  const isDesktop = (width: number): boolean => {
    return width >= BREAKPOINTS.lg;
  };

  /**
   * Get responsive spacing for current breakpoint
   */
  const getResponsiveSpacing = (baseSpacing: number, width: number): number => {
    const breakpoint = getCurrentBreakpoint(width);
    return ResponsiveWireframe.getResponsiveSpacing(baseSpacing, breakpoint);
  };

  /**
   * Get responsive typography for current breakpoint
   */
  const getResponsiveTypography = (baseFontSize: number, width: number): number => {
    const breakpoint = getCurrentBreakpoint(width);
    return ResponsiveWireframe.getResponsiveTypography(baseFontSize, breakpoint);
  };

  return {
    getCurrentBreakpoint,
    isBreakpoint,
    isMobile,
    isTablet,
    isDesktop,
    getResponsiveSpacing,
    getResponsiveTypography,
  };
};

// Responsive wireframe CSS variables
export const RESPONSIVE_CSS_VARIABLES = `
  :root {
    /* Golden ratio spacing scale */
    --spacing-xs: ${BASE_UNIT * 0.25}px;
    --spacing-sm: ${BASE_UNIT * 0.5}px;
    --spacing-md: ${BASE_UNIT}px;
    --spacing-lg: ${BASE_UNIT * GOLDEN_RATIO}px;
    --spacing-xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 2)}px;
    --spacing-2xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 3)}px;
    --spacing-3xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4)}px;
    --spacing-4xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 5)}px;
    --spacing-5xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 6)}px;

    /* Golden ratio typography scale */
    --text-xs: ${BASE_UNIT * 0.75}px;
    --text-sm: ${BASE_UNIT * 0.875}px;
    --text-base: ${BASE_UNIT}px;
    --text-lg: ${BASE_UNIT * GOLDEN_RATIO * 0.618}px;
    --text-xl: ${BASE_UNIT * GOLDEN_RATIO * 0.618 * 1.5}px;
    --text-2xl: ${BASE_UNIT * GOLDEN_RATIO}px;
    --text-3xl: ${BASE_UNIT * GOLDEN_RATIO * 1.5}px;
    --text-4xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 2)}px;
    --text-5xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 2) * 1.5}px;
    --text-6xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 3)}px;
    --text-7xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 3) * 1.5}px;
    --text-8xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4)}px;
    --text-9xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4) * 1.5}px;

    /* Golden ratio breakpoints */
    --breakpoint-xs: ${BREAKPOINTS.xs}px;
    --breakpoint-sm: ${BREAKPOINTS.sm}px;
    --breakpoint-md: ${BREAKPOINTS.md}px;
    --breakpoint-lg: ${BREAKPOINTS.lg}px;
    --breakpoint-xl: ${BREAKPOINTS.xl}px;
    --breakpoint-2xl: ${BREAKPOINTS['2xl']}px;
    --breakpoint-3xl: ${BREAKPOINTS['3xl']}px;
    --breakpoint-4xl: ${BREAKPOINTS['4xl']}px;

    /* Golden ratio container widths */
    --container-xs: ${CONTAINER_WIDTHS.xs};
    --container-sm: ${CONTAINER_WIDTHS.sm};
    --container-md: ${CONTAINER_WIDTHS.md};
    --container-lg: ${CONTAINER_WIDTHS.lg};
    --container-xl: ${CONTAINER_WIDTHS.xl};
    --container-2xl: ${CONTAINER_WIDTHS['2xl']};
    --container-3xl: ${CONTAINER_WIDTHS['3xl']};
    --container-4xl: ${CONTAINER_WIDTHS['4xl']};

    /* Golden ratio grid columns */
    --grid-cols-xs: ${GRID_COLUMNS.xs};
    --grid-cols-sm: ${GRID_COLUMNS.sm};
    --grid-cols-md: ${GRID_COLUMNS.md};
    --grid-cols-lg: ${GRID_COLUMNS.lg};
    --grid-cols-xl: ${GRID_COLUMNS.xl};
    --grid-cols-2xl: ${GRID_COLUMNS['2xl']};
    --grid-cols-3xl: ${GRID_COLUMNS['3xl']};
  }

  @media (min-width: ${BREAKPOINTS.sm}px) {
    :root {
      --spacing-xs: ${BASE_UNIT * 0.25 * GOLDEN_RATIO}px;
      --spacing-sm: ${BASE_UNIT * 0.5 * GOLDEN_RATIO}px;
      --spacing-md: ${BASE_UNIT * GOLDEN_RATIO}px;
      --spacing-lg: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 2)}px;
      --spacing-xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 3)}px;
      --spacing-2xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4)}px;
      --spacing-3xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 5)}px;
      --spacing-4xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 6)}px;
      --spacing-5xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 7)}px;
    }
  }

  @media (min-width: ${BREAKPOINTS.md}px) {
    :root {
      --spacing-xs: ${BASE_UNIT * 0.25 * Math.pow(GOLDEN_RATIO, 2)}px;
      --spacing-sm: ${BASE_UNIT * 0.5 * Math.pow(GOLDEN_RATIO, 2)}px;
      --spacing-md: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 2)}px;
      --spacing-lg: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 3)}px;
      --spacing-xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4)}px;
      --spacing-2xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 5)}px;
      --spacing-3xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 6)}px;
      --spacing-4xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 7)}px;
      --spacing-5xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 8)}px;
    }
  }

  @media (min-width: ${BREAKPOINTS.lg}px) {
    :root {
      --spacing-xs: ${BASE_UNIT * 0.25 * Math.pow(GOLDEN_RATIO, 3)}px;
      --spacing-sm: ${BASE_UNIT * 0.5 * Math.pow(GOLDEN_RATIO, 3)}px;
      --spacing-md: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 3)}px;
      --spacing-lg: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4)}px;
      --spacing-xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 5)}px;
      --spacing-2xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 6)}px;
      --spacing-3xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 7)}px;
      --spacing-4xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 8)}px;
      --spacing-5xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 9)}px;
    }
  }

  @media (min-width: ${BREAKPOINTS.xl}px) {
    :root {
      --spacing-xs: ${BASE_UNIT * 0.25 * Math.pow(GOLDEN_RATIO, 4)}px;
      --spacing-sm: ${BASE_UNIT * 0.5 * Math.pow(GOLDEN_RATIO, 4)}px;
      --spacing-md: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 4)}px;
      --spacing-lg: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 5)}px;
      --spacing-xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 6)}px;
      --spacing-2xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 7)}px;
      --spacing-3xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 8)}px;
      --spacing-4xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 9)}px;
      --spacing-5xl: ${BASE_UNIT * Math.pow(GOLDEN_RATIO, 10)}px;
    }
  }
`;

export default ResponsiveWireframe;
