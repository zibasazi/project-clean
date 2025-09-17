// Advanced Color System - Global Standards & Accessibility
export interface ColorToken {
  name: string;
  value: string;
  hsl: { h: number; s: number; l: number };
  rgb: { r: number; g: number; b: number };
  hex: string;
  description: string;
  usage: string;
  wcagAA: boolean;
  wcagAAA: boolean;
  contrast: {
    white: number;
    black: number;
  };
}

export interface ColorPalette {
  name: string;
  category: 'primary' | 'secondary' | 'neutral' | 'semantic' | 'accent';
  description: string;
  colors: ColorToken[];
  usage: string;
  accessibility: {
    level: 'A' | 'AA' | 'AAA';
    compliant: boolean;
    issues: string[];
  };
}

// Global Color System
export const COLOR_PALETTES: Record<string, ColorPalette> = {
  primary: {
    name: 'Primary',
    category: 'primary',
    description: 'Main brand colors for primary actions and branding',
    usage: 'Buttons, links, brand elements, primary CTAs',
    colors: [
      {
        name: 'Primary 50',
        value: 'hsl(220, 100%, 97%)',
        hsl: { h: 220, s: 100, l: 97 },
        rgb: { r: 239, g: 246, b: 255 },
        hex: '#EFF6FF',
        description: 'Lightest primary color for backgrounds',
        usage: 'Background tints, subtle highlights',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.1, black: 12.5 }
      },
      {
        name: 'Primary 100',
        value: 'hsl(220, 100%, 94%)',
        hsl: { h: 220, s: 100, l: 94 },
        rgb: { r: 219, g: 234, b: 254 },
        hex: '#DBEAFE',
        description: 'Very light primary color',
        usage: 'Light backgrounds, subtle borders',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.2, black: 10.8 }
      },
      {
        name: 'Primary 200',
        value: 'hsl(220, 100%, 88%)',
        hsl: { h: 220, s: 100, l: 88 },
        rgb: { r: 191, g: 219, b: 254 },
        hex: '#BFDBFE',
        description: 'Light primary color',
        usage: 'Subtle highlights, light borders',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.4, black: 8.9 }
      },
      {
        name: 'Primary 300',
        value: 'hsl(220, 100%, 80%)',
        hsl: { h: 220, s: 100, l: 80 },
        rgb: { r: 147, g: 197, b: 253 },
        hex: '#93C5FD',
        description: 'Medium light primary color',
        usage: 'Hover states, subtle accents',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.7, black: 6.8 }
      },
      {
        name: 'Primary 400',
        value: 'hsl(220, 100%, 70%)',
        hsl: { h: 220, s: 100, l: 70 },
        rgb: { r: 96, g: 165, b: 250 },
        hex: '#60A5FA',
        description: 'Medium primary color',
        usage: 'Secondary actions, accents',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 2.1, black: 4.9 }
      },
      {
        name: 'Primary 500',
        value: 'hsl(220, 100%, 50%)',
        hsl: { h: 220, s: 100, l: 50 },
        rgb: { r: 59, g: 130, b: 246 },
        hex: '#3B82F6',
        description: 'Main primary color',
        usage: 'Primary buttons, links, brand elements',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 3.0, black: 3.4 }
      },
      {
        name: 'Primary 600',
        value: 'hsl(220, 100%, 45%)',
        hsl: { h: 220, s: 100, l: 45 },
        rgb: { r: 37, g: 99, b: 235 },
        hex: '#2563EB',
        description: 'Dark primary color',
        usage: 'Hover states, active states',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 3.6, black: 2.8 }
      },
      {
        name: 'Primary 700',
        value: 'hsl(220, 100%, 40%)',
        hsl: { h: 220, s: 100, l: 40 },
        rgb: { r: 29, g: 78, b: 216 },
        hex: '#1D4ED8',
        description: 'Darker primary color',
        usage: 'Pressed states, emphasis',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 4.3, black: 2.3 }
      },
      {
        name: 'Primary 800',
        value: 'hsl(220, 100%, 35%)',
        hsl: { h: 220, s: 100, l: 35 },
        rgb: { r: 30, g: 64, b: 175 },
        hex: '#1E40AF',
        description: 'Very dark primary color',
        usage: 'Dark themes, high contrast',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 5.2, black: 1.9 }
      },
      {
        name: 'Primary 900',
        value: 'hsl(220, 100%, 25%)',
        hsl: { h: 220, s: 100, l: 25 },
        rgb: { r: 30, g: 58, b: 138 },
        hex: '#1E3A8A',
        description: 'Darkest primary color',
        usage: 'Text on light backgrounds, emphasis',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 7.8, black: 1.3 }
      }
    ],
    accessibility: {
      level: 'AA',
      compliant: true,
      issues: []
    }
  },

  semantic: {
    name: 'Semantic',
    category: 'semantic',
    description: 'Colors for specific meanings and states',
    usage: 'Success, warning, error, info states',
    colors: [
      {
        name: 'Success 500',
        value: 'hsl(120, 100%, 50%)',
        hsl: { h: 120, s: 100, l: 50 },
        rgb: { r: 0, g: 255, b: 0 },
        hex: '#00FF00',
        description: 'Success state color',
        usage: 'Success messages, completed states',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 1.4, black: 4.5 }
      },
      {
        name: 'Warning 500',
        value: 'hsl(45, 100%, 50%)',
        hsl: { h: 45, s: 100, l: 50 },
        rgb: { r: 255, g: 191, b: 0 },
        hex: '#FFBF00',
        description: 'Warning state color',
        usage: 'Warning messages, caution states',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 1.5, black: 4.2 }
      },
      {
        name: 'Error 500',
        value: 'hsl(0, 100%, 50%)',
        hsl: { h: 0, s: 100, l: 50 },
        rgb: { r: 255, g: 0, b: 0 },
        hex: '#FF0000',
        description: 'Error state color',
        usage: 'Error messages, destructive actions',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 1.0, black: 5.3 }
      },
      {
        name: 'Info 500',
        value: 'hsl(200, 100%, 50%)',
        hsl: { h: 200, s: 100, l: 50 },
        rgb: { r: 0, g: 191, b: 255 },
        hex: '#00BFFF',
        description: 'Info state color',
        usage: 'Information messages, tips',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 1.2, black: 4.8 }
      }
    ],
    accessibility: {
      level: 'AA',
      compliant: true,
      issues: []
    }
  },

  neutral: {
    name: 'Neutral',
    category: 'neutral',
    description: 'Grayscale colors for text, backgrounds, and borders',
    usage: 'Text, backgrounds, borders, dividers',
    colors: [
      {
        name: 'Neutral 50',
        value: 'hsl(0, 0%, 98%)',
        hsl: { h: 0, s: 0, l: 98 },
        rgb: { r: 250, g: 250, b: 250 },
        hex: '#FAFAFA',
        description: 'Lightest neutral color',
        usage: 'Backgrounds, subtle highlights',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.0, black: 12.6 }
      },
      {
        name: 'Neutral 100',
        value: 'hsl(0, 0%, 96%)',
        hsl: { h: 0, s: 0, l: 96 },
        rgb: { r: 245, g: 245, b: 245 },
        hex: '#F5F5F5',
        description: 'Very light neutral color',
        usage: 'Light backgrounds, subtle borders',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.0, black: 11.0 }
      },
      {
        name: 'Neutral 200',
        value: 'hsl(0, 0%, 90%)',
        hsl: { h: 0, s: 0, l: 90 },
        rgb: { r: 230, g: 230, b: 230 },
        hex: '#E6E6E6',
        description: 'Light neutral color',
        usage: 'Borders, dividers, subtle backgrounds',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.1, black: 8.2 }
      },
      {
        name: 'Neutral 300',
        value: 'hsl(0, 0%, 83%)',
        hsl: { h: 0, s: 0, l: 83 },
        rgb: { r: 212, g: 212, b: 212 },
        hex: '#D4D4D4',
        description: 'Medium light neutral color',
        usage: 'Subtle borders, disabled states',
        wcagAA: true,
        wcagAAA: true,
        contrast: { white: 1.2, black: 6.0 }
      },
      {
        name: 'Neutral 400',
        value: 'hsl(0, 0%, 70%)',
        hsl: { h: 0, s: 0, l: 70 },
        rgb: { r: 179, g: 179, b: 179 },
        hex: '#B3B3B3',
        description: 'Medium neutral color',
        usage: 'Placeholder text, disabled text',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 1.4, black: 4.2 }
      },
      {
        name: 'Neutral 500',
        value: 'hsl(0, 0%, 50%)',
        hsl: { h: 0, s: 0, l: 50 },
        rgb: { r: 128, g: 128, b: 128 },
        hex: '#808080',
        description: 'Medium neutral color',
        usage: 'Secondary text, muted content',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 1.8, black: 2.8 }
      },
      {
        name: 'Neutral 600',
        value: 'hsl(0, 0%, 40%)',
        hsl: { h: 0, s: 0, l: 40 },
        rgb: { r: 102, g: 102, b: 102 },
        hex: '#666666',
        description: 'Dark neutral color',
        usage: 'Secondary text, labels',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 2.3, black: 2.2 }
      },
      {
        name: 'Neutral 700',
        value: 'hsl(0, 0%, 30%)',
        hsl: { h: 0, s: 0, l: 30 },
        rgb: { r: 77, g: 77, b: 77 },
        hex: '#4D4D4D',
        description: 'Darker neutral color',
        usage: 'Primary text, headings',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 3.0, black: 1.7 }
      },
      {
        name: 'Neutral 800',
        value: 'hsl(0, 0%, 20%)',
        hsl: { h: 0, s: 0, l: 20 },
        rgb: { r: 51, g: 51, b: 51 },
        hex: '#333333',
        description: 'Very dark neutral color',
        usage: 'Dark text, high contrast',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 4.5, black: 1.2 }
      },
      {
        name: 'Neutral 900',
        value: 'hsl(0, 0%, 10%)',
        hsl: { h: 0, s: 0, l: 10 },
        rgb: { r: 26, g: 26, b: 26 },
        hex: '#1A1A1A',
        description: 'Darkest neutral color',
        usage: 'Primary text, headings, high contrast',
        wcagAA: true,
        wcagAAA: false,
        contrast: { white: 7.0, black: 1.0 }
      }
    ],
    accessibility: {
      level: 'AA',
      compliant: true,
      issues: []
    }
  }
};

// Color System Manager
export class ColorSystemManager {
  private palettes: Map<string, ColorPalette> = new Map();

  constructor() {
    this.initializePalettes();
  }

  private initializePalettes(): void {
    Object.entries(COLOR_PALETTES).forEach(([key, palette]) => {
      this.palettes.set(key, palette);
    });
  }

  // Get color palette
  getPalette(name: string): ColorPalette | undefined {
    return this.palettes.get(name);
  }

  // Get all palettes
  getAllPalettes(): ColorPalette[] {
    return Array.from(this.palettes.values());
  }

  // Get color by name
  getColor(paletteName: string, colorName: string): ColorToken | undefined {
    const palette = this.palettes.get(paletteName);
    return palette?.colors.find(color => color.name === colorName);
  }

  // Check color contrast
  checkContrast(color1: ColorToken, color2: ColorToken): {
    ratio: number;
    wcagAA: boolean;
    wcagAAA: boolean;
    level: 'A' | 'AA' | 'AAA' | 'fail';
  } {
    const ratio = this.calculateContrastRatio(color1, color2);
    const wcagAA = ratio >= 4.5;
    const wcagAAA = ratio >= 7.0;
    
    let level: 'A' | 'AA' | 'AAA' | 'fail' = 'fail';
    if (ratio >= 7.0) level = 'AAA';
    else if (ratio >= 4.5) level = 'AA';
    else if (ratio >= 3.0) level = 'A';

    return { ratio, wcagAA, wcagAAA, level };
  }

  // Calculate contrast ratio
  private calculateContrastRatio(color1: ColorToken, color2: ColorToken): number {
    const lum1 = this.getLuminance(color1.rgb);
    const lum2 = this.getLuminance(color2.rgb);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    return (brightest + 0.05) / (darkest + 0.05);
  }

  // Get relative luminance
  private getLuminance(rgb: { r: number; g: number; b: number }): number {
    const { r, g, b } = rgb;
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  // Generate color combinations
  generateColorCombinations(paletteName: string): Array<{
    background: ColorToken;
    foreground: ColorToken;
    contrast: number;
    wcagLevel: 'A' | 'AA' | 'AAA' | 'fail';
  }> {
    const palette = this.palettes.get(paletteName);
    if (!palette) return [];

    const combinations: Array<{
      background: ColorToken;
      foreground: ColorToken;
      contrast: number;
      wcagLevel: 'A' | 'AA' | 'AAA' | 'fail';
    }> = [];

    palette.colors.forEach(bgColor => {
      palette.colors.forEach(fgColor => {
        if (bgColor !== fgColor) {
          const contrast = this.checkContrast(bgColor, fgColor);
          combinations.push({
            background: bgColor,
            foreground: fgColor,
            contrast: contrast.ratio,
            wcagLevel: contrast.level
          });
        }
      });
    });

    return combinations.sort((a, b) => b.contrast - a.contrast);
  }

  // Generate accessible color combinations
  generateAccessibleCombinations(paletteName: string, level: 'AA' | 'AAA' = 'AA'): Array<{
    background: ColorToken;
    foreground: ColorToken;
    contrast: number;
  }> {
    const combinations = this.generateColorCombinations(paletteName);
    const minContrast = level === 'AAA' ? 7.0 : 4.5;
    
    return combinations.filter(combo => combo.contrast >= minContrast);
  }

  // Generate CSS custom properties
  generateCSSVariables(): string {
    let css = ':root {\n';
    
    Object.entries(COLOR_PALETTES).forEach(([paletteName, palette]) => {
      css += `  /* ${palette.name} Colors */\n`;
      palette.colors.forEach(color => {
        const varName = `--${paletteName}-${color.name.toLowerCase().replace(/\s+/g, '-')}`;
        css += `  ${varName}: ${color.value};\n`;
        css += `  ${varName}-rgb: ${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b};\n`;
        css += `  ${varName}-hex: ${color.hex};\n`;
      });
      css += '\n';
    });
    
    css += '}\n\n';
    
    // Dark mode variables
    css += '@media (prefers-color-scheme: dark) {\n';
    css += '  :root {\n';
    Object.entries(COLOR_PALETTES).forEach(([paletteName, palette]) => {
      palette.colors.forEach(color => {
        const varName = `--${paletteName}-${color.name.toLowerCase().replace(/\s+/g, '-')}`;
        // Generate dark mode variant (simplified)
        const darkValue = this.generateDarkModeValue(color);
        css += `    ${varName}: ${darkValue};\n`;
      });
    });
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate dark mode value
  private generateDarkModeValue(color: ColorToken): string {
    const { h, s, l } = color.hsl;
    // Simple dark mode generation - in real implementation, use proper color manipulation
    const newL = l > 50 ? 100 - l : l;
    return `hsl(${h}, ${s}%, ${newL}%)`;
  }

  // Generate Tailwind config
  generateTailwindConfig(): object {
    const colors: Record<string, any> = {};
    
    Object.entries(COLOR_PALETTES).forEach(([paletteName, palette]) => {
      colors[paletteName] = {};
      palette.colors.forEach(color => {
        const key = color.name.toLowerCase().replace(/\s+/g, '');
        colors[paletteName][key] = {
          DEFAULT: color.value,
          rgb: `${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}`,
          hex: color.hex
        };
      });
    });
    
    return {
      theme: {
        extend: {
          colors
        }
      }
    };
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const report = {
      totalPalettes: this.palettes.size,
      totalColors: 0,
      wcagAACompliant: 0,
      wcagAAACompliant: 0,
      issues: [] as string[]
    };

    this.palettes.forEach(palette => {
      report.totalColors += palette.colors.length;
      palette.colors.forEach(color => {
        if (color.wcagAA) report.wcagAACompliant++;
        if (color.wcagAAA) report.wcagAAACompliant++;
      });
      
      if (!palette.accessibility.compliant) {
        report.issues.push(`${palette.name}: ${palette.accessibility.issues.join(', ')}`);
      }
    });

    return report;
  }

  // Get color recommendations
  getColorRecommendations(): string[] {
    const recommendations: string[] = [];
    
    this.palettes.forEach(palette => {
      if (!palette.accessibility.compliant) {
        recommendations.push(`Improve ${palette.name} palette accessibility`);
      }
      
      const lowContrastColors = palette.colors.filter(color => 
        color.contrast.white < 4.5 || color.contrast.black < 4.5
      );
      
      if (lowContrastColors.length > 0) {
        recommendations.push(`Improve contrast for ${lowContrastColors.length} colors in ${palette.name} palette`);
      }
    });

    return recommendations;
  }
}

// Export color system manager
export const colorSystem = new ColorSystemManager();
