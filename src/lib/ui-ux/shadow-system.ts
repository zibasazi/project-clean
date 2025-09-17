// Advanced Shadow System - Material Design & Depth
export interface ShadowToken {
  name: string;
  value: string;
  description: string;
  usage: string;
  elevation: number;
  category: 'subtle' | 'medium' | 'strong' | 'dramatic';
  css: {
    boxShadow: string;
    filter?: string;
  };
  accessibility: {
    highContrast: boolean;
    reducedMotion: boolean;
  };
}

export interface ElevationLevel {
  level: number;
  name: string;
  description: string;
  usage: string;
  shadows: ShadowToken[];
  zIndex: number;
}

// Shadow System
export const SHADOW_TOKENS: Record<string, ShadowToken> = {
  'shadow-xs': {
    name: 'Shadow Extra Small',
    value: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    description: 'Subtle shadow for minimal elevation',
    usage: 'Borders, subtle highlights, hover states',
    elevation: 1,
    category: 'subtle',
    css: {
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: true
    }
  },
  'shadow-sm': {
    name: 'Shadow Small',
    value: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    description: 'Small shadow for light elevation',
    usage: 'Cards, buttons, small components',
    elevation: 2,
    category: 'subtle',
    css: {
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: true
    }
  },
  'shadow-md': {
    name: 'Shadow Medium',
    value: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    description: 'Medium shadow for moderate elevation',
    usage: 'Modals, dropdowns, medium components',
    elevation: 4,
    category: 'medium',
    css: {
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: true
    }
  },
  'shadow-lg': {
    name: 'Shadow Large',
    value: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    description: 'Large shadow for high elevation',
    usage: 'Popovers, tooltips, large components',
    elevation: 8,
    category: 'strong',
    css: {
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: false
    }
  },
  'shadow-xl': {
    name: 'Shadow Extra Large',
    value: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    description: 'Extra large shadow for maximum elevation',
    usage: 'Modals, overlays, maximum elevation',
    elevation: 16,
    category: 'dramatic',
    css: {
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: false
    }
  },
  'shadow-2xl': {
    name: 'Shadow 2X Large',
    value: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    description: '2X large shadow for dramatic elevation',
    usage: 'Hero sections, dramatic overlays',
    elevation: 24,
    category: 'dramatic',
    css: {
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: false
    }
  },
  'shadow-inner': {
    name: 'Shadow Inner',
    value: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
    description: 'Inner shadow for pressed states',
    usage: 'Pressed buttons, inset elements',
    elevation: -1,
    category: 'subtle',
    css: {
      boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: true
    }
  },
  'shadow-none': {
    name: 'Shadow None',
    value: '0 0 #0000',
    description: 'No shadow',
    usage: 'Reset shadows, flat design',
    elevation: 0,
    category: 'subtle',
    css: {
      boxShadow: '0 0 #0000'
    },
    accessibility: {
      highContrast: true,
      reducedMotion: true
    }
  }
};

// Elevation Levels
export const ELEVATION_LEVELS: Record<string, ElevationLevel> = {
  'level-0': {
    level: 0,
    name: 'No Elevation',
    description: 'Flat design, no shadows',
    usage: 'Backgrounds, flat components',
    shadows: [SHADOW_TOKENS['shadow-none']],
    zIndex: 0
  },
  'level-1': {
    level: 1,
    name: 'Subtle Elevation',
    description: 'Very light elevation',
    usage: 'Cards, subtle highlights',
    shadows: [SHADOW_TOKENS['shadow-xs'], SHADOW_TOKENS['shadow-sm']],
    zIndex: 1
  },
  'level-2': {
    level: 2,
    name: 'Light Elevation',
    description: 'Light elevation for interactive elements',
    usage: 'Buttons, small components, hover states',
    shadows: [SHADOW_TOKENS['shadow-sm'], SHADOW_TOKENS['shadow-md']],
    zIndex: 10
  },
  'level-3': {
    level: 3,
    name: 'Medium Elevation',
    description: 'Medium elevation for floating elements',
    usage: 'Dropdowns, tooltips, floating panels',
    shadows: [SHADOW_TOKENS['shadow-md'], SHADOW_TOKENS['shadow-lg']],
    zIndex: 100
  },
  'level-4': {
    level: 4,
    name: 'High Elevation',
    description: 'High elevation for overlays',
    usage: 'Modals, popovers, overlays',
    shadows: [SHADOW_TOKENS['shadow-lg'], SHADOW_TOKENS['shadow-xl']],
    zIndex: 1000
  },
  'level-5': {
    level: 5,
    name: 'Maximum Elevation',
    description: 'Maximum elevation for critical elements',
    usage: 'Critical modals, alerts, maximum priority',
    shadows: [SHADOW_TOKENS['shadow-xl'], SHADOW_TOKENS['shadow-2xl']],
    zIndex: 9999
  }
};

// Shadow System Manager
export class ShadowSystemManager {
  private tokens: Map<string, ShadowToken> = new Map();
  private levels: Map<string, ElevationLevel> = new Map();

  constructor() {
    this.initializeTokens();
    this.initializeLevels();
  }

  private initializeTokens(): void {
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      this.tokens.set(key, token);
    });
  }

  private initializeLevels(): void {
    Object.entries(ELEVATION_LEVELS).forEach(([key, level]) => {
      this.levels.set(key, level);
    });
  }

  // Get shadow token
  getToken(name: string): ShadowToken | undefined {
    return this.tokens.get(name);
  }

  // Get all tokens
  getAllTokens(): ShadowToken[] {
    return Array.from(this.tokens.values());
  }

  // Get tokens by category
  getTokensByCategory(category: string): ShadowToken[] {
    return Array.from(this.tokens.values()).filter(token => 
      token.category === category
    );
  }

  // Get elevation level
  getLevel(name: string): ElevationLevel | undefined {
    return this.levels.get(name);
  }

  // Get all levels
  getAllLevels(): ElevationLevel[] {
    return Array.from(this.levels.values());
  }

  // Generate custom shadow
  generateCustomShadow(
    offsetX: number,
    offsetY: number,
    blurRadius: number,
    spreadRadius: number,
    color: string,
    opacity: number
  ): ShadowToken {
    const value = `${offsetX}px ${offsetY}px ${blurRadius}px ${spreadRadius}px ${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
    
    return {
      name: `Custom Shadow`,
      value,
      description: `Custom shadow: ${offsetX}px ${offsetY}px ${blurRadius}px`,
      usage: 'Custom shadow for specific needs',
      elevation: Math.max(offsetY, blurRadius),
      category: 'medium',
      css: {
        boxShadow: value
      },
      accessibility: {
        highContrast: opacity >= 0.1,
        reducedMotion: blurRadius <= 10
      }
    };
  }

  // Generate CSS custom properties
  generateCSSVariables(): string {
    let css = ':root {\n';
    css += '  /* Shadow Tokens */\n';
    
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      css += `  --${key}: ${token.value};\n`;
    });
    
    css += '\n  /* Elevation Levels */\n';
    Object.entries(ELEVATION_LEVELS).forEach(([key, level]) => {
      css += `  --elevation-${level.level}: ${level.zIndex};\n`;
    });
    
    css += '}\n\n';
    
    // High contrast mode
    css += '@media (prefers-contrast: high) {\n';
    css += '  :root {\n';
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      if (token.accessibility.highContrast) {
        css += `    --${key}: ${token.value};\n`;
      } else {
        // Generate high contrast version
        const highContrastValue = token.value.replace(/rgba\(0, 0, 0, 0\.\d+\)/g, 'rgba(0, 0, 0, 0.8)');
        css += `    --${key}: ${highContrastValue};\n`;
      }
    });
    css += '  }\n';
    css += '}\n\n';
    
    // Reduced motion
    css += '@media (prefers-reduced-motion: reduce) {\n';
    css += '  :root {\n';
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      if (token.accessibility.reducedMotion) {
        css += `    --${key}: ${token.value};\n`;
      } else {
        // Generate reduced motion version (subtle shadow)
        css += `    --${key}: 0 1px 2px 0 rgba(0, 0, 0, 0.1);\n`;
      }
    });
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate Tailwind config
  generateTailwindConfig(): object {
    const boxShadow: Record<string, string> = {};
    const zIndex: Record<string, number> = {};
    
    // Shadow tokens
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      const tailwindKey = key.replace('shadow-', '');
      boxShadow[tailwindKey] = token.value;
    });
    
    // Elevation levels
    Object.entries(ELEVATION_LEVELS).forEach(([key, level]) => {
      zIndex[`elevation-${level.level}`] = level.zIndex;
    });
    
    return {
      theme: {
        extend: {
          boxShadow,
          zIndex
        }
      }
    };
  }

  // Generate shadow utilities
  generateShadowUtilities(): string {
    let css = '';
    
    // Shadow utilities
    Object.entries(SHADOW_TOKENS).forEach(([key, token]) => {
      const utilityKey = key.replace('shadow-', '');
      css += `.shadow-${utilityKey} { box-shadow: ${token.value}; }\n`;
    });
    
    css += '\n';
    
    // Elevation utilities
    Object.entries(ELEVATION_LEVELS).forEach(([key, level]) => {
      css += `.elevation-${level.level} {\n`;
      css += `  z-index: ${level.zIndex};\n`;
      if (level.shadows.length > 0) {
        css += `  box-shadow: ${level.shadows[0].value};\n`;
      }
      css += '}\n';
    });
    
    return css;
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const tokens = Array.from(this.tokens.values());
    const levels = Array.from(this.levels.values());
    
    const report = {
      totalTokens: tokens.length,
      totalLevels: levels.length,
      highContrastCompliant: tokens.filter(t => t.accessibility.highContrast).length,
      reducedMotionCompliant: tokens.filter(t => t.accessibility.reducedMotion).length,
      categories: {
        subtle: tokens.filter(t => t.category === 'subtle').length,
        medium: tokens.filter(t => t.category === 'medium').length,
        strong: tokens.filter(t => t.category === 'strong').length,
        dramatic: tokens.filter(t => t.category === 'dramatic').length
      },
      issues: [] as string[]
    };
    
    // Check for accessibility issues
    const nonHighContrast = tokens.filter(t => !t.accessibility.highContrast);
    if (nonHighContrast.length > 0) {
      report.issues.push(`${nonHighContrast.length} shadows not optimized for high contrast mode`);
    }
    
    const nonReducedMotion = tokens.filter(t => !t.accessibility.reducedMotion);
    if (nonReducedMotion.length > 0) {
      report.issues.push(`${nonReducedMotion.length} shadows not optimized for reduced motion`);
    }
    
    return report;
  }

  // Get shadow recommendations
  getShadowRecommendations(): string[] {
    const recommendations: string[] = [];
    const tokens = Array.from(this.tokens.values());
    
    // Check for high contrast compliance
    const nonHighContrast = tokens.filter(t => !t.accessibility.highContrast);
    if (nonHighContrast.length > 0) {
      recommendations.push(`Improve high contrast support for: ${nonHighContrast.map(t => t.name).join(', ')}`);
    }
    
    // Check for reduced motion compliance
    const nonReducedMotion = tokens.filter(t => !t.accessibility.reducedMotion);
    if (nonReducedMotion.length > 0) {
      recommendations.push(`Optimize for reduced motion: ${nonReducedMotion.map(t => t.name).join(', ')}`);
    }
    
    // Check for shadow variety
    const categories = ['subtle', 'medium', 'strong', 'dramatic'];
    const missingCategories = categories.filter(cat => 
      !tokens.some(t => t.category === cat)
    );
    
    if (missingCategories.length > 0) {
      recommendations.push(`Consider adding shadows for categories: ${missingCategories.join(', ')}`);
    }
    
    return recommendations;
  }
}

// Export shadow system manager
export const shadowSystem = new ShadowSystemManager();
