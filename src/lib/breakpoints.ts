// Responsive Breakpoints Configuration
// This file defines breakpoints and responsive utilities for the chat system

export const breakpoints = {
  xs: '320px',   // Extra small devices (phones)
  sm: '640px',   // Small devices (tablets)
  md: '768px',   // Medium devices (small laptops)
  lg: '1024px',  // Large devices (laptops)
  xl: '1280px',  // Extra large devices (desktops)
  '2xl': '1536px' // 2X large devices (large desktops)
} as const;

export type Breakpoint = keyof typeof breakpoints;

// Device type detection
export const deviceTypes = {
  mobile: `(max-width: ${breakpoints.sm})`,
  tablet: `(min-width: ${breakpoints.sm}) and (max-width: ${breakpoints.lg})`,
  desktop: `(min-width: ${breakpoints.lg})`,
  large: `(min-width: ${breakpoints.xl})`
} as const;

// Responsive spacing scale
export const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem'    // 64px
} as const;

// Responsive font sizes
export const fontSizes = {
  xs: {
    mobile: '0.75rem',    // 12px
    tablet: '0.75rem',    // 12px
    desktop: '0.75rem'    // 12px
  },
  sm: {
    mobile: '0.875rem',   // 14px
    tablet: '0.875rem',   // 14px
    desktop: '0.875rem'   // 14px
  },
  base: {
    mobile: '0.875rem',   // 14px
    tablet: '1rem',       // 16px
    desktop: '1rem'       // 16px
  },
  lg: {
    mobile: '1rem',       // 16px
    tablet: '1.125rem',   // 18px
    desktop: '1.125rem'   // 18px
  },
  xl: {
    mobile: '1.125rem',   // 18px
    tablet: '1.25rem',    // 20px
    desktop: '1.25rem'    // 20px
  },
  '2xl': {
    mobile: '1.25rem',    // 20px
    tablet: '1.5rem',     // 24px
    desktop: '1.5rem'     // 24px
  },
  '3xl': {
    mobile: '1.5rem',     // 24px
    tablet: '1.875rem',   // 30px
    desktop: '1.875rem'   // 30px
  }
} as const;

// Responsive padding/margin utilities
export const responsiveSpacing = {
  // Padding
  p: {
    xs: 'p-1',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
    xl: 'p-8'
  },
  px: {
    xs: 'px-1',
    sm: 'px-2',
    md: 'px-4',
    lg: 'px-6',
    xl: 'px-8'
  },
  py: {
    xs: 'py-1',
    sm: 'py-2',
    md: 'py-4',
    lg: 'py-6',
    xl: 'py-8'
  },
  // Margin
  m: {
    xs: 'm-1',
    sm: 'm-2',
    md: 'm-4',
    lg: 'm-6',
    xl: 'm-8'
  },
  mx: {
    xs: 'mx-1',
    sm: 'mx-2',
    md: 'mx-4',
    lg: 'mx-6',
    xl: 'mx-8'
  },
  my: {
    xs: 'my-1',
    sm: 'my-2',
    md: 'my-4',
    lg: 'my-6',
    xl: 'my-8'
  }
} as const;

// Responsive grid utilities
export const grid = {
  cols: {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
  },
  gap: {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8'
  }
} as const;

// Responsive flex utilities
export const flex = {
  direction: {
    row: 'flex-row',
    col: 'flex-col',
    'row-reverse': 'flex-row-reverse',
    'col-reverse': 'flex-col-reverse'
  },
  wrap: {
    nowrap: 'flex-nowrap',
    wrap: 'flex-wrap',
    'wrap-reverse': 'flex-wrap-reverse'
  },
  justify: {
    start: 'justify-start',
    end: 'justify-end',
    center: 'justify-center',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly'
  },
  align: {
    start: 'items-start',
    end: 'items-end',
    center: 'items-center',
    baseline: 'items-baseline',
    stretch: 'items-stretch'
  }
} as const;

// Responsive visibility utilities
export const visibility = {
  mobile: 'block sm:hidden',
  tablet: 'hidden sm:block lg:hidden',
  desktop: 'hidden lg:block',
  mobileTablet: 'block lg:hidden',
  tabletDesktop: 'hidden sm:block'
} as const;

// Responsive width utilities
export const width = {
  full: 'w-full',
  auto: 'w-auto',
  fit: 'w-fit',
  screen: 'w-screen',
  min: 'w-min',
  max: 'w-max',
  '1/2': 'w-1/2',
  '1/3': 'w-1/3',
  '2/3': 'w-2/3',
  '1/4': 'w-1/4',
  '3/4': 'w-3/4'
} as const;

// Responsive height utilities
export const height = {
  full: 'h-full',
  auto: 'h-auto',
  fit: 'h-fit',
  screen: 'h-screen',
  min: 'h-min',
  max: 'h-max',
  '1/2': 'h-1/2',
  '1/3': 'h-1/3',
  '2/3': 'h-2/3',
  '1/4': 'h-1/4',
  '3/4': 'h-3/4'
} as const;

// Responsive text utilities
export const text = {
  size: {
    xs: 'text-xs',
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
    '3xl': 'text-3xl'
  },
  align: {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
    justify: 'text-justify'
  },
  weight: {
    thin: 'font-thin',
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
    extrabold: 'font-extrabold',
    black: 'font-black'
  }
} as const;

// Hook for responsive breakpoint detection
export function useBreakpoint() {
  if (typeof window === 'undefined') {
    return 'desktop'; // Default for SSR
  }

  const width = window.innerWidth;
  
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

// Hook for device type detection
export function useDeviceType() {
  if (typeof window === 'undefined') {
    return 'desktop';
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  if (width >= 1024 && height > width) return 'desktop';
  return 'desktop';
}

// Utility function to get responsive class
export function getResponsiveClass(
  base: string,
  sm?: string,
  md?: string,
  lg?: string,
  xl?: string
): string {
  const classes = [base];
  if (sm) classes.push(`sm:${sm}`);
  if (md) classes.push(`md:${md}`);
  if (lg) classes.push(`lg:${lg}`);
  if (xl) classes.push(`xl:${xl}`);
  return classes.join(' ');
}

// Utility function to get responsive spacing
export function getResponsiveSpacing(
  mobile: keyof typeof spacing,
  tablet?: keyof typeof spacing,
  desktop?: keyof typeof spacing
): string {
  const classes = [`p-${mobile}`];
  if (tablet) classes.push(`sm:p-${tablet}`);
  if (desktop) classes.push(`lg:p-${desktop}`);
  return classes.join(' ');
}

// Utility function to get responsive font size
export function getResponsiveFontSize(
  size: keyof typeof fontSizes
): string {
  const sizes = fontSizes[size];
  return `text-${sizes.mobile} sm:text-${sizes.tablet} lg:text-${sizes.desktop}`;
}
