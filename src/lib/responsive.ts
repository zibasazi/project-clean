// Responsive breakpoints and utilities
export const breakpoints = {
  xs: '0px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

export type Breakpoint = keyof typeof breakpoints;

// Device type detection
export const deviceTypes = {
  mobile: 'mobile',
  tablet: 'tablet',
  desktop: 'desktop',
} as const;

export type DeviceType = keyof typeof deviceTypes;

// Screen size categories
export const screenSizes = {
  small: 'small',    // < 640px
  medium: 'medium',  // 640px - 1024px
  large: 'large',    // > 1024px
} as const;

export type ScreenSize = keyof typeof screenSizes;

// Responsive value type
export type ResponsiveValue<T> = {
  mobile?: T;
  tablet?: T;
  desktop?: T;
  default?: T;
};

// Get responsive value based on current breakpoint
export function getResponsiveValue<T>(
  value: ResponsiveValue<T> | T,
  currentBreakpoint: Breakpoint
): T | undefined {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const responsiveValue = value as ResponsiveValue<T>;
    
    // Check for specific breakpoint values
    if (currentBreakpoint === 'xs' || currentBreakpoint === 'sm') {
      return responsiveValue.mobile ?? responsiveValue.default;
    }
    if (currentBreakpoint === 'md') {
      return responsiveValue.tablet ?? responsiveValue.mobile ?? responsiveValue.default;
    }
    if (currentBreakpoint === 'lg' || currentBreakpoint === 'xl' || currentBreakpoint === '2xl') {
      return responsiveValue.desktop ?? responsiveValue.tablet ?? responsiveValue.mobile ?? responsiveValue.default;
    }
    
    return responsiveValue.default;
  }
  
  return value as T;
}

// Get device type from window width
export function getDeviceType(width: number): DeviceType {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

// Get screen size category
export function getScreenSize(width: number): ScreenSize {
  if (width < 640) return 'small';
  if (width < 1024) return 'medium';
  return 'large';
}

// Get breakpoint from width
export function getBreakpoint(width: number): Breakpoint {
  if (width < 640) return 'xs';
  if (width < 768) return 'sm';
  if (width < 1024) return 'md';
  if (width < 1280) return 'lg';
  if (width < 1536) return 'xl';
  return '2xl';
}

// Responsive class utilities
export const responsiveClasses = {
  // Container widths
  container: {
    mobile: 'w-full px-4',
    tablet: 'w-full px-6',
    desktop: 'max-w-7xl mx-auto px-8',
  },
  
  // Grid columns
  grid: {
    mobile: 'grid-cols-1',
    tablet: 'grid-cols-2',
    desktop: 'grid-cols-3',
  },
  
  // Spacing
  spacing: {
    mobile: 'gap-4 p-4',
    tablet: 'gap-6 p-6',
    desktop: 'gap-8 p-8',
  },
  
  // Typography
  typography: {
    mobile: 'text-sm',
    tablet: 'text-base',
    desktop: 'text-lg',
  },
  
  // Button sizes
  button: {
    mobile: 'h-8 px-3 text-xs',
    tablet: 'h-9 px-4 text-sm',
    desktop: 'h-10 px-6 text-base',
  },
  
  // Card padding
  card: {
    mobile: 'p-4',
    tablet: 'p-6',
    desktop: 'p-8',
  },
} as const;

// Get responsive classes for current device
export function getResponsiveClasses(
  deviceType: DeviceType,
  category: keyof typeof responsiveClasses
): string {
  return responsiveClasses[category][deviceType];
}

// Media query helpers
export const mediaQueries = {
  mobile: `(max-width: ${breakpoints.sm})`,
  tablet: `(min-width: ${breakpoints.sm}) and (max-width: ${breakpoints.lg})`,
  desktop: `(min-width: ${breakpoints.lg})`,
  small: `(max-width: ${breakpoints.md})`,
  medium: `(min-width: ${breakpoints.md}) and (max-width: ${breakpoints.xl})`,
  large: `(min-width: ${breakpoints.xl})`,
} as const;

// Responsive image sizes
export const imageSizes = {
  avatar: {
    mobile: '40px',
    tablet: '48px',
    desktop: '56px',
  },
  thumbnail: {
    mobile: '80px',
    tablet: '120px',
    desktop: '160px',
  },
  hero: {
    mobile: '100vw',
    tablet: '100vw',
    desktop: '1200px',
  },
} as const;

// Get responsive image size
export function getResponsiveImageSize(
  deviceType: DeviceType,
  type: keyof typeof imageSizes
): string {
  return imageSizes[type][deviceType];
}

// Responsive layout utilities
export const layoutUtils = {
  // Show/hide based on device
  showOn: {
    mobile: 'block sm:hidden',
    tablet: 'hidden sm:block lg:hidden',
    desktop: 'hidden lg:block',
  },
  
  // Responsive flex direction
  flexDirection: {
    mobile: 'flex-col',
    tablet: 'flex-col md:flex-row',
    desktop: 'flex-row',
  },
  
  // Responsive text alignment
  textAlign: {
    mobile: 'text-center',
    tablet: 'text-center md:text-right',
    desktop: 'text-right',
  },
  
  // Responsive margins
  margin: {
    mobile: 'mx-4',
    tablet: 'mx-6',
    desktop: 'mx-auto max-w-7xl',
  },
} as const;

// Get responsive layout class
export function getResponsiveLayoutClass(
  deviceType: DeviceType,
  property: keyof typeof layoutUtils
): string {
  return layoutUtils[property][deviceType];
}

// Responsive hook utilities
export function useResponsiveBreakpoint(width: number) {
  return {
    isXs: width < 640,
    isSm: width >= 640 && width < 768,
    isMd: width >= 768 && width < 1024,
    isLg: width >= 1024 && width < 1280,
    isXl: width >= 1280 && width < 1536,
    is2Xl: width >= 1536,
  };
}

// Responsive value generator
export function createResponsiveValue<T>(values: ResponsiveValue<T>): ResponsiveValue<T> {
  return values;
}

// Responsive CSS-in-JS helper
export function responsive<T extends Record<string, any>>(
  styles: ResponsiveValue<T>
): T {
  // This would be used with CSS-in-JS libraries
  // For now, return the default value
  return styles.default || styles.desktop || styles.tablet || styles.mobile || {} as T;
}
