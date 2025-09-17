// Advanced Color Contrast System - WCAG Compliance
export interface ColorContrastRule {
  id: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  ratio: number;
  textSize: 'normal' | 'large';
  examples: string[];
  violations: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface ColorPair {
  foreground: string;
  background: string;
  ratio: number;
  level: 'A' | 'AA' | 'AAA' | 'fail';
  description: string;
}

export interface ContrastTest {
  id: string;
  name: string;
  description: string;
  elements: string[];
  tools: string[];
  frequency: 'continuous' | 'daily' | 'weekly' | 'monthly';
}

export interface ContrastIssue {
  id: string;
  ruleId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  element: string;
  page: string;
  foreground: string;
  background: string;
  ratio: number;
  requiredRatio: number;
  solution: string;
  status: 'open' | 'in-progress' | 'resolved' | 'false-positive';
  createdAt: Date;
  updatedAt: Date;
}

// Color Contrast Rules
export const COLOR_CONTRAST_RULES: Record<string, ColorContrastRule> = {
  'normal-text-aa': {
    id: 'normal-text-aa',
    name: 'Normal Text AA',
    level: 'AA',
    description: 'Normal text must have a contrast ratio of at least 4.5:1',
    ratio: 4.5,
    textSize: 'normal',
    examples: [
      'Body text on white background',
      'Form labels and descriptions',
      'Navigation menu items'
    ],
    violations: [
      'Light gray text on white background',
      'Blue text on blue background',
      'Insufficient contrast for readability'
    ],
    priority: 'critical'
  },
  'large-text-aa': {
    id: 'large-text-aa',
    name: 'Large Text AA',
    level: 'AA',
    description: 'Large text must have a contrast ratio of at least 3:1',
    ratio: 3.0,
    textSize: 'large',
    examples: [
      'Headings and titles',
      'Large buttons and CTAs',
      'Banner text and headlines'
    ],
    violations: [
      'Large text with insufficient contrast',
      'Headings that are hard to read',
      'Banner text with poor visibility'
    ],
    priority: 'high'
  },
  'normal-text-aaa': {
    id: 'normal-text-aaa',
    name: 'Normal Text AAA',
    level: 'AAA',
    description: 'Normal text must have a contrast ratio of at least 7:1',
    ratio: 7.0,
    textSize: 'normal',
    examples: [
      'High-contrast body text',
      'Accessible form content',
      'Professional documentation'
    ],
    violations: [
      'Text that meets AA but not AAA',
      'Insufficient contrast for high accessibility',
      'Text that may be difficult for some users'
    ],
    priority: 'medium'
  },
  'large-text-aaa': {
    id: 'large-text-aaa',
    name: 'Large Text AAA',
    level: 'AAA',
    description: 'Large text must have a contrast ratio of at least 4.5:1',
    ratio: 4.5,
    textSize: 'large',
    examples: [
      'High-contrast headings',
      'Accessible large buttons',
      'Banner text with excellent visibility'
    ],
    violations: [
      'Large text that meets AA but not AAA',
      'Headings with insufficient contrast',
      'Large elements that may be hard to read'
    ],
    priority: 'medium'
  },
  'ui-components': {
    id: 'ui-components',
    name: 'UI Components',
    level: 'AA',
    description: 'UI components must have a contrast ratio of at least 3:1',
    ratio: 3.0,
    textSize: 'normal',
    examples: [
      'Button text and borders',
      'Form input borders',
      'Icon colors and backgrounds'
    ],
    violations: [
      'Button text that blends with background',
      'Form borders that are hard to see',
      'Icons with insufficient contrast'
    ],
    priority: 'high'
  },
  'graphical-objects': {
    id: 'graphical-objects',
    name: 'Graphical Objects',
    level: 'AA',
    description: 'Graphical objects must have a contrast ratio of at least 3:1',
    ratio: 3.0,
    textSize: 'normal',
    examples: [
      'Charts and graphs',
      'Icons and symbols',
      'Infographic elements'
    ],
    violations: [
      'Chart elements that are hard to distinguish',
      'Icons that blend with background',
      'Graphical elements with poor visibility'
    ],
    priority: 'high'
  }
};

// Color Pairs
export const COLOR_PAIRS: Record<string, ColorPair> = {
  'black-white': {
    foreground: '#000000',
    background: '#FFFFFF',
    ratio: 21.0,
    level: 'AAA',
    description: 'Maximum contrast - black text on white background'
  },
  'dark-gray-white': {
    foreground: '#333333',
    background: '#FFFFFF',
    ratio: 12.6,
    level: 'AAA',
    description: 'High contrast - dark gray text on white background'
  },
  'blue-white': {
    foreground: '#0066CC',
    background: '#FFFFFF',
    ratio: 4.5,
    level: 'AA',
    description: 'Good contrast - blue text on white background'
  },
  'gray-white': {
    foreground: '#666666',
    background: '#FFFFFF',
    ratio: 4.2,
    level: 'AA',
    description: 'Adequate contrast - gray text on white background'
  },
  'light-gray-white': {
    foreground: '#999999',
    background: '#FFFFFF',
    ratio: 2.8,
    level: 'fail',
    description: 'Insufficient contrast - light gray text on white background'
  },
  'white-dark': {
    foreground: '#FFFFFF',
    background: '#333333',
    ratio: 12.6,
    level: 'AAA',
    description: 'High contrast - white text on dark background'
  },
  'yellow-black': {
    foreground: '#FFFF00',
    background: '#000000',
    ratio: 19.6,
    level: 'AAA',
    description: 'High contrast - yellow text on black background'
  },
  'red-white': {
    foreground: '#CC0000',
    background: '#FFFFFF',
    ratio: 5.3,
    level: 'AA',
    description: 'Good contrast - red text on white background'
  }
};

// Contrast Tests
export const CONTRAST_TESTS: Record<string, ContrastTest> = {
  'automated-scan': {
    id: 'automated-scan',
    name: 'Automated Contrast Scan',
    description: 'Automated testing of color contrast ratios',
    elements: ['All text elements', 'UI components', 'Graphical objects'],
    tools: ['axe-core', 'WAVE', 'Lighthouse', 'Colour Contrast Analyser'],
    frequency: 'continuous'
  },
  'manual-verification': {
    id: 'manual-verification',
    name: 'Manual Contrast Verification',
    description: 'Manual verification of color contrast',
    elements: ['Critical text elements', 'Custom components', 'Dynamic content'],
    tools: ['WebAIM Contrast Checker', 'Colour Contrast Analyser', 'Browser dev tools'],
    frequency: 'weekly'
  },
  'user-testing': {
    id: 'user-testing',
    name: 'User Contrast Testing',
    description: 'Testing with users who have visual impairments',
    elements: ['All user-facing elements', 'Critical user flows', 'Accessibility features'],
    tools: ['User feedback', 'Accessibility testing', 'Screen reader testing'],
    frequency: 'monthly'
  }
};

// Color Contrast Manager
export class ColorContrastManager {
  private rules: Map<string, ColorContrastRule> = new Map();
  private pairs: Map<string, ColorPair> = new Map();
  private tests: Map<string, ContrastTest> = new Map();
  private issues: Map<string, ContrastIssue> = new Map();

  constructor() {
    this.initializeRules();
    this.initializePairs();
    this.initializeTests();
  }

  private initializeRules(): void {
    Object.entries(COLOR_CONTRAST_RULES).forEach(([key, rule]) => {
      this.rules.set(key, rule);
    });
  }

  private initializePairs(): void {
    Object.entries(COLOR_PAIRS).forEach(([key, pair]) => {
      this.pairs.set(key, pair);
    });
  }

  private initializeTests(): void {
    Object.entries(CONTRAST_TESTS).forEach(([key, test]) => {
      this.tests.set(key, test);
    });
  }

  // Get rule
  getRule(id: string): ColorContrastRule | undefined {
    return this.rules.get(id);
  }

  // Get all rules
  getAllRules(): ColorContrastRule[] {
    return Array.from(this.rules.values());
  }

  // Get rules by level
  getRulesByLevel(level: string): ColorContrastRule[] {
    return Array.from(this.rules.values()).filter(rule => 
      rule.level === level
    );
  }

  // Get color pair
  getColorPair(id: string): ColorPair | undefined {
    return this.pairs.get(id);
  }

  // Get all color pairs
  getAllColorPairs(): ColorPair[] {
    return Array.from(this.pairs.values());
  }

  // Get compliant color pairs
  getCompliantColorPairs(level: 'A' | 'AA' | 'AAA' = 'AA'): ColorPair[] {
    return Array.from(this.pairs.values()).filter(pair => 
      pair.level === level || pair.level === 'AAA'
    );
  }

  // Calculate contrast ratio
  calculateContrastRatio(foreground: string, background: string): number {
    const fgRgb = this.hexToRgb(foreground);
    const bgRgb = this.hexToRgb(background);
    
    if (!fgRgb || !bgRgb) return 0;

    const fgLuminance = this.getLuminance(fgRgb);
    const bgLuminance = this.getLuminance(bgRgb);
    
    const lighter = Math.max(fgLuminance, bgLuminance);
    const darker = Math.min(fgLuminance, bgLuminance);
    
    return (lighter + 0.05) / (darker + 0.05);
  }

  // Convert hex to RGB
  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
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

  // Check contrast compliance
  checkContrastCompliance(foreground: string, background: string, textSize: 'normal' | 'large' = 'normal'): {
    ratio: number;
    level: 'A' | 'AA' | 'AAA' | 'fail';
    compliant: boolean;
  } {
    const ratio = this.calculateContrastRatio(foreground, background);
    
    let level: 'A' | 'AA' | 'AAA' | 'fail' = 'fail';
    if (textSize === 'large') {
      if (ratio >= 4.5) level = 'AAA';
      else if (ratio >= 3.0) level = 'AA';
      else if (ratio >= 2.0) level = 'A';
    } else {
      if (ratio >= 7.0) level = 'AAA';
      else if (ratio >= 4.5) level = 'AA';
      else if (ratio >= 3.0) level = 'A';
    }
    
    return {
      ratio: Math.round(ratio * 100) / 100,
      level,
      compliant: level !== 'fail'
    };
  }

  // Add issue
  addIssue(issue: ContrastIssue): void {
    this.issues.set(issue.id, issue);
  }

  // Get issues by severity
  getIssuesBySeverity(severity: string): ContrastIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.severity === severity
    );
  }

  // Calculate contrast compliance score
  calculateComplianceScore(level: 'A' | 'AA' | 'AAA' = 'AA'): number {
    const rules = this.getRulesByLevel(level);
    const totalRules = rules.length;
    
    if (totalRules === 0) return 0;

    const compliantRules = rules.filter(rule => {
      const ruleIssues = Array.from(this.issues.values()).filter(issue => 
        issue.ruleId === rule.id && issue.status !== 'resolved'
      );
      return ruleIssues.length === 0;
    });

    return Math.round((compliantRules.length / totalRules) * 100);
  }

  // Generate contrast report
  generateContrastReport(): object {
    const rules = Array.from(this.rules.values());
    const issues = Array.from(this.issues.values());
    
    const report = {
      overallScore: this.calculateComplianceScore(),
      levelAScore: this.calculateComplianceScore('A'),
      levelAAScore: this.calculateComplianceScore('AA'),
      levelAAAScore: this.calculateComplianceScore('AAA'),
      totalRules: rules.length,
      totalIssues: issues.length,
      issuesBySeverity: {
        critical: issues.filter(i => i.severity === 'critical').length,
        high: issues.filter(i => i.severity === 'high').length,
        medium: issues.filter(i => i.severity === 'medium').length,
        low: issues.filter(i => i.severity === 'low').length
      },
      issuesByStatus: {
        open: issues.filter(i => i.status === 'open').length,
        inProgress: issues.filter(i => i.status === 'in-progress').length,
        resolved: issues.filter(i => i.status === 'resolved').length
      },
      recommendations: this.generateContrastRecommendations(issues)
    };

    return report;
  }

  // Generate contrast recommendations
  private generateContrastRecommendations(issues: ContrastIssue[]): string[] {
    const recommendations: string[] = [];
    
    const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved');
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical contrast issues immediately`);
    }

    const highIssues = issues.filter(i => i.severity === 'high' && i.status !== 'resolved');
    if (highIssues.length > 0) {
      recommendations.push(`Prioritize ${highIssues.length} high-severity contrast issues`);
    }

    const lowRatioIssues = issues.filter(i => i.ratio < 3.0 && i.status !== 'resolved');
    if (lowRatioIssues.length > 0) {
      recommendations.push(`Fix ${lowRatioIssues.length} elements with very low contrast ratios`);
    }

    recommendations.push('Implement automated contrast testing');
    recommendations.push('Use high-contrast color combinations');
    recommendations.push('Test with users who have visual impairments');

    return recommendations;
  }

  // Get contrast recommendations
  getContrastRecommendations(): string[] {
    const recommendations: string[] = [];
    const issues = Array.from(this.issues.values());

    // Check for critical issues
    const criticalIssues = issues.filter(i => i.severity === 'critical');
    if (criticalIssues.length > 0) {
      recommendations.push(`Fix ${criticalIssues.length} critical contrast issues`);
    }

    // Check for compliance levels
    const aaScore = this.calculateComplianceScore('AA');
    if (aaScore < 80) {
      recommendations.push('Improve WCAG AA contrast compliance - current score is below 80%');
    }

    // Check for low contrast ratios
    const lowContrastIssues = issues.filter(i => i.ratio < 4.5 && i.status !== 'resolved');
    if (lowContrastIssues.length > 0) {
      recommendations.push(`Improve contrast for ${lowContrastIssues.length} elements below AA standard`);
    }

    return recommendations;
  }
}

// Export color contrast manager
export const colorContrast = new ColorContrastManager();
