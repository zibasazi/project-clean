'use client';

import { useState, useEffect } from 'react';
import { useMediaQuery } from 'usehooks-ts';

// Breakpoint definitions
export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof breakpoints;

// Hook for responsive breakpoints
export function useResponsive() {
  const isXs = useMediaQuery(`(max-width: ${breakpoints.sm - 1}px)`);
  const isSm = useMediaQuery(`(min-width: ${breakpoints.sm}px) and (max-width: ${breakpoints.md - 1}px)`);
  const isMd = useMediaQuery(`(min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg - 1}px)`);
  const isLg = useMediaQuery(`(min-width: ${breakpoints.lg}px) and (max-width: ${breakpoints.xl - 1}px)`);
  const isXl = useMediaQuery(`(min-width: ${breakpoints.xl}px) and (max-width: ${breakpoints['2xl'] - 1}px)`);
  const is2Xl = useMediaQuery(`(min-width: ${breakpoints['2xl']}px)`);

  const isMobile = isXs;
  const isTablet = isSm || isMd;
  const isDesktop = isLg || isXl || is2Xl;

  const currentBreakpoint: Breakpoint = (() => {
    if (is2Xl) return '2xl';
    if (isXl) return 'xl';
    if (isLg) return 'lg';
    if (isMd) return 'md';
    if (isSm) return 'sm';
    return 'xs';
  })();

  return {
    // Individual breakpoints
    isXs,
    isSm,
    isMd,
    isLg,
    isXl,
    is2Xl,
    
    // Device categories
    isMobile,
    isTablet,
    isDesktop,
    
    // Current breakpoint
    currentBreakpoint,
    
    // Breakpoint values
    breakpoints,
  };
}

// Hook for specific breakpoint queries
export function useBreakpoint(breakpoint: Breakpoint, direction: 'up' | 'down' = 'up') {
  const query = direction === 'up' 
    ? `(min-width: ${breakpoints[breakpoint]}px)`
    : `(max-width: ${breakpoints[breakpoint] - 1}px)`;
    
  return useMediaQuery(query);
}

// Hook for container queries (when supported)
export function useContainerQuery(selector: string, width: number) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const element = document.querySelector(selector);
    if (!element) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setMatches(entry.contentRect.width >= width);
      }
    });

    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, [selector, width]);

  return matches;
}

// Hook for responsive values
export function useResponsiveValue<T>(values: Partial<Record<Breakpoint, T>>, defaultValue: T): T {
  const { currentBreakpoint } = useResponsive();
  
  // Find the appropriate value for current breakpoint
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint);
  
  // Look for the closest breakpoint value (current or smaller)
  for (let i = currentIndex; i >= 0; i--) {
    const breakpoint = breakpointOrder[i];
    if (values[breakpoint] !== undefined) {
      return values[breakpoint]!;
    }
  }
  
  return defaultValue;
}

// Hook for responsive classes
export function useResponsiveClasses(classes: Partial<Record<Breakpoint, string>>): string {
  const { currentBreakpoint } = useResponsive();
  
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint);
  
  // Collect all applicable classes
  const applicableClasses: string[] = [];
  
  for (let i = 0; i <= currentIndex; i++) {
    const breakpoint = breakpointOrder[i];
    if (classes[breakpoint]) {
      applicableClasses.push(classes[breakpoint]!);
    }
  }
  
  return applicableClasses.join(' ');
}

// Utility function for responsive values
export function getResponsiveValue<T>(
  values: Partial<Record<Breakpoint, T>>, 
  currentBreakpoint: Breakpoint, 
  defaultValue: T
): T {
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint);
  
  for (let i = currentIndex; i >= 0; i--) {
    const breakpoint = breakpointOrder[i];
    if (values[breakpoint] !== undefined) {
      return values[breakpoint]!;
    }
  }
  
  return defaultValue;
}

// Utility function for responsive classes
export function getResponsiveClasses(
  classes: Partial<Record<Breakpoint, string>>, 
  currentBreakpoint: Breakpoint
): string {
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint);
  
  const applicableClasses: string[] = [];
  
  for (let i = 0; i <= currentIndex; i++) {
    const breakpoint = breakpointOrder[i];
    if (classes[breakpoint]) {
      applicableClasses.push(classes[breakpoint]!);
    }
  }
  
  return applicableClasses.join(' ');
}
