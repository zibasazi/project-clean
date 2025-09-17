// Advanced Responsive Design System - Mobile-First Approach
export interface Breakpoint {
  name: string;
  minWidth: number;
  maxWidth?: number;
  description: string;
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'wide';
  orientation?: 'portrait' | 'landscape';
}

export interface ResponsiveConfig {
  breakpoints: Breakpoint[];
  containerWidths: Record<string, number>;
  gridColumns: Record<string, number>;
  spacing: Record<string, number>;
  typography: Record<string, ResponsiveTypography>;
}

export interface ResponsiveTypography {
  fontSize: string;
  lineHeight: string;
  letterSpacing?: string;
  fontWeight?: string;
}

// Breakpoint System - Mobile First
export const BREAKPOINTS: Record<string, Breakpoint> = {
  xs: {
    name: 'Extra Small',
    minWidth: 0,
    maxWidth: 639,
    description: 'Mobile phones (portrait)',
    deviceType: 'mobile',
    orientation: 'portrait'
  },
  sm: {
    name: 'Small',
    minWidth: 640,
    maxWidth: 767,
    description: 'Mobile phones (landscape)',
    deviceType: 'mobile',
    orientation: 'landscape'
  },
  md: {
    name: 'Medium',
    minWidth: 768,
    maxWidth: 1023,
    description: 'Tablets (portrait)',
    deviceType: 'tablet',
    orientation: 'portrait'
  },
  lg: {
    name: 'Large',
    minWidth: 1024,
    maxWidth: 1279,
    description: 'Tablets (landscape) / Small desktops',
    deviceType: 'tablet',
    orientation: 'landscape'
  },
  xl: {
    name: 'Extra Large',
    minWidth: 1280,
    maxWidth: 1535,
    description: 'Desktop computers',
    deviceType: 'desktop'
  },
  '2xl': {
    name: '2X Large',
    minWidth: 1536,
    description: 'Large desktop computers',
    deviceType: 'wide'
  }
};

// Responsive Configuration
export const RESPONSIVE_CONFIG: ResponsiveConfig = {
  breakpoints: Object.values(BREAKPOINTS),
  containerWidths: {
    xs: 100, // 100% on mobile
    sm: 100,
    md: 100,
    lg: 1200, // Fixed width on desktop
    xl: 1200,
    '2xl': 1400
  },
  gridColumns: {
    xs: 4,
    sm: 6,
    md: 8,
    lg: 12,
    xl: 12,
    '2xl': 12
  },
  spacing: {
    xs: 16, // 16px base spacing on mobile
    sm: 20,
    md: 24,
    lg: 32,
    xl: 32,
    '2xl': 40
  },
  typography: {
    xs: {
      fontSize: '14px',
      lineHeight: '1.5',
      letterSpacing: '0.025em'
    },
    sm: {
      fontSize: '14px',
      lineHeight: '1.5',
      letterSpacing: '0.025em'
    },
    md: {
      fontSize: '16px',
      lineHeight: '1.6',
      letterSpacing: '0.025em'
    },
    lg: {
      fontSize: '16px',
      lineHeight: '1.6',
      letterSpacing: '0.025em'
    },
    xl: {
      fontSize: '18px',
      lineHeight: '1.6',
      letterSpacing: '0.025em'
    },
    '2xl': {
      fontSize: '18px',
      lineHeight: '1.6',
      letterSpacing: '0.025em'
    }
  }
};

// Responsive System Class
export class ResponsiveSystem {
  private currentBreakpoint: string = 'xs';
  private resizeObserver: ResizeObserver | null = null;
  private listeners: Map<string, (breakpoint: string) => void> = new Map();

  constructor() {
    this.initializeBreakpoint();
    this.setupResizeObserver();
  }

  // Initialize current breakpoint
  private initializeBreakpoint(): void {
    this.currentBreakpoint = this.getCurrentBreakpoint();
  }

  // Setup resize observer for breakpoint changes
  private setupResizeObserver(): void {
    if (typeof window === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      const newBreakpoint = this.getCurrentBreakpoint();
      if (newBreakpoint !== this.currentBreakpoint) {
        this.currentBreakpoint = newBreakpoint;
        this.notifyListeners(newBreakpoint);
      }
    });

    this.resizeObserver.observe(document.documentElement);
  }

  // Get current breakpoint based on window width
  getCurrentBreakpoint(): string {
    if (typeof window === 'undefined') return 'xs';
    
    const width = window.innerWidth;
    
    for (const [key, breakpoint] of Object.entries(BREAKPOINTS)) {
      if (width >= breakpoint.minWidth && 
          (breakpoint.maxWidth === undefined || width <= breakpoint.maxWidth)) {
        return key;
      }
    }
    
    return '2xl'; // Fallback to largest breakpoint
  }

  // Get breakpoint configuration
  getBreakpointConfig(breakpoint: string): Breakpoint | undefined {
    return BREAKPOINTS[breakpoint];
  }

  // Check if current breakpoint matches
  isBreakpoint(breakpoint: string): boolean {
    return this.currentBreakpoint === breakpoint;
  }

  // Check if current breakpoint is above minimum
  isAboveBreakpoint(breakpoint: string): boolean {
    const currentConfig = BREAKPOINTS[this.currentBreakpoint];
    const targetConfig = BREAKPOINTS[breakpoint];
    
    if (!currentConfig || !targetConfig) return false;
    
    return currentConfig.minWidth >= targetConfig.minWidth;
  }

  // Check if current breakpoint is below maximum
  isBelowBreakpoint(breakpoint: string): boolean {
    const currentConfig = BREAKPOINTS[this.currentBreakpoint];
    const targetConfig = BREAKPOINTS[breakpoint];
    
    if (!currentConfig || !targetConfig) return false;
    
    return currentConfig.minWidth <= (targetConfig.maxWidth || Infinity);
  }

  // Get responsive value based on breakpoint
  getResponsiveValue<T>(values: Partial<Record<string, T>>, fallback: T): T {
    // Try current breakpoint first
    if (values[this.currentBreakpoint] !== undefined) {
      return values[this.currentBreakpoint] as T;
    }

    // Try larger breakpoints
    const currentIndex = Object.keys(BREAKPOINTS).indexOf(this.currentBreakpoint);
    for (let i = currentIndex + 1; i < Object.keys(BREAKPOINTS).length; i++) {
      const breakpoint = Object.keys(BREAKPOINTS)[i];
      if (values[breakpoint] !== undefined) {
        return values[breakpoint] as T;
      }
    }

    // Try smaller breakpoints
    for (let i = currentIndex - 1; i >= 0; i--) {
      const breakpoint = Object.keys(BREAKPOINTS)[i];
      if (values[breakpoint] !== undefined) {
        return values[breakpoint] as T;
      }
    }

    return fallback;
  }

  // Get container width for current breakpoint
  getContainerWidth(): number {
    const width = RESPONSIVE_CONFIG.containerWidths[this.currentBreakpoint];
    return width || 100;
  }

  // Get grid columns for current breakpoint
  getGridColumns(): number {
    const columns = RESPONSIVE_CONFIG.gridColumns[this.currentBreakpoint];
    return columns || 12;
  }

  // Get spacing for current breakpoint
  getSpacing(): number {
    const spacing = RESPONSIVE_CONFIG.spacing[this.currentBreakpoint];
    return spacing || 16;
  }

  // Get typography configuration for current breakpoint
  getTypography(): ResponsiveTypography {
    const typography = RESPONSIVE_CONFIG.typography[this.currentBreakpoint];
    return typography || RESPONSIVE_CONFIG.typography.xs;
  }

  // Generate responsive CSS classes
  generateResponsiveClasses(baseClass: string, responsiveValues: Record<string, string>): string {
    const classes = [baseClass];
    
    Object.entries(responsiveValues).forEach(([breakpoint, value]) => {
      if (breakpoint === 'xs') {
        classes.push(`${baseClass}-${value}`);
      } else {
        classes.push(`${baseClass}-${breakpoint}-${value}`);
      }
    });
    
    return classes.join(' ');
  }

  // Generate responsive CSS custom properties
  generateResponsiveCSS(): string {
    let css = ':root {\n';
    
    // Generate CSS custom properties for each breakpoint
    Object.entries(BREAKPOINTS).forEach(([key, breakpoint]) => {
      const config = RESPONSIVE_CONFIG;
      const containerWidth = config.containerWidths[key];
      const gridColumns = config.gridColumns[key];
      const spacing = config.spacing[key];
      const typography = config.typography[key];
      
      css += `  /* ${breakpoint.name} (${breakpoint.minWidth}px${breakpoint.maxWidth ? ` - ${breakpoint.maxWidth}px` : '+') */\n`;
      css += `  --container-width-${key}: ${containerWidth}${typeof containerWidth === 'number' ? 'px' : '%'};\n`;
      css += `  --grid-columns-${key}: ${gridColumns};\n`;
      css += `  --spacing-${key}: ${spacing}px;\n`;
      css += `  --font-size-${key}: ${typography.fontSize};\n`;
      css += `  --line-height-${key}: ${typography.lineHeight};\n`;
      if (typography.letterSpacing) {
        css += `  --letter-spacing-${key}: ${typography.letterSpacing};\n`;
      }
      if (typography.fontWeight) {
        css += `  --font-weight-${key}: ${typography.fontWeight};\n`;
      }
      css += '\n';
    });
    
    css += '}\n\n';
    
    // Generate media queries
    Object.entries(BREAKPOINTS).forEach(([key, breakpoint]) => {
      if (key === 'xs') return; // xs is default
      
      css += `@media (min-width: ${breakpoint.minWidth}px) {\n`;
      css += `  :root {\n`;
      css += `    --container-width: var(--container-width-${key});\n`;
      css += `    --grid-columns: var(--grid-columns-${key});\n`;
      css += `    --spacing: var(--spacing-${key});\n`;
      css += `    --font-size: var(--font-size-${key});\n`;
      css += `    --line-height: var(--line-height-${key});\n`;
      if (breakpoint.maxWidth) {
        css += `    --letter-spacing: var(--letter-spacing-${key});\n`;
      }
      if (breakpoint.maxWidth) {
        css += `    --font-weight: var(--font-weight-${key});\n`;
      }
      css += `  }\n`;
      css += `}\n\n`;
    });
    
    return css;
  }

  // Add breakpoint change listener
  addBreakpointListener(id: string, callback: (breakpoint: string) => void): void {
    this.listeners.set(id, callback);
  }

  // Remove breakpoint change listener
  removeBreakpointListener(id: string): void {
    this.listeners.delete(id);
  }

  // Notify all listeners of breakpoint change
  private notifyListeners(breakpoint: string): void {
    this.listeners.forEach(callback => callback(breakpoint));
  }

  // Get device type
  getDeviceType(): string {
    const config = BREAKPOINTS[this.currentBreakpoint];
    return config?.deviceType || 'mobile';
  }

  // Check if device is mobile
  isMobile(): boolean {
    return this.getDeviceType() === 'mobile';
  }

  // Check if device is tablet
  isTablet(): boolean {
    return this.getDeviceType() === 'tablet';
  }

  // Check if device is desktop
  isDesktop(): boolean {
    return this.getDeviceType() === 'desktop' || this.getDeviceType() === 'wide';
  }

  // Check if device is touch-enabled
  isTouchDevice(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  // Get orientation
  getOrientation(): 'portrait' | 'landscape' {
    if (typeof window === 'undefined') return 'portrait';
    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }

  // Check if orientation is portrait
  isPortrait(): boolean {
    return this.getOrientation() === 'portrait';
  }

  // Check if orientation is landscape
  isLandscape(): boolean {
    return this.getOrientation() === 'landscape';
  }

  // Generate responsive image sizes
  generateImageSizes(): string {
    const sizes = Object.entries(BREAKPOINTS)
      .map(([key, breakpoint]) => {
        const containerWidth = RESPONSIVE_CONFIG.containerWidths[key];
        const width = typeof containerWidth === 'number' ? containerWidth : 100;
        return `(min-width: ${breakpoint.minWidth}px) ${width}vw`;
      })
      .join(', ');
    
    return sizes;
  }

  // Generate responsive font sizes
  generateResponsiveFontSizes(): Record<string, string> {
    const fontSizes: Record<string, string> = {};
    
    Object.entries(RESPONSIVE_CONFIG.typography).forEach(([key, typography]) => {
      fontSizes[key] = typography.fontSize;
    });
    
    return fontSizes;
  }

  // Cleanup
  destroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    this.listeners.clear();
  }
}

// Export responsive system
export const responsiveSystem = new ResponsiveSystem();
