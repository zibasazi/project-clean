// Advanced Typography System - Global Standards & Accessibility
export interface TypographyScale {
  name: string;
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  fontWeight: string;
  fontFamily: string;
  description: string;
  usage: string;
  responsive: {
    mobile: string;
    tablet: string;
    desktop: string;
  };
  accessibility: {
    wcagAA: boolean;
    wcagAAA: boolean;
    minSize: number;
    contrast: number;
  };
}

export interface FontFamily {
  name: string;
  category: 'sans' | 'serif' | 'mono' | 'display';
  description: string;
  fallbacks: string[];
  weights: number[];
  styles: string[];
  usage: string;
  accessibility: {
    readability: 'excellent' | 'good' | 'fair' | 'poor';
    support: 'universal' | 'good' | 'limited';
  };
}

// Typography Scale System
export const TYPOGRAPHY_SCALES: Record<string, TypographyScale> = {
  'display-2xl': {
    name: 'Display 2XL',
    fontSize: '4.5rem',
    lineHeight: '1.1',
    letterSpacing: '-0.02em',
    fontWeight: '700',
    fontFamily: 'var(--font-display)',
    description: 'Largest display text for hero sections',
    usage: 'Hero headings, main page titles',
    responsive: {
      mobile: '2.5rem',
      tablet: '3.5rem',
      desktop: '4.5rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 72,
      contrast: 4.5
    }
  },
  'display-xl': {
    name: 'Display XL',
    fontSize: '3.75rem',
    lineHeight: '1.1',
    letterSpacing: '-0.02em',
    fontWeight: '700',
    fontFamily: 'var(--font-display)',
    description: 'Large display text for major headings',
    usage: 'Section headings, major titles',
    responsive: {
      mobile: '2.25rem',
      tablet: '3rem',
      desktop: '3.75rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 60,
      contrast: 4.5
    }
  },
  'display-lg': {
    name: 'Display Large',
    fontSize: '3rem',
    lineHeight: '1.2',
    letterSpacing: '-0.02em',
    fontWeight: '600',
    fontFamily: 'var(--font-display)',
    description: 'Large display text for important headings',
    usage: 'Card titles, section headings',
    responsive: {
      mobile: '2rem',
      tablet: '2.5rem',
      desktop: '3rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 48,
      contrast: 4.5
    }
  },
  'display-md': {
    name: 'Display Medium',
    fontSize: '2.25rem',
    lineHeight: '1.2',
    letterSpacing: '-0.01em',
    fontWeight: '600',
    fontFamily: 'var(--font-display)',
    description: 'Medium display text for prominent headings',
    usage: 'Subsection headings, feature titles',
    responsive: {
      mobile: '1.75rem',
      tablet: '2rem',
      desktop: '2.25rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 36,
      contrast: 4.5
    }
  },
  'display-sm': {
    name: 'Display Small',
    fontSize: '1.875rem',
    lineHeight: '1.3',
    letterSpacing: '-0.01em',
    fontWeight: '600',
    fontFamily: 'var(--font-display)',
    description: 'Small display text for minor headings',
    usage: 'Component titles, small headings',
    responsive: {
      mobile: '1.5rem',
      tablet: '1.75rem',
      desktop: '1.875rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 30,
      contrast: 4.5
    }
  },
  'heading-xl': {
    name: 'Heading XL',
    fontSize: '1.5rem',
    lineHeight: '1.3',
    letterSpacing: '0',
    fontWeight: '600',
    fontFamily: 'var(--font-sans)',
    description: 'Extra large heading text',
    usage: 'Page headings, major content titles',
    responsive: {
      mobile: '1.25rem',
      tablet: '1.375rem',
      desktop: '1.5rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 24,
      contrast: 4.5
    }
  },
  'heading-lg': {
    name: 'Heading Large',
    fontSize: '1.25rem',
    lineHeight: '1.4',
    letterSpacing: '0',
    fontWeight: '600',
    fontFamily: 'var(--font-sans)',
    description: 'Large heading text',
    usage: 'Section headings, content titles',
    responsive: {
      mobile: '1.125rem',
      tablet: '1.1875rem',
      desktop: '1.25rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 20,
      contrast: 4.5
    }
  },
  'heading-md': {
    name: 'Heading Medium',
    fontSize: '1.125rem',
    lineHeight: '1.4',
    letterSpacing: '0',
    fontWeight: '600',
    fontFamily: 'var(--font-sans)',
    description: 'Medium heading text',
    usage: 'Subsection headings, card titles',
    responsive: {
      mobile: '1rem',
      tablet: '1.0625rem',
      desktop: '1.125rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 18,
      contrast: 4.5
    }
  },
  'heading-sm': {
    name: 'Heading Small',
    fontSize: '1rem',
    lineHeight: '1.5',
    letterSpacing: '0',
    fontWeight: '600',
    fontFamily: 'var(--font-sans)',
    description: 'Small heading text',
    usage: 'Minor headings, labels',
    responsive: {
      mobile: '0.875rem',
      tablet: '0.9375rem',
      desktop: '1rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 16,
      contrast: 4.5
    }
  },
  'body-xl': {
    name: 'Body XL',
    fontSize: '1.25rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-sans)',
    description: 'Extra large body text',
    usage: 'Lead paragraphs, important content',
    responsive: {
      mobile: '1.125rem',
      tablet: '1.1875rem',
      desktop: '1.25rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 20,
      contrast: 4.5
    }
  },
  'body-lg': {
    name: 'Body Large',
    fontSize: '1.125rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-sans)',
    description: 'Large body text',
    usage: 'Important paragraphs, descriptions',
    responsive: {
      mobile: '1rem',
      tablet: '1.0625rem',
      desktop: '1.125rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 18,
      contrast: 4.5
    }
  },
  'body-md': {
    name: 'Body Medium',
    fontSize: '1rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-sans)',
    description: 'Standard body text',
    usage: 'Regular paragraphs, main content',
    responsive: {
      mobile: '0.875rem',
      tablet: '0.9375rem',
      desktop: '1rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 16,
      contrast: 4.5
    }
  },
  'body-sm': {
    name: 'Body Small',
    fontSize: '0.875rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-sans)',
    description: 'Small body text',
    usage: 'Secondary content, captions',
    responsive: {
      mobile: '0.75rem',
      tablet: '0.8125rem',
      desktop: '0.875rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: false,
      minSize: 14,
      contrast: 4.5
    }
  },
  'body-xs': {
    name: 'Body Extra Small',
    fontSize: '0.75rem',
    lineHeight: '1.6',
    letterSpacing: '0.025em',
    fontWeight: '400',
    fontFamily: 'var(--font-sans)',
    description: 'Extra small body text',
    usage: 'Fine print, legal text, footnotes',
    responsive: {
      mobile: '0.6875rem',
      tablet: '0.75rem',
      desktop: '0.75rem'
    },
    accessibility: {
      wcagAA: false,
      wcagAAA: false,
      minSize: 12,
      contrast: 4.5
    }
  },
  'label-lg': {
    name: 'Label Large',
    fontSize: '0.875rem',
    lineHeight: '1.4',
    letterSpacing: '0.025em',
    fontWeight: '500',
    fontFamily: 'var(--font-sans)',
    description: 'Large label text',
    usage: 'Form labels, section labels',
    responsive: {
      mobile: '0.75rem',
      tablet: '0.8125rem',
      desktop: '0.875rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 14,
      contrast: 4.5
    }
  },
  'label-md': {
    name: 'Label Medium',
    fontSize: '0.75rem',
    lineHeight: '1.4',
    letterSpacing: '0.025em',
    fontWeight: '500',
    fontFamily: 'var(--font-sans)',
    description: 'Medium label text',
    usage: 'Small labels, badges',
    responsive: {
      mobile: '0.6875rem',
      tablet: '0.75rem',
      desktop: '0.75rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: false,
      minSize: 12,
      contrast: 4.5
    }
  },
  'label-sm': {
    name: 'Label Small',
    fontSize: '0.6875rem',
    lineHeight: '1.4',
    letterSpacing: '0.05em',
    fontWeight: '500',
    fontFamily: 'var(--font-sans)',
    description: 'Small label text',
    usage: 'Tiny labels, tags',
    responsive: {
      mobile: '0.625rem',
      tablet: '0.6875rem',
      desktop: '0.6875rem'
    },
    accessibility: {
      wcagAA: false,
      wcagAAA: false,
      minSize: 11,
      contrast: 4.5
    }
  },
  'code-lg': {
    name: 'Code Large',
    fontSize: '0.875rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-mono)',
    description: 'Large code text',
    usage: 'Code blocks, large code snippets',
    responsive: {
      mobile: '0.75rem',
      tablet: '0.8125rem',
      desktop: '0.875rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: true,
      minSize: 14,
      contrast: 4.5
    }
  },
  'code-md': {
    name: 'Code Medium',
    fontSize: '0.8125rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-mono)',
    description: 'Medium code text',
    usage: 'Inline code, code snippets',
    responsive: {
      mobile: '0.6875rem',
      tablet: '0.75rem',
      desktop: '0.8125rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: false,
      minSize: 13,
      contrast: 4.5
    }
  },
  'code-sm': {
    name: 'Code Small',
    fontSize: '0.75rem',
    lineHeight: '1.6',
    letterSpacing: '0',
    fontWeight: '400',
    fontFamily: 'var(--font-mono)',
    description: 'Small code text',
    usage: 'Small code snippets, terminal text',
    responsive: {
      mobile: '0.625rem',
      tablet: '0.6875rem',
      desktop: '0.75rem'
    },
    accessibility: {
      wcagAA: true,
      wcagAAA: false,
      minSize: 12,
      contrast: 4.5
    }
  }
};

// Font Family System
export const FONT_FAMILIES: Record<string, FontFamily> = {
  sans: {
    name: 'Inter',
    category: 'sans',
    description: 'Modern sans-serif font for UI and body text',
    fallbacks: [
      'system-ui',
      '-apple-system',
      'BlinkMacSystemFont',
      'Segoe UI',
      'Roboto',
      'Helvetica Neue',
      'Arial',
      'sans-serif'
    ],
    weights: [300, 400, 500, 600, 700],
    styles: ['normal', 'italic'],
    usage: 'Body text, UI elements, general content',
    accessibility: {
      readability: 'excellent',
      support: 'universal'
    }
  },
  serif: {
    name: 'Georgia',
    category: 'serif',
    description: 'Classic serif font for readable content',
    fallbacks: [
      'Cambria',
      'Times New Roman',
      'Times',
      'serif'
    ],
    weights: [400, 700],
    styles: ['normal', 'italic'],
    usage: 'Long-form content, articles, books',
    accessibility: {
      readability: 'good',
      support: 'universal'
    }
  },
  mono: {
    name: 'JetBrains Mono',
    category: 'mono',
    description: 'Monospace font for code and technical content',
    fallbacks: [
      'Fira Code',
      'Monaco',
      'Consolas',
      'Liberation Mono',
      'Courier New',
      'monospace'
    ],
    weights: [400, 500, 600, 700],
    styles: ['normal', 'italic'],
    usage: 'Code, terminal text, technical content',
    accessibility: {
      readability: 'good',
      support: 'good'
    }
  },
  display: {
    name: 'Space Grotesk',
    category: 'display',
    description: 'Modern display font for headings and titles',
    fallbacks: [
      'Inter',
      'system-ui',
      'sans-serif'
    ],
    weights: [400, 500, 600, 700],
    styles: ['normal'],
    usage: 'Headings, titles, display text',
    accessibility: {
      readability: 'excellent',
      support: 'good'
    }
  }
};

// Typography System Manager
export class TypographySystemManager {
  private scales: Map<string, TypographyScale> = new Map();
  private fonts: Map<string, FontFamily> = new Map();

  constructor() {
    this.initializeScales();
    this.initializeFonts();
  }

  private initializeScales(): void {
    Object.entries(TYPOGRAPHY_SCALES).forEach(([key, scale]) => {
      this.scales.set(key, scale);
    });
  }

  private initializeFonts(): void {
    Object.entries(FONT_FAMILIES).forEach(([key, font]) => {
      this.fonts.set(key, font);
    });
  }

  // Get typography scale
  getScale(name: string): TypographyScale | undefined {
    return this.scales.get(name);
  }

  // Get all scales
  getAllScales(): TypographyScale[] {
    return Array.from(this.scales.values());
  }

  // Get font family
  getFontFamily(name: string): FontFamily | undefined {
    return this.fonts.get(name);
  }

  // Get all font families
  getAllFontFamilies(): FontFamily[] {
    return Array.from(this.fonts.values());
  }

  // Get scales by category
  getScalesByCategory(category: string): TypographyScale[] {
    return Array.from(this.scales.values()).filter(scale => 
      scale.name.toLowerCase().includes(category.toLowerCase())
    );
  }

  // Get accessible scales
  getAccessibleScales(level: 'AA' | 'AAA' = 'AA'): TypographyScale[] {
    return Array.from(this.scales.values()).filter(scale => 
      level === 'AA' ? scale.accessibility.wcagAA : scale.accessibility.wcagAAA
    );
  }

  // Generate CSS custom properties
  generateCSSVariables(): string {
    let css = ':root {\n';
    
    // Font families
    css += '  /* Font Families */\n';
    Object.entries(FONT_FAMILIES).forEach(([key, font]) => {
      css += `  --font-${key}: ${font.name}, ${font.fallbacks.join(', ')};\n`;
    });
    css += '\n';
    
    // Typography scales
    css += '  /* Typography Scales */\n';
    Object.entries(TYPOGRAPHY_SCALES).forEach(([key, scale]) => {
      const varName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      css += `  --text-${varName}-font-size: ${scale.fontSize};\n`;
      css += `  --text-${varName}-line-height: ${scale.lineHeight};\n`;
      css += `  --text-${varName}-letter-spacing: ${scale.letterSpacing};\n`;
      css += `  --text-${varName}-font-weight: ${scale.fontWeight};\n`;
      css += `  --text-${varName}-font-family: ${scale.fontFamily};\n`;
    });
    
    css += '}\n\n';
    
    // Responsive typography
    css += '@media (max-width: 768px) {\n';
    css += '  :root {\n';
    Object.entries(TYPOGRAPHY_SCALES).forEach(([key, scale]) => {
      const varName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      css += `    --text-${varName}-font-size: ${scale.responsive.mobile};\n`;
    });
    css += '  }\n';
    css += '}\n\n';
    
    css += '@media (min-width: 769px) and (max-width: 1024px) {\n';
    css += '  :root {\n';
    Object.entries(TYPOGRAPHY_SCALES).forEach(([key, scale]) => {
      const varName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      css += `    --text-${varName}-font-size: ${scale.responsive.tablet};\n`;
    });
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate Tailwind config
  generateTailwindConfig(): object {
    const fontSize: Record<string, any> = {};
    const fontFamily: Record<string, string[]> = {};
    
    // Font families
    Object.entries(FONT_FAMILIES).forEach(([key, font]) => {
      fontFamily[key] = [font.name, ...font.fallbacks];
    });
    
    // Typography scales
    Object.entries(TYPOGRAPHY_SCALES).forEach(([key, scale]) => {
      const varName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      fontSize[varName] = [
        `var(--text-${varName}-font-size)`,
        {
          lineHeight: `var(--text-${varName}-line-height)`,
          letterSpacing: `var(--text-${varName}-letter-spacing)`,
          fontWeight: `var(--text-${varName}-font-weight)`,
          fontFamily: `var(--text-${varName}-font-family)`
        }
      ];
    });
    
    return {
      theme: {
        extend: {
          fontFamily,
          fontSize
        }
      }
    };
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const scales = Array.from(this.scales.values());
    const fonts = Array.from(this.fonts.values());
    
    const report = {
      totalScales: scales.length,
      totalFonts: fonts.length,
      wcagAACompliant: scales.filter(s => s.accessibility.wcagAA).length,
      wcagAAACompliant: scales.filter(s => s.accessibility.wcagAAA).length,
      accessibleFonts: fonts.filter(f => f.accessibility.readability === 'excellent' || f.accessibility.readability === 'good').length,
      issues: [] as string[]
    };
    
    // Check for accessibility issues
    scales.forEach(scale => {
      if (!scale.accessibility.wcagAA) {
        report.issues.push(`${scale.name}: Does not meet WCAG AA standards`);
      }
      if (scale.accessibility.minSize < 16) {
        report.issues.push(`${scale.name}: Font size below recommended minimum`);
      }
    });
    
    fonts.forEach(font => {
      if (font.accessibility.readability === 'poor') {
        report.issues.push(`${font.name}: Poor readability`);
      }
      if (font.accessibility.support === 'limited') {
        report.issues.push(`${font.name}: Limited browser support`);
      }
    });
    
    return report;
  }

  // Get typography recommendations
  getTypographyRecommendations(): string[] {
    const recommendations: string[] = [];
    const scales = Array.from(this.scales.values());
    const fonts = Array.from(this.fonts.values());
    
    // Check font size recommendations
    const smallScales = scales.filter(s => s.accessibility.minSize < 16);
    if (smallScales.length > 0) {
      recommendations.push(`Consider increasing font sizes for better readability: ${smallScales.map(s => s.name).join(', ')}`);
    }
    
    // Check WCAG compliance
    const nonCompliantScales = scales.filter(s => !s.accessibility.wcagAA);
    if (nonCompliantScales.length > 0) {
      recommendations.push(`Improve WCAG AA compliance for: ${nonCompliantScales.map(s => s.name).join(', ')}`);
    }
    
    // Check font readability
    const poorReadabilityFonts = fonts.filter(f => f.accessibility.readability === 'poor');
    if (poorReadabilityFonts.length > 0) {
      recommendations.push(`Consider replacing fonts with poor readability: ${poorReadabilityFonts.map(f => f.name).join(', ')}`);
    }
    
    return recommendations;
  }
}

// Export typography system manager
export const typographySystem = new TypographySystemManager();
