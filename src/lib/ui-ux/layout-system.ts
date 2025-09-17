// Advanced Layout System - Responsive & Accessible Design
export interface LayoutBreakpoint {
  name: string;
  minWidth: number;
  maxWidth?: number;
  description: string;
  usage: string;
  columns: number;
  gutter: number;
  margin: number;
}

export interface LayoutGrid {
  name: string;
  breakpoint: string;
  columns: number;
  gutter: number;
  margin: number;
  maxWidth: number;
  description: string;
  usage: string;
}

export interface LayoutContainer {
  name: string;
  maxWidth: number;
  padding: number;
  description: string;
  usage: string;
  responsive: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
}

// Layout Breakpoints
export const LAYOUT_BREAKPOINTS: Record<string, LayoutBreakpoint> = {
  'xs': {
    name: 'Extra Small',
    minWidth: 0,
    maxWidth: 575,
    description: 'Mobile phones in portrait',
    usage: 'Mobile-first design, small screens',
    columns: 4,
    gutter: 16,
    margin: 16
  },
  'sm': {
    name: 'Small',
    minWidth: 576,
    maxWidth: 767,
    description: 'Mobile phones in landscape',
    usage: 'Large mobile screens, small tablets',
    columns: 6,
    gutter: 20,
    margin: 20
  },
  'md': {
    name: 'Medium',
    minWidth: 768,
    maxWidth: 991,
    description: 'Tablets in portrait',
    usage: 'Tablet design, medium screens',
    columns: 8,
    gutter: 24,
    margin: 24
  },
  'lg': {
    name: 'Large',
    minWidth: 992,
    maxWidth: 1199,
    description: 'Tablets in landscape, small desktops',
    usage: 'Desktop design, large screens',
    columns: 12,
    gutter: 32,
    margin: 32
  },
  'xl': {
    name: 'Extra Large',
    minWidth: 1200,
    maxWidth: 1399,
    description: 'Large desktops',
    usage: 'Large desktop design, wide screens',
    columns: 12,
    gutter: 40,
    margin: 40
  },
  '2xl': {
    name: '2X Large',
    minWidth: 1400,
    description: 'Extra large desktops',
    usage: 'Ultra-wide screens, large displays',
    columns: 12,
    gutter: 48,
    margin: 48
  }
};

// Layout Grids
export const LAYOUT_GRIDS: Record<string, LayoutGrid> = {
  'mobile-grid': {
    name: 'Mobile Grid',
    breakpoint: 'xs',
    columns: 4,
    gutter: 16,
    margin: 16,
    maxWidth: 575,
    description: '4-column grid for mobile devices',
    usage: 'Mobile-first layouts, small screens'
  },
  'tablet-grid': {
    name: 'Tablet Grid',
    breakpoint: 'md',
    columns: 8,
    gutter: 24,
    margin: 24,
    maxWidth: 991,
    description: '8-column grid for tablets',
    usage: 'Tablet layouts, medium screens'
  },
  'desktop-grid': {
    name: 'Desktop Grid',
    breakpoint: 'lg',
    columns: 12,
    gutter: 32,
    margin: 32,
    maxWidth: 1200,
    description: '12-column grid for desktops',
    usage: 'Desktop layouts, large screens'
  },
  'wide-grid': {
    name: 'Wide Grid',
    breakpoint: 'xl',
    columns: 12,
    gutter: 40,
    margin: 40,
    maxWidth: 1400,
    description: '12-column grid for wide screens',
    usage: 'Wide screen layouts, large displays'
  }
};

// Layout Containers
export const LAYOUT_CONTAINERS: Record<string, LayoutContainer> = {
  'container-sm': {
    name: 'Small Container',
    maxWidth: 640,
    padding: 16,
    description: 'Small container for mobile content',
    usage: 'Mobile layouts, narrow content',
    responsive: {
      mobile: 16,
      tablet: 20,
      desktop: 24
    }
  },
  'container-md': {
    name: 'Medium Container',
    maxWidth: 768,
    padding: 24,
    description: 'Medium container for tablet content',
    usage: 'Tablet layouts, medium content',
    responsive: {
      mobile: 20,
      tablet: 24,
      desktop: 32
    }
  },
  'container-lg': {
    name: 'Large Container',
    maxWidth: 1024,
    padding: 32,
    description: 'Large container for desktop content',
    usage: 'Desktop layouts, wide content',
    responsive: {
      mobile: 24,
      tablet: 32,
      desktop: 40
    }
  },
  'container-xl': {
    name: 'Extra Large Container',
    maxWidth: 1280,
    padding: 40,
    description: 'Extra large container for wide content',
    usage: 'Wide layouts, maximum content width',
    responsive: {
      mobile: 32,
      tablet: 40,
      desktop: 48
    }
  },
  'container-full': {
    name: 'Full Width Container',
    maxWidth: 100,
    padding: 0,
    description: 'Full width container',
    usage: 'Hero sections, full-width content',
    responsive: {
      mobile: 0,
      tablet: 0,
      desktop: 0
    }
  }
};

// Layout System Manager
export class LayoutSystemManager {
  private breakpoints: Map<string, LayoutBreakpoint> = new Map();
  private grids: Map<string, LayoutGrid> = new Map();
  private containers: Map<string, LayoutContainer> = new Map();

  constructor() {
    this.initializeBreakpoints();
    this.initializeGrids();
    this.initializeContainers();
  }

  private initializeBreakpoints(): void {
    Object.entries(LAYOUT_BREAKPOINTS).forEach(([key, breakpoint]) => {
      this.breakpoints.set(key, breakpoint);
    });
  }

  private initializeGrids(): void {
    Object.entries(LAYOUT_GRIDS).forEach(([key, grid]) => {
      this.grids.set(key, grid);
    });
  }

  private initializeContainers(): void {
    Object.entries(LAYOUT_CONTAINERS).forEach(([key, container]) => {
      this.containers.set(key, container);
    });
  }

  // Get breakpoint
  getBreakpoint(name: string): LayoutBreakpoint | undefined {
    return this.breakpoints.get(name);
  }

  // Get all breakpoints
  getAllBreakpoints(): LayoutBreakpoint[] {
    return Array.from(this.breakpoints.values());
  }

  // Get grid
  getGrid(name: string): LayoutGrid | undefined {
    return this.grids.get(name);
  }

  // Get all grids
  getAllGrids(): LayoutGrid[] {
    return Array.from(this.grids.values());
  }

  // Get container
  getContainer(name: string): LayoutContainer | undefined {
    return this.containers.get(name);
  }

  // Get all containers
  getAllContainers(): LayoutContainer[] {
    return Array.from(this.containers.values());
  }

  // Generate CSS custom properties
  generateCSSVariables(): string {
    let css = ':root {\n';
    
    // Breakpoints
    css += '  /* Breakpoints */\n';
    Object.entries(LAYOUT_BREAKPOINTS).forEach(([key, breakpoint]) => {
      css += `  --breakpoint-${key}: ${breakpoint.minWidth}px;\n`;
      if (breakpoint.maxWidth) {
        css += `  --breakpoint-${key}-max: ${breakpoint.maxWidth}px;\n`;
      }
    });
    
    // Grid system
    css += '\n  /* Grid System */\n';
    Object.entries(LAYOUT_GRIDS).forEach(([key, grid]) => {
      css += `  --grid-${key}-columns: ${grid.columns};\n`;
      css += `  --grid-${key}-gutter: ${grid.gutter}px;\n`;
      css += `  --grid-${key}-margin: ${grid.margin}px;\n`;
    });
    
    // Containers
    css += '\n  /* Containers */\n';
    Object.entries(LAYOUT_CONTAINERS).forEach(([key, container]) => {
      css += `  --container-${key}-max-width: ${container.maxWidth}px;\n`;
      css += `  --container-${key}-padding: ${container.padding}px;\n`;
    });
    
    css += '}\n\n';
    
    // Responsive breakpoints
    Object.entries(LAYOUT_BREAKPOINTS).forEach(([key, breakpoint]) => {
      if (breakpoint.maxWidth) {
        css += `@media (max-width: ${breakpoint.maxWidth}px) {\n`;
        css += '  :root {\n';
        css += `    --current-breakpoint: ${key};\n`;
        css += '  }\n';
        css += '}\n\n';
      } else {
        css += `@media (min-width: ${breakpoint.minWidth}px) {\n`;
        css += '  :root {\n';
        css += `    --current-breakpoint: ${key};\n`;
        css += '  }\n';
        css += '}\n\n';
      }
    });
    
    return css;
  }

  // Generate grid CSS
  generateGridCSS(): string {
    let css = '';
    
    // Grid container
    css += '.grid {\n';
    css += '  display: grid;\n';
    css += '  gap: var(--grid-gutter, 24px);\n';
    css += '  margin: 0 auto;\n';
    css += '  max-width: var(--container-max-width, 1200px);\n';
    css += '  padding: 0 var(--container-padding, 24px);\n';
    css += '}\n\n';
    
    // Grid columns
    css += '.grid-cols-1 { grid-template-columns: repeat(1, 1fr); }\n';
    css += '.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }\n';
    css += '.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }\n';
    css += '.grid-cols-4 { grid-template-columns: repeat(4, 1fr); }\n';
    css += '.grid-cols-6 { grid-template-columns: repeat(6, 1fr); }\n';
    css += '.grid-cols-8 { grid-template-columns: repeat(8, 1fr); }\n';
    css += '.grid-cols-12 { grid-template-columns: repeat(12, 1fr); }\n\n';
    
    // Grid spans
    css += '.col-span-1 { grid-column: span 1; }\n';
    css += '.col-span-2 { grid-column: span 2; }\n';
    css += '.col-span-3 { grid-column: span 3; }\n';
    css += '.col-span-4 { grid-column: span 4; }\n';
    css += '.col-span-6 { grid-column: span 6; }\n';
    css += '.col-span-8 { grid-column: span 8; }\n';
    css += '.col-span-12 { grid-column: span 12; }\n\n';
    
    // Responsive grid
    Object.entries(LAYOUT_BREAKPOINTS).forEach(([key, breakpoint]) => {
      if (breakpoint.maxWidth) {
        css += `@media (max-width: ${breakpoint.maxWidth}px) {\n`;
        css += `  .grid-cols-${breakpoint.columns} { grid-template-columns: repeat(${breakpoint.columns}, 1fr); }\n`;
        css += '}\n\n';
      }
    });
    
    return css;
  }

  // Generate container CSS
  generateContainerCSS(): string {
    let css = '';
    
    Object.entries(LAYOUT_CONTAINERS).forEach(([key, container]) => {
      css += `.container-${key} {\n`;
      css += `  max-width: ${container.maxWidth}px;\n`;
      css += `  padding: 0 ${container.padding}px;\n`;
      css += '  margin: 0 auto;\n';
      css += '}\n\n';
    });
    
    // Responsive containers
    Object.entries(LAYOUT_CONTAINERS).forEach(([key, container]) => {
      css += `@media (max-width: 768px) {\n`;
      css += `  .container-${key} {\n`;
      css += `    padding: 0 ${container.responsive.mobile}px;\n`;
      css += '  }\n';
      css += '}\n\n';
      
      css += `@media (min-width: 769px) and (max-width: 1024px) {\n`;
      css += `  .container-${key} {\n`;
      css += `    padding: 0 ${container.responsive.tablet}px;\n`;
      css += '  }\n';
      css += '}\n\n';
      
      css += `@media (min-width: 1025px) {\n`;
      css += `  .container-${key} {\n`;
      css += `    padding: 0 ${container.responsive.desktop}px;\n`;
      css += '  }\n';
      css += '}\n\n';
    });
    
    return css;
  }

  // Generate Tailwind config
  generateTailwindConfig(): object {
    const screens: Record<string, string> = {};
    const maxWidth: Record<string, string> = {};
    const spacing: Record<string, string> = {};
    
    // Breakpoints
    Object.entries(LAYOUT_BREAKPOINTS).forEach(([key, breakpoint]) => {
      screens[key] = `${breakpoint.minWidth}px`;
    });
    
    // Containers
    Object.entries(LAYOUT_CONTAINERS).forEach(([key, container]) => {
      maxWidth[`container-${key}`] = `${container.maxWidth}px`;
    });
    
    // Spacing
    Object.entries(LAYOUT_BREAKPOINTS).forEach(([key, breakpoint]) => {
      spacing[`gutter-${key}`] = `${breakpoint.gutter}px`;
      spacing[`margin-${key}`] = `${breakpoint.margin}px`;
    });
    
    return {
      theme: {
        extend: {
          screens,
          maxWidth,
          spacing
        }
      }
    };
  }

  // Generate accessibility CSS
  generateAccessibilityCSS(): string {
    let css = '';
    
    // Focus management
    css += '.grid:focus-within {\n';
    css += '  outline: 2px solid #3b82f6;\n';
    css += '  outline-offset: 2px;\n';
    css += '}\n\n';
    
    // High contrast mode
    css += '@media (prefers-contrast: high) {\n';
    css += '  .grid {\n';
    css += '    border: 1px solid currentColor;\n';
    css += '  }\n';
    css += '  .grid > * {\n';
    css += '    border: 1px solid currentColor;\n';
    css += '  }\n';
    css += '}\n\n';
    
    // Reduced motion
    css += '@media (prefers-reduced-motion: reduce) {\n';
    css += '  .grid {\n';
    css += '    transition: none !important;\n';
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate layout report
  generateLayoutReport(): object {
    const breakpoints = Array.from(this.breakpoints.values());
    const grids = Array.from(this.grids.values());
    const containers = Array.from(this.containers.values());
    
    const report = {
      totalBreakpoints: breakpoints.length,
      totalGrids: grids.length,
      totalContainers: containers.length,
      responsive: {
        mobile: breakpoints.filter(b => b.minWidth < 768).length,
        tablet: breakpoints.filter(b => b.minWidth >= 768 && b.minWidth < 1024).length,
        desktop: breakpoints.filter(b => b.minWidth >= 1024).length
      },
      recommendations: [] as string[]
    };
    
    // Check for breakpoint coverage
    const mobileBreakpoints = breakpoints.filter(b => b.minWidth < 768);
    if (mobileBreakpoints.length < 2) {
      report.recommendations.push('Consider adding more mobile breakpoints for better responsive design');
    }
    
    // Check for grid consistency
    const gridColumns = grids.map(g => g.columns);
    const uniqueColumns = [...new Set(gridColumns)];
    if (uniqueColumns.length < 3) {
      report.recommendations.push('Consider adding more grid column variations for different screen sizes');
    }
    
    // Check for container variety
    const containerSizes = containers.map(c => c.maxWidth);
    const uniqueSizes = [...new Set(containerSizes)];
    if (uniqueSizes.length < 4) {
      report.recommendations.push('Consider adding more container size options for different content types');
    }
    
    return report;
  }

  // Get layout recommendations
  getLayoutRecommendations(): string[] {
    const recommendations: string[] = [];
    const breakpoints = Array.from(this.breakpoints.values());
    const grids = Array.from(this.grids.values());
    const containers = Array.from(this.containers.values());
    
    // Check for mobile-first approach
    const mobileBreakpoints = breakpoints.filter(b => b.minWidth < 768);
    if (mobileBreakpoints.length < 2) {
      recommendations.push('Implement mobile-first approach with more mobile breakpoints');
    }
    
    // Check for grid system consistency
    const gridColumns = grids.map(g => g.columns);
    const hasConsistentGrid = gridColumns.every(col => col % 2 === 0);
    if (!hasConsistentGrid) {
      recommendations.push('Ensure grid system uses consistent column numbers (even numbers)');
    }
    
    // Check for container accessibility
    const smallContainers = containers.filter(c => c.maxWidth < 768);
    if (smallContainers.length === 0) {
      recommendations.push('Add small containers for mobile-first design');
    }
    
    return recommendations;
  }
}

// Export layout system manager
export const layoutSystem = new LayoutSystemManager();
