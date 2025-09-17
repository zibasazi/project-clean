// Advanced Spacing System - 8px Grid & Golden Ratio
export interface SpacingToken {
  name: string;
  value: string;
  pixels: number;
  rem: number;
  description: string;
  usage: string;
  category: 'micro' | 'small' | 'medium' | 'large' | 'macro';
  responsive: {
    mobile: string;
    tablet: string;
    desktop: string;
  };
}

export interface SpacingScale {
  name: string;
  base: number;
  ratio: number;
  tokens: SpacingToken[];
  description: string;
  usage: string;
}

// 8px Grid System
export const SPACING_TOKENS: Record<string, SpacingToken> = {
  'space-0': {
    name: 'Space 0',
    value: '0',
    pixels: 0,
    rem: 0,
    description: 'No spacing',
    usage: 'Reset margins, remove spacing',
    category: 'micro',
    responsive: {
      mobile: '0',
      tablet: '0',
      desktop: '0'
    }
  },
  'space-1': {
    name: 'Space 1',
    value: '0.25rem',
    pixels: 4,
    rem: 0.25,
    description: 'Extra small spacing',
    usage: 'Tight spacing, micro adjustments',
    category: 'micro',
    responsive: {
      mobile: '0.25rem',
      tablet: '0.25rem',
      desktop: '0.25rem'
    }
  },
  'space-2': {
    name: 'Space 2',
    value: '0.5rem',
    pixels: 8,
    rem: 0.5,
    description: 'Small spacing',
    usage: 'Tight layouts, small gaps',
    category: 'micro',
    responsive: {
      mobile: '0.5rem',
      tablet: '0.5rem',
      desktop: '0.5rem'
    }
  },
  'space-3': {
    name: 'Space 3',
    value: '0.75rem',
    pixels: 12,
    rem: 0.75,
    description: 'Medium small spacing',
    usage: 'Compact layouts, small components',
    category: 'small',
    responsive: {
      mobile: '0.75rem',
      tablet: '0.75rem',
      desktop: '0.75rem'
    }
  },
  'space-4': {
    name: 'Space 4',
    value: '1rem',
    pixels: 16,
    rem: 1,
    description: 'Medium spacing',
    usage: 'Standard spacing, comfortable gaps',
    category: 'small',
    responsive: {
      mobile: '1rem',
      tablet: '1rem',
      desktop: '1rem'
    }
  },
  'space-5': {
    name: 'Space 5',
    value: '1.25rem',
    pixels: 20,
    rem: 1.25,
    description: 'Medium spacing',
    usage: 'Comfortable spacing, form elements',
    category: 'small',
    responsive: {
      mobile: '1.25rem',
      tablet: '1.25rem',
      desktop: '1.25rem'
    }
  },
  'space-6': {
    name: 'Space 6',
    value: '1.5rem',
    pixels: 24,
    rem: 1.5,
    description: 'Large spacing',
    usage: 'Section spacing, component gaps',
    category: 'medium',
    responsive: {
      mobile: '1.5rem',
      tablet: '1.5rem',
      desktop: '1.5rem'
    }
  },
  'space-8': {
    name: 'Space 8',
    value: '2rem',
    pixels: 32,
    rem: 2,
    description: 'Extra large spacing',
    usage: 'Section spacing, major gaps',
    category: 'medium',
    responsive: {
      mobile: '2rem',
      tablet: '2rem',
      desktop: '2rem'
    }
  },
  'space-10': {
    name: 'Space 10',
    value: '2.5rem',
    pixels: 40,
    rem: 2.5,
    description: 'Large spacing',
    usage: 'Major section spacing',
    category: 'large',
    responsive: {
      mobile: '2rem',
      tablet: '2.25rem',
      desktop: '2.5rem'
    }
  },
  'space-12': {
    name: 'Space 12',
    value: '3rem',
    pixels: 48,
    rem: 3,
    description: '2X large spacing',
    usage: 'Major section spacing, page sections',
    category: 'large',
    responsive: {
      mobile: '2.5rem',
      tablet: '2.75rem',
      desktop: '3rem'
    }
  },
  'space-16': {
    name: 'Space 16',
    value: '4rem',
    pixels: 64,
    rem: 4,
    description: '3X large spacing',
    usage: 'Page-level spacing, major sections',
    category: 'large',
    responsive: {
      mobile: '3rem',
      tablet: '3.5rem',
      desktop: '4rem'
    }
  },
  'space-20': {
    name: 'Space 20',
    value: '5rem',
    pixels: 80,
    rem: 5,
    description: '4X large spacing',
    usage: 'Hero sections, major page spacing',
    category: 'macro',
    responsive: {
      mobile: '4rem',
      tablet: '4.5rem',
      desktop: '5rem'
    }
  },
  'space-24': {
    name: 'Space 24',
    value: '6rem',
    pixels: 96,
    rem: 6,
    description: '5X large spacing',
    usage: 'Hero sections, major page spacing',
    category: 'macro',
    responsive: {
      mobile: '4.5rem',
      tablet: '5.25rem',
      desktop: '6rem'
    }
  },
  'space-32': {
    name: 'Space 32',
    value: '8rem',
    pixels: 128,
    rem: 8,
    description: '6X large spacing',
    usage: 'Major page sections, hero spacing',
    category: 'macro',
    responsive: {
      mobile: '6rem',
      tablet: '7rem',
      desktop: '8rem'
    }
  },
  'space-40': {
    name: 'Space 40',
    value: '10rem',
    pixels: 160,
    rem: 10,
    description: '7X large spacing',
    usage: 'Page-level hero spacing',
    category: 'macro',
    responsive: {
      mobile: '8rem',
      tablet: '9rem',
      desktop: '10rem'
    }
  },
  'space-48': {
    name: 'Space 48',
    value: '12rem',
    pixels: 192,
    rem: 12,
    description: '8X large spacing',
    usage: 'Major page sections, hero spacing',
    category: 'macro',
    responsive: {
      mobile: '10rem',
      tablet: '11rem',
      desktop: '12rem'
    }
  },
  'space-56': {
    name: 'Space 56',
    value: '14rem',
    pixels: 224,
    rem: 14,
    description: '9X large spacing',
    usage: 'Hero sections, major page spacing',
    category: 'macro',
    responsive: {
      mobile: '12rem',
      tablet: '13rem',
      desktop: '14rem'
    }
  },
  'space-64': {
    name: 'Space 64',
    value: '16rem',
    pixels: 256,
    rem: 16,
    description: '10X large spacing',
    usage: 'Maximum page spacing, hero sections',
    category: 'macro',
    responsive: {
      mobile: '14rem',
      tablet: '15rem',
      desktop: '16rem'
    }
  }
};

// Golden Ratio Spacing Scale
export const GOLDEN_RATIO_SPACING: SpacingScale = {
  name: 'Golden Ratio',
  base: 8,
  ratio: 1.618,
  description: 'Spacing based on golden ratio for harmonious proportions',
  usage: 'Design systems, layouts, typography',
  tokens: [
    {
      name: 'Golden 1',
      value: '0.5rem',
      pixels: 8,
      rem: 0.5,
      description: 'Base unit (8px)',
      usage: 'Micro spacing',
      category: 'micro',
      responsive: {
        mobile: '0.5rem',
        tablet: '0.5rem',
        desktop: '0.5rem'
      }
    },
    {
      name: 'Golden 2',
      value: '0.809rem',
      pixels: 13,
      rem: 0.809,
      description: 'Base × 1.618',
      usage: 'Small spacing',
      category: 'small',
      responsive: {
        mobile: '0.75rem',
        tablet: '0.8rem',
        desktop: '0.809rem'
      }
    },
    {
      name: 'Golden 3',
      value: '1.309rem',
      pixels: 21,
      rem: 1.309,
      description: 'Base × 1.618²',
      usage: 'Medium spacing',
      category: 'medium',
      responsive: {
        mobile: '1.25rem',
        tablet: '1.3rem',
        desktop: '1.309rem'
      }
    },
    {
      name: 'Golden 4',
      value: '2.118rem',
      pixels: 34,
      rem: 2.118,
      description: 'Base × 1.618³',
      usage: 'Large spacing',
      category: 'large',
      responsive: {
        mobile: '2rem',
        tablet: '2.1rem',
        desktop: '2.118rem'
      }
    },
    {
      name: 'Golden 5',
      value: '3.427rem',
      pixels: 55,
      rem: 3.427,
      description: 'Base × 1.618⁴',
      usage: 'Extra large spacing',
      category: 'macro',
      responsive: {
        mobile: '3rem',
        tablet: '3.25rem',
        desktop: '3.427rem'
      }
    }
  ]
};

// Spacing System Manager
export class SpacingSystemManager {
  private tokens: Map<string, SpacingToken> = new Map();
  private scales: Map<string, SpacingScale> = new Map();

  constructor() {
    this.initializeTokens();
    this.initializeScales();
  }

  private initializeTokens(): void {
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      this.tokens.set(key, token);
    });
  }

  private initializeScales(): void {
    this.scales.set('8px-grid', {
      name: '8px Grid',
      base: 8,
      ratio: 1,
      description: 'Consistent 8px grid system',
      usage: 'UI components, layouts',
      tokens: Array.from(this.tokens.values())
    });
    
    this.scales.set('golden-ratio', GOLDEN_RATIO_SPACING);
  }

  // Get spacing token
  getToken(name: string): SpacingToken | undefined {
    return this.tokens.get(name);
  }

  // Get all tokens
  getAllTokens(): SpacingToken[] {
    return Array.from(this.tokens.values());
  }

  // Get tokens by category
  getTokensByCategory(category: string): SpacingToken[] {
    return Array.from(this.tokens.values()).filter(token => 
      token.category === category
    );
  }

  // Get spacing scale
  getScale(name: string): SpacingScale | undefined {
    return this.scales.get(name);
  }

  // Get all scales
  getAllScales(): SpacingScale[] {
    return Array.from(this.scales.values());
  }

  // Generate spacing value
  generateSpacing(base: number, multiplier: number): SpacingToken {
    const pixels = base * multiplier;
    const rem = pixels / 16;
    
    return {
      name: `Custom ${pixels}px`,
      value: `${rem}rem`,
      pixels,
      rem,
      description: `Custom spacing: ${pixels}px`,
      usage: 'Custom spacing value',
      category: 'medium',
      responsive: {
        mobile: `${rem}rem`,
        tablet: `${rem}rem`,
        desktop: `${rem}rem`
      }
    };
  }

  // Generate CSS custom properties
  generateCSSVariables(): string {
    let css = ':root {\n';
    css += '  /* Spacing Tokens */\n';
    
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      css += `  --${key}: ${token.value};\n`;
      css += `  --${key}-px: ${token.pixels}px;\n`;
      css += `  --${key}-rem: ${token.rem}rem;\n`;
    });
    
    css += '\n  /* Spacing Scale */\n';
    css += '  --spacing-scale: 8px;\n';
    css += '  --spacing-ratio: 1.618;\n';
    
    css += '}\n\n';
    
    // Responsive spacing
    css += '@media (max-width: 768px) {\n';
    css += '  :root {\n';
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      css += `    --${key}: ${token.responsive.mobile};\n`;
    });
    css += '  }\n';
    css += '}\n\n';
    
    css += '@media (min-width: 769px) and (max-width: 1024px) {\n';
    css += '  :root {\n';
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      css += `    --${key}: ${token.responsive.tablet};\n`;
    });
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate Tailwind config
  generateTailwindConfig(): object {
    const spacing: Record<string, string> = {};
    
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      const tailwindKey = key.replace('space-', '');
      spacing[tailwindKey] = token.value;
    });
    
    return {
      theme: {
        extend: {
          spacing
        }
      }
    };
  }

  // Generate spacing utilities
  generateSpacingUtilities(): string {
    let css = '';
    
    // Margin utilities
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      const utilityKey = key.replace('space-', '');
      css += `.m-${utilityKey} { margin: ${token.value}; }\n`;
      css += `.mx-${utilityKey} { margin-left: ${token.value}; margin-right: ${token.value}; }\n`;
      css += `.my-${utilityKey} { margin-top: ${token.value}; margin-bottom: ${token.value}; }\n`;
      css += `.mt-${utilityKey} { margin-top: ${token.value}; }\n`;
      css += `.mr-${utilityKey} { margin-right: ${token.value}; }\n`;
      css += `.mb-${utilityKey} { margin-bottom: ${token.value}; }\n`;
      css += `.ml-${utilityKey} { margin-left: ${token.value}; }\n`;
    });
    
    css += '\n';
    
    // Padding utilities
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      const utilityKey = key.replace('space-', '');
      css += `.p-${utilityKey} { padding: ${token.value}; }\n`;
      css += `.px-${utilityKey} { padding-left: ${token.value}; padding-right: ${token.value}; }\n`;
      css += `.py-${utilityKey} { padding-top: ${token.value}; padding-bottom: ${token.value}; }\n`;
      css += `.pt-${utilityKey} { padding-top: ${token.value}; }\n`;
      css += `.pr-${utilityKey} { padding-right: ${token.value}; }\n`;
      css += `.pb-${utilityKey} { padding-bottom: ${token.value}; }\n`;
      css += `.pl-${utilityKey} { padding-left: ${token.value}; }\n`;
    });
    
    return css;
  }

  // Generate spacing report
  generateSpacingReport(): object {
    const tokens = Array.from(this.tokens.values());
    const scales = Array.from(this.scales.values());
    
    const report = {
      totalTokens: tokens.length,
      totalScales: scales.length,
      categories: {
        micro: tokens.filter(t => t.category === 'micro').length,
        small: tokens.filter(t => t.category === 'small').length,
        medium: tokens.filter(t => t.category === 'medium').length,
        large: tokens.filter(t => t.category === 'large').length,
        macro: tokens.filter(t => t.category === 'macro').length
      },
      responsive: {
        mobile: tokens.filter(t => t.responsive.mobile !== t.value).length,
        tablet: tokens.filter(t => t.responsive.tablet !== t.value).length,
        desktop: tokens.filter(t => t.responsive.desktop !== t.value).length
      },
      recommendations: [] as string[]
    };
    
    // Check for consistency
    const baseTokens = tokens.filter(t => t.pixels % 8 === 0);
    if (baseTokens.length < tokens.length * 0.8) {
      report.recommendations.push('Consider using more 8px grid-based spacing for consistency');
    }
    
    // Check for responsive spacing
    const responsiveTokens = tokens.filter(t => 
      t.responsive.mobile !== t.value || 
      t.responsive.tablet !== t.value || 
      t.responsive.desktop !== t.value
    );
    if (responsiveTokens.length < tokens.length * 0.3) {
      report.recommendations.push('Consider adding more responsive spacing variations');
    }
    
    return report;
  }

  // Get spacing recommendations
  getSpacingRecommendations(): string[] {
    const recommendations: string[] = [];
    const tokens = Array.from(this.tokens.values());
    
    // Check for gaps in spacing scale
    const pixels = tokens.map(t => t.pixels).sort((a, b) => a - b);
    const gaps = [];
    for (let i = 1; i < pixels.length; i++) {
      const gap = pixels[i] - pixels[i - 1];
      if (gap > 16) { // More than 2x base unit
        gaps.push({ from: pixels[i - 1], to: pixels[i], gap });
      }
    }
    
    if (gaps.length > 0) {
      recommendations.push(`Consider adding spacing tokens for gaps: ${gaps.map(g => `${g.from}px - ${g.to}px`).join(', ')}`);
    }
    
    // Check for consistency
    const nonGridTokens = tokens.filter(t => t.pixels % 8 !== 0);
    if (nonGridTokens.length > 0) {
      recommendations.push(`Consider aligning these tokens to 8px grid: ${nonGridTokens.map(t => t.name).join(', ')}`);
    }
    
    return recommendations;
  }
}

// Export spacing system manager
export const spacingSystem = new SpacingSystemManager();
