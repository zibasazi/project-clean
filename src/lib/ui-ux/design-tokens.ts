// Advanced Design Tokens System - Global Standards
export interface DesignToken {
  name: string;
  value: string | number;
  type: 'color' | 'spacing' | 'typography' | 'animation' | 'shadow' | 'border';
  category: string;
  description: string;
  wcagCompliant: boolean;
  responsive: boolean;
  darkMode: boolean;
}

// Color System - Based on HSL and semantic naming
export const COLOR_TOKENS: Record<string, DesignToken> = {
  // Primary Colors
  'primary-50': {
    name: 'Primary 50',
    value: 'hsl(220, 100%, 97%)',
    type: 'color',
    category: 'primary',
    description: 'Lightest primary color for backgrounds',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'primary-100': {
    name: 'Primary 100',
    value: 'hsl(220, 100%, 94%)',
    type: 'color',
    category: 'primary',
    description: 'Very light primary color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'primary-500': {
    name: 'Primary 500',
    value: 'hsl(220, 100%, 50%)',
    type: 'color',
    category: 'primary',
    description: 'Main primary color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'primary-900': {
    name: 'Primary 900',
    value: 'hsl(220, 100%, 10%)',
    type: 'color',
    category: 'primary',
    description: 'Darkest primary color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },

  // Semantic Colors
  'success-500': {
    name: 'Success 500',
    value: 'hsl(120, 100%, 50%)',
    type: 'color',
    category: 'semantic',
    description: 'Success state color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'warning-500': {
    name: 'Warning 500',
    value: 'hsl(45, 100%, 50%)',
    type: 'color',
    category: 'semantic',
    description: 'Warning state color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'error-500': {
    name: 'Error 500',
    value: 'hsl(0, 100%, 50%)',
    type: 'color',
    category: 'semantic',
    description: 'Error state color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },

  // Neutral Colors
  'neutral-50': {
    name: 'Neutral 50',
    value: 'hsl(0, 0%, 98%)',
    type: 'color',
    category: 'neutral',
    description: 'Lightest neutral color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'neutral-500': {
    name: 'Neutral 500',
    value: 'hsl(0, 0%, 50%)',
    type: 'color',
    category: 'neutral',
    description: 'Medium neutral color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'neutral-900': {
    name: 'Neutral 900',
    value: 'hsl(0, 0%, 10%)',
    type: 'color',
    category: 'neutral',
    description: 'Darkest neutral color',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  }
};

// Typography System - Based on modular scale
export const TYPOGRAPHY_TOKENS: Record<string, DesignToken> = {
  // Font Sizes - Based on 16px base with 1.25 scale
  'text-xs': {
    name: 'Text Extra Small',
    value: '0.75rem', // 12px
    type: 'typography',
    category: 'font-size',
    description: 'Extra small text for captions and labels',
    wcagCompliant: false, // Below minimum readable size
    responsive: true,
    darkMode: false
  },
  'text-sm': {
    name: 'Text Small',
    value: '0.875rem', // 14px
    type: 'typography',
    category: 'font-size',
    description: 'Small text for secondary content',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },
  'text-base': {
    name: 'Text Base',
    value: '1rem', // 16px
    type: 'typography',
    category: 'font-size',
    description: 'Base text size for body content',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },
  'text-lg': {
    name: 'Text Large',
    value: '1.125rem', // 18px
    type: 'typography',
    category: 'font-size',
    description: 'Large text for emphasis',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },
  'text-xl': {
    name: 'Text Extra Large',
    value: '1.25rem', // 20px
    type: 'typography',
    category: 'font-size',
    description: 'Extra large text for headings',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },
  'text-2xl': {
    name: 'Text 2X Large',
    value: '1.5rem', // 24px
    type: 'typography',
    category: 'font-size',
    description: '2X large text for major headings',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },
  'text-3xl': {
    name: 'Text 3X Large',
    value: '1.875rem', // 30px
    type: 'typography',
    category: 'font-size',
    description: '3X large text for display headings',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },
  'text-4xl': {
    name: 'Text 4X Large',
    value: '2.25rem', // 36px
    type: 'typography',
    category: 'font-size',
    description: '4X large text for hero headings',
    wcagCompliant: true,
    responsive: true,
    darkMode: false
  },

  // Line Heights - Optimized for readability
  'leading-tight': {
    name: 'Leading Tight',
    value: '1.25',
    type: 'typography',
    category: 'line-height',
    description: 'Tight line height for headings',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'leading-normal': {
    name: 'Leading Normal',
    value: '1.5',
    type: 'typography',
    category: 'line-height',
    description: 'Normal line height for body text',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'leading-relaxed': {
    name: 'Leading Relaxed',
    value: '1.625',
    type: 'typography',
    category: 'line-height',
    description: 'Relaxed line height for comfortable reading',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'leading-loose': {
    name: 'Leading Loose',
    value: '2',
    type: 'typography',
    category: 'line-height',
    description: 'Loose line height for special content',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },

  // Font Weights
  'font-light': {
    name: 'Font Light',
    value: '300',
    type: 'typography',
    category: 'font-weight',
    description: 'Light font weight',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'font-normal': {
    name: 'Font Normal',
    value: '400',
    type: 'typography',
    category: 'font-weight',
    description: 'Normal font weight',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'font-medium': {
    name: 'Font Medium',
    value: '500',
    type: 'typography',
    category: 'font-weight',
    description: 'Medium font weight',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'font-semibold': {
    name: 'Font Semibold',
    value: '600',
    type: 'typography',
    category: 'font-weight',
    description: 'Semibold font weight',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'font-bold': {
    name: 'Font Bold',
    value: '700',
    type: 'typography',
    category: 'font-weight',
    description: 'Bold font weight',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  }
};

// Spacing System - Based on 8px grid
export const SPACING_TOKENS: Record<string, DesignToken> = {
  'space-0': {
    name: 'Space 0',
    value: '0',
    type: 'spacing',
    category: 'spacing',
    description: 'No spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-1': {
    name: 'Space 1',
    value: '0.25rem', // 4px
    type: 'spacing',
    category: 'spacing',
    description: 'Extra small spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-2': {
    name: 'Space 2',
    value: '0.5rem', // 8px
    type: 'spacing',
    category: 'spacing',
    description: 'Small spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-3': {
    name: 'Space 3',
    value: '0.75rem', // 12px
    type: 'spacing',
    category: 'spacing',
    description: 'Medium small spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-4': {
    name: 'Space 4',
    value: '1rem', // 16px
    type: 'spacing',
    category: 'spacing',
    description: 'Medium spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-6': {
    name: 'Space 6',
    value: '1.5rem', // 24px
    type: 'spacing',
    category: 'spacing',
    description: 'Large spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-8': {
    name: 'Space 8',
    value: '2rem', // 32px
    type: 'spacing',
    category: 'spacing',
    description: 'Extra large spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-12': {
    name: 'Space 12',
    value: '3rem', // 48px
    type: 'spacing',
    category: 'spacing',
    description: '2X large spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-16': {
    name: 'Space 16',
    value: '4rem', // 64px
    type: 'spacing',
    category: 'spacing',
    description: '3X large spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'space-24': {
    name: 'Space 24',
    value: '6rem', // 96px
    type: 'spacing',
    category: 'spacing',
    description: '4X large spacing',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  }
};

// Animation System - Based on motion principles
export const ANIMATION_TOKENS: Record<string, DesignToken> = {
  'duration-fast': {
    name: 'Duration Fast',
    value: '150ms',
    type: 'animation',
    category: 'duration',
    description: 'Fast animation duration',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'duration-normal': {
    name: 'Duration Normal',
    value: '300ms',
    type: 'animation',
    category: 'duration',
    description: 'Normal animation duration',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'duration-slow': {
    name: 'Duration Slow',
    value: '500ms',
    type: 'animation',
    category: 'duration',
    description: 'Slow animation duration',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'ease-in': {
    name: 'Ease In',
    value: 'cubic-bezier(0.4, 0, 1, 1)',
    type: 'animation',
    category: 'easing',
    description: 'Ease in animation curve',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'ease-out': {
    name: 'Ease Out',
    value: 'cubic-bezier(0, 0, 0.2, 1)',
    type: 'animation',
    category: 'easing',
    description: 'Ease out animation curve',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'ease-in-out': {
    name: 'Ease In Out',
    value: 'cubic-bezier(0.4, 0, 0.2, 1)',
    type: 'animation',
    category: 'easing',
    description: 'Ease in out animation curve',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  }
};

// Shadow System - Based on elevation principles
export const SHADOW_TOKENS: Record<string, DesignToken> = {
  'shadow-sm': {
    name: 'Shadow Small',
    value: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    type: 'shadow',
    category: 'shadow',
    description: 'Small shadow for subtle elevation',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'shadow-md': {
    name: 'Shadow Medium',
    value: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    type: 'shadow',
    category: 'shadow',
    description: 'Medium shadow for moderate elevation',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'shadow-lg': {
    name: 'Shadow Large',
    value: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    type: 'shadow',
    category: 'shadow',
    description: 'Large shadow for high elevation',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  },
  'shadow-xl': {
    name: 'Shadow Extra Large',
    value: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    type: 'shadow',
    category: 'shadow',
    description: 'Extra large shadow for maximum elevation',
    wcagCompliant: true,
    responsive: false,
    darkMode: true
  }
};

// Border System - Based on consistency principles
export const BORDER_TOKENS: Record<string, DesignToken> = {
  'border-0': {
    name: 'Border 0',
    value: '0',
    type: 'border',
    category: 'border-width',
    description: 'No border',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'border-1': {
    name: 'Border 1',
    value: '1px',
    type: 'border',
    category: 'border-width',
    description: 'Thin border',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'border-2': {
    name: 'Border 2',
    value: '2px',
    type: 'border',
    category: 'border-width',
    description: 'Medium border',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'border-4': {
    name: 'Border 4',
    value: '4px',
    type: 'border',
    category: 'border-width',
    description: 'Thick border',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'rounded-sm': {
    name: 'Rounded Small',
    value: '0.125rem', // 2px
    type: 'border',
    category: 'border-radius',
    description: 'Small border radius',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'rounded-md': {
    name: 'Rounded Medium',
    value: '0.375rem', // 6px
    type: 'border',
    category: 'border-radius',
    description: 'Medium border radius',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'rounded-lg': {
    name: 'Rounded Large',
    value: '0.5rem', // 8px
    type: 'border',
    category: 'border-radius',
    description: 'Large border radius',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  },
  'rounded-xl': {
    name: 'Rounded Extra Large',
    value: '0.75rem', // 12px
    type: 'border',
    category: 'border-radius',
    description: 'Extra large border radius',
    wcagCompliant: true,
    responsive: false,
    darkMode: false
  }
};

// Combined Design Tokens
export const DESIGN_TOKENS = {
  colors: COLOR_TOKENS,
  typography: TYPOGRAPHY_TOKENS,
  spacing: SPACING_TOKENS,
  animations: ANIMATION_TOKENS,
  shadows: SHADOW_TOKENS,
  borders: BORDER_TOKENS
};

// Design Token Generator
export class DesignTokenGenerator {
  // Generate CSS custom properties
  generateCSSVariables(): string {
    let css = ':root {\n';
    
    Object.values(DESIGN_TOKENS).forEach(category => {
      Object.entries(category).forEach(([key, token]) => {
        css += `  --${key}: ${token.value};\n`;
      });
    });
    
    css += '}\n\n';
    
    // Dark mode variables
    css += '@media (prefers-color-scheme: dark) {\n';
    css += '  :root {\n';
    Object.entries(COLOR_TOKENS).forEach(([key, token]) => {
      if (token.darkMode) {
        // Generate dark mode variant
        const darkValue = this.generateDarkModeValue(token.value as string);
        css += `    --${key}: ${darkValue};\n`;
      }
    });
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate Tailwind config
  generateTailwindConfig(): object {
    return {
      theme: {
        extend: {
          colors: this.generateColorConfig(),
          fontSize: this.generateFontSizeConfig(),
          spacing: this.generateSpacingConfig(),
          animation: this.generateAnimationConfig(),
          boxShadow: this.generateShadowConfig(),
          borderRadius: this.generateBorderRadiusConfig()
        }
      }
    };
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const report = {
      wcagCompliant: 0,
      total: 0,
      issues: [] as string[]
    };

    Object.values(DESIGN_TOKENS).forEach(category => {
      Object.values(category).forEach(token => {
        report.total++;
        if (token.wcagCompliant) {
          report.wcagCompliant++;
        } else {
          report.issues.push(`${token.name}: ${token.description}`);
        }
      });
    });

    return report;
  }

  private generateDarkModeValue(value: string): string {
    // Simple dark mode value generation
    // In real implementation, use proper color manipulation
    return value.replace('hsl(', 'hsl(').replace('100%)', '20%)');
  }

  private generateColorConfig(): object {
    const colors: Record<string, string> = {};
    Object.entries(COLOR_TOKENS).forEach(([key, token]) => {
      colors[key.replace('-', '')] = `var(--${key})`;
    });
    return colors;
  }

  private generateFontSizeConfig(): object {
    const fontSizes: Record<string, string> = {};
    Object.entries(TYPOGRAPHY_TOKENS).forEach(([key, token]) => {
      if (token.category === 'font-size') {
        fontSizes[key.replace('text-', '')] = token.value as string;
      }
    });
    return fontSizes;
  }

  private generateSpacingConfig(): object {
    const spacing: Record<string, string> = {};
    Object.entries(SPACING_TOKENS).forEach(([key, token]) => {
      spacing[key.replace('space-', '')] = token.value as string;
    });
    return spacing;
  }

  private generateAnimationConfig(): object {
    return {
      duration: {
        fast: '150ms',
        normal: '300ms',
        slow: '500ms'
      },
      easing: {
        'ease-in': 'cubic-bezier(0.4, 0, 1, 1)',
        'ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)'
      }
    };
  }

  private generateShadowConfig(): object {
    const shadows: Record<string, string> = {};
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      shadows[key.replace('shadow-', '')] = token.value as string;
    });
    return shadows;
  }

  private generateBorderRadiusConfig(): object {
    const borderRadius: Record<string, string> = {};
    Object.entries(BORDER_TOKENS).forEach(([key, token]) => {
      if (token.category === 'border-radius') {
        borderRadius[key.replace('rounded-', '')] = token.value as string;
      }
    });
    return borderRadius;
  }
}

// Export token generator
export const tokenGenerator = new DesignTokenGenerator();
