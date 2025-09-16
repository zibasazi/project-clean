/**
 * Wireframe Documentation and Guidelines
 */

export const WIREFRAME_GUIDELINES = {
  // Golden Ratio Constants
  GOLDEN_RATIO: 1.618,
  GOLDEN_RATIO_INVERSE: 0.618,
  
  // Spacing Scale (based on golden ratio)
  SPACING_SCALE: {
    xs: 4,      // 4px
    sm: 6.472,  // 4 * 1.618
    md: 10.472, // 6.472 * 1.618
    lg: 16.944, // 10.472 * 1.618
    xl: 27.416, // 16.944 * 1.618
    '2xl': 44.36, // 27.416 * 1.618
    '3xl': 71.776, // 44.36 * 1.618
    '4xl': 116.136, // 71.776 * 1.618
    '5xl': 187.912, // 116.136 * 1.618
  },
  
  // Typography Scale (based on golden ratio)
  TYPOGRAPHY_SCALE: {
    xs: 12,     // 12px
    sm: 19.416, // 12 * 1.618
    md: 31.416, // 19.416 * 1.618
    lg: 50.832, // 31.416 * 1.618
    xl: 82.248, // 50.832 * 1.618
    '2xl': 133.08, // 82.248 * 1.618
    '3xl': 215.328, // 133.08 * 1.618
    '4xl': 348.408, // 215.328 * 1.618
    '5xl': 563.736, // 348.408 * 1.618
  },
  
  // Color Palette (with golden ratio proportions)
  COLOR_PALETTE: {
    primary: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
    },
    secondary: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
    accent: {
      50: '#fefce8',
      100: '#fef9c3',
      200: '#fef08a',
      300: '#fde047',
      400: '#facc15',
      500: '#eab308',
      600: '#ca8a04',
      700: '#a16207',
      800: '#854d0e',
      900: '#713f12',
    },
  },
  
  // Breakpoints (with golden ratio proportions)
  BREAKPOINTS: {
    xs: '320px',
    sm: '640px',   // 320 * 2
    md: '1036px',  // 640 * 1.618
    lg: '1676px',  // 1036 * 1.618
    xl: '2712px',  // 1676 * 1.618
  },
  
  // Component Guidelines
  COMPONENT_GUIDELINES: {
    // Button Guidelines
    button: {
      minHeight: 44, // Minimum touch target size
      padding: {
        sm: '8px 16px',
        md: '12px 24px',
        lg: '16px 32px',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
      fontSize: {
        sm: '14px',
        md: '16px',
        lg: '18px',
      },
    },
    
    // Card Guidelines
    card: {
      padding: {
        sm: '16px',
        md: '24px',
        lg: '32px',
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
      },
      shadow: {
        sm: '0 1px 3px rgba(0, 0, 0, 0.1)',
        md: '0 4px 6px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px rgba(0, 0, 0, 0.1)',
      },
    },
    
    // Form Guidelines
    form: {
      inputHeight: 44, // Minimum touch target size
      labelSpacing: 8,
      fieldSpacing: 16,
      groupSpacing: 24,
    },
    
    // Navigation Guidelines
    navigation: {
      itemHeight: 44, // Minimum touch target size
      itemSpacing: 8,
      groupSpacing: 16,
      iconSize: 20,
    },
    
    // Modal Guidelines
    modal: {
      minWidth: 320,
      maxWidth: 600,
      padding: 24,
      borderRadius: 12,
      backdropBlur: 8,
    },
    
    // Table Guidelines
    table: {
      cellPadding: '12px 16px',
      headerHeight: 48,
      rowHeight: 44,
      borderWidth: 1,
    },
    
    // List Guidelines
    list: {
      itemHeight: 44,
      itemSpacing: 8,
      groupSpacing: 16,
      iconSize: 20,
    },
    
    // Image Guidelines
    image: {
      aspectRatios: {
        square: '1:1',
        golden: '1.618:1',
        landscape: '16:9',
        portrait: '3:4',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
    },
    
    // Chat Guidelines
    chat: {
      messageSpacing: 8,
      bubblePadding: '12px 16px',
      avatarSize: 32,
      timestampSize: 12,
    },
    
    // Dashboard Guidelines
    dashboard: {
      widgetSpacing: 16,
      widgetPadding: 24,
      gridGap: 16,
      sidebarWidth: 256,
    },
    
    // Search Guidelines
    search: {
      inputHeight: 44,
      resultSpacing: 8,
      resultPadding: '12px 16px',
      iconSize: 20,
    },
    
    // Profile Guidelines
    profile: {
      avatarSize: 80,
      headerHeight: 200,
      sectionSpacing: 24,
      fieldSpacing: 16,
    },
    
    // Request Guidelines
    request: {
      cardSpacing: 16,
      cardPadding: 20,
      imageSize: 120,
      titleSize: 18,
    },
    
    // Business Guidelines
    business: {
      cardSpacing: 16,
      cardPadding: 20,
      logoSize: 60,
      titleSize: 16,
    },
    
    // Admin Guidelines
    admin: {
      sidebarWidth: 256,
      headerHeight: 64,
      contentPadding: 24,
      tableSpacing: 16,
    },
    
    // Mobile Guidelines
    mobile: {
      touchTarget: 44,
      safeArea: 20,
      dockHeight: 80,
      headerHeight: 56,
    },
  },
  
  // Animation Guidelines
  ANIMATION_GUIDELINES: {
    // Duration (based on golden ratio)
    duration: {
      fast: 150,    // 150ms
      normal: 300,  // 300ms (150 * 2)
      slow: 500,    // 500ms (300 * 1.618)
      slower: 800,  // 800ms (500 * 1.618)
      slowest: 1300, // 1300ms (800 * 1.618)
    },
    
    // Easing Functions
    easing: {
      linear: 'linear',
      ease: 'ease-in-out',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
      cubicBezier: 'cubic-bezier(0.4, 0, 0.2, 1)',
      golden: 'cubic-bezier(0.618, 0, 0.382, 1)',
    },
    
    // Animation Types
    types: {
      fade: 'opacity',
      slide: 'transform',
      scale: 'transform',
      rotate: 'transform',
      bounce: 'transform',
      pulse: 'opacity',
      shake: 'transform',
      wiggle: 'transform',
      flip: 'transform',
      zoom: 'transform',
    },
  },
  
  // Accessibility Guidelines
  ACCESSIBILITY_GUIDELINES: {
    // Color Contrast
    contrast: {
      AA: 4.5,
      AAA: 7,
    },
    
    // Focus Indicators
    focus: {
      outlineWidth: 2,
      outlineOffset: 2,
      outlineColor: '#3b82f6',
    },
    
    // Touch Targets
    touch: {
      minSize: 44,
      minSpacing: 8,
    },
    
    // Typography
    typography: {
      minSize: 16,
      lineHeight: 1.5,
      letterSpacing: 0.5,
    },
  },
  
  // Responsive Guidelines
  RESPONSIVE_GUIDELINES: {
    // Container Widths
    container: {
      xs: '100%',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    
    // Grid System
    grid: {
      columns: 12,
      gap: 16,
      margin: 16,
    },
    
    // Spacing
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      '2xl': 48,
    },
  },
  
  // Performance Guidelines
  PERFORMANCE_GUIDELINES: {
    // Image Optimization
    images: {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 85,
      format: 'webp',
    },
    
    // Animation Performance
    animations: {
      useTransform: true,
      useOpacity: true,
      avoidLayout: true,
      preferGPU: true,
    },
    
    // Bundle Size
    bundle: {
      maxSize: 250, // KB
      chunkSize: 100, // KB
      lazyLoad: true,
    },
  },
  
  // Testing Guidelines
  TESTING_GUIDELINES: {
    // Unit Tests
    unit: {
      coverage: 80,
      framework: 'Jest',
      assertions: 'expect',
    },
    
    // Integration Tests
    integration: {
      framework: 'Testing Library',
      environment: 'jsdom',
    },
    
    // E2E Tests
    e2e: {
      framework: 'Playwright',
      browsers: ['chromium', 'firefox', 'webkit'],
    },
    
    // Accessibility Tests
    a11y: {
      framework: 'axe-core',
      level: 'AA',
    },
  },
  
  // Documentation Guidelines
  DOCUMENTATION_GUIDELINES: {
    // Code Comments
    comments: {
      functions: true,
      classes: true,
      complex: true,
      todos: true,
    },
    
    // README
    readme: {
      sections: [
        'Overview',
        'Installation',
        'Usage',
        'API Reference',
        'Examples',
        'Contributing',
        'License',
      ],
    },
    
    // Storybook
    storybook: {
      stories: true,
      controls: true,
      docs: true,
      accessibility: true,
    },
  },
};

// Wireframe Utility Functions
export const WireframeUtils = {
  // Calculate golden ratio proportions
  goldenRatio: (base: number): number => base * WIREFRAME_GUIDELINES.GOLDEN_RATIO,
  
  // Calculate inverse golden ratio proportions
  goldenRatioInverse: (base: number): number => base * WIREFRAME_GUIDELINES.GOLDEN_RATIO_INVERSE,
  
  // Get spacing value
  getSpacing: (size: keyof typeof WIREFRAME_GUIDELINES.SPACING_SCALE): number => 
    WIREFRAME_GUIDELINES.SPACING_SCALE[size],
  
  // Get typography size
  getTypographySize: (size: keyof typeof WIREFRAME_GUIDELINES.TYPOGRAPHY_SCALE): number => 
    WIREFRAME_GUIDELINES.TYPOGRAPHY_SCALE[size],
  
  // Get breakpoint value
  getBreakpoint: (size: keyof typeof WIREFRAME_GUIDELINES.BREAKPOINTS): string => 
    WIREFRAME_GUIDELINES.BREAKPOINTS[size],
  
  // Get component guidelines
  getComponentGuidelines: (component: keyof typeof WIREFRAME_GUIDELINES.COMPONENT_GUIDELINES) => 
    WIREFRAME_GUIDELINES.COMPONENT_GUIDELINES[component],
  
  // Get animation duration
  getAnimationDuration: (speed: keyof typeof WIREFRAME_GUIDELINES.ANIMATION_GUIDELINES.duration): number => 
    WIREFRAME_GUIDELINES.ANIMATION_GUIDELINES.duration[speed],
  
  // Get animation easing
  getAnimationEasing: (type: keyof typeof WIREFRAME_GUIDELINES.ANIMATION_GUIDELINES.easing): string => 
    WIREFRAME_GUIDELINES.ANIMATION_GUIDELINES.easing[type],
  
  // Check if value follows golden ratio
  isGoldenRatio: (a: number, b: number): boolean => 
    Math.abs(a / b - WIREFRAME_GUIDELINES.GOLDEN_RATIO) < 0.01,
  
  // Calculate golden ratio sequence
  goldenRatioSequence: (start: number, count: number): number[] => {
    const sequence = [start];
    for (let i = 1; i < count; i++) {
      sequence.push(sequence[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return sequence;
  },
  
  // Calculate golden ratio grid
  goldenRatioGrid: (containerWidth: number, columns: number): number[] => {
    const totalRatio = Math.pow(WIREFRAME_GUIDELINES.GOLDEN_RATIO, columns - 1);
    const baseWidth = containerWidth / totalRatio;
    const widths = [baseWidth];
    
    for (let i = 1; i < columns; i++) {
      widths.push(widths[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    
    return widths;
  },
  
  // Calculate golden ratio spacing
  goldenRatioSpacing: (base: number, count: number): number[] => {
    const spacing = [base];
    for (let i = 1; i < count; i++) {
      spacing.push(spacing[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return spacing;
  },
  
  // Calculate golden ratio typography scale
  goldenRatioTypography: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio animation timing
  goldenRatioAnimation: (base: number, count: number): number[] => {
    const timing = [base];
    for (let i = 1; i < count; i++) {
      timing.push(timing[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return timing;
  },
  
  // Calculate golden ratio color palette
  goldenRatioColor: (base: number, count: number): number[] => {
    const colors = [base];
    for (let i = 1; i < count; i++) {
      colors.push(colors[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return colors;
  },
  
  // Calculate golden ratio layout
  goldenRatioLayout: (containerWidth: number, containerHeight: number): {
    width: number;
    height: number;
    x: number;
    y: number;
  } => {
    const ratio = WIREFRAME_GUIDELINES.GOLDEN_RATIO;
    const width = containerWidth / ratio;
    const height = containerHeight / ratio;
    const x = (containerWidth - width) / 2;
    const y = (containerHeight - height) / 2;
    
    return { width, height, x, y };
  },
  
  // Calculate golden ratio responsive breakpoints
  goldenRatioBreakpoints: (base: number, count: number): number[] => {
    const breakpoints = [base];
    for (let i = 1; i < count; i++) {
      breakpoints.push(breakpoints[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return breakpoints;
  },
  
  // Calculate golden ratio component sizing
  goldenRatioComponent: (base: number, count: number): number[] => {
    const sizes = [base];
    for (let i = 1; i < count; i++) {
      sizes.push(sizes[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return sizes;
  },
  
  // Calculate golden ratio spacing scale
  goldenRatioSpacingScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio typography scale
  goldenRatioTypographyScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio animation scale
  goldenRatioAnimationScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio color scale
  goldenRatioColorScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio layout scale
  goldenRatioLayoutScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio responsive scale
  goldenRatioResponsiveScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio component scale
  goldenRatioComponentScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio spacing scale
  goldenRatioSpacingScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio typography scale
  goldenRatioTypographyScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio animation scale
  goldenRatioAnimationScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio color scale
  goldenRatioColorScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio layout scale
  goldenRatioLayoutScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio responsive scale
  goldenRatioResponsiveScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
  
  // Calculate golden ratio component scale
  goldenRatioComponentScale: (base: number, count: number): number[] => {
    const scale = [base];
    for (let i = 1; i < count; i++) {
      scale.push(scale[i - 1] * WIREFRAME_GUIDELINES.GOLDEN_RATIO);
    }
    return scale;
  },
};

export default WIREFRAME_GUIDELINES;
