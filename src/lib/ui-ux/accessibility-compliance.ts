// Advanced Accessibility Compliance System - WCAG 2.1 Standards
export interface AccessibilityRule {
  id: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  category: 'perceivable' | 'operable' | 'understandable' | 'robust';
  description: string;
  criteria: string;
  techniques: string[];
  examples: string[];
  violations: string[];
  automated: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface AccessibilityTest {
  id: string;
  name: string;
  type: 'automated' | 'manual' | 'assistive-technology';
  description: string;
  rules: string[];
  tools: string[];
  duration: string;
  frequency: 'continuous' | 'daily' | 'weekly' | 'monthly';
}

export interface AccessibilityIssue {
  id: string;
  ruleId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  element: string;
  page: string;
  impact: string;
  recommendation: string;
  status: 'open' | 'in-progress' | 'resolved' | 'false-positive';
  createdAt: Date;
  updatedAt: Date;
}

// WCAG 2.1 Accessibility Rules
export const ACCESSIBILITY_RULES: Record<string, AccessibilityRule> = {
  'color-contrast': {
    id: 'color-contrast',
    name: 'Color Contrast',
    level: 'AA',
    category: 'perceivable',
    description: 'Text and images of text have a contrast ratio of at least 4.5:1',
    criteria: '1.4.3 Contrast (Minimum)',
    techniques: [
      'Use sufficient color contrast ratios',
      'Test with color contrast analyzers',
      'Provide alternative text for images'
    ],
    examples: [
      'Dark text on light background',
      'High contrast color combinations',
      'Sufficient contrast for all text sizes'
    ],
    violations: [
      'Light gray text on white background',
      'Insufficient contrast ratios',
      'Color-only information conveyance'
    ],
    automated: true,
    priority: 'critical'
  },
  'keyboard-navigation': {
    id: 'keyboard-navigation',
    name: 'Keyboard Navigation',
    level: 'A',
    category: 'operable',
    description: 'All functionality is available from a keyboard',
    criteria: '2.1.1 Keyboard',
    techniques: [
      'Implement keyboard event handlers',
      'Provide visible focus indicators',
      'Ensure logical tab order'
    ],
    examples: [
      'Tab navigation through all interactive elements',
      'Visible focus indicators',
      'Keyboard shortcuts for common actions'
    ],
    violations: [
      'Elements not accessible via keyboard',
      'Missing focus indicators',
      'Broken tab order'
    ],
    automated: false,
    priority: 'critical'
  },
  'focus-management': {
    id: 'focus-management',
    name: 'Focus Management',
    level: 'A',
    category: 'operable',
    description: 'Focus is visible and managed appropriately',
    criteria: '2.4.7 Focus Visible',
    techniques: [
      'Provide visible focus indicators',
      'Manage focus in dynamic content',
      'Ensure focus is not trapped'
    ],
    examples: [
      'Clear focus outlines',
      'Focus management in modals',
      'Skip links for navigation'
    ],
    violations: [
      'Invisible focus indicators',
      'Focus trapped in modals',
      'Missing skip links'
    ],
    automated: false,
    priority: 'high'
  },
  'alt-text': {
    id: 'alt-text',
    name: 'Alternative Text',
    level: 'A',
    category: 'perceivable',
    description: 'Images have appropriate alternative text',
    criteria: '1.1.1 Non-text Content',
    techniques: [
      'Provide descriptive alt text',
      'Use empty alt for decorative images',
      'Include text alternatives for complex images'
    ],
    examples: [
      'Descriptive alt text for meaningful images',
      'Empty alt="" for decorative images',
      'Long descriptions for complex charts'
    ],
    violations: [
      'Missing alt attributes',
      'Generic alt text like "image"',
      'Alt text that doesn\'t describe the image'
    ],
    automated: true,
    priority: 'high'
  },
  'heading-structure': {
    id: 'heading-structure',
    name: 'Heading Structure',
    level: 'A',
    category: 'perceivable',
    description: 'Headings are properly structured and hierarchical',
    criteria: '1.3.1 Info and Relationships',
    techniques: [
      'Use proper heading hierarchy (h1-h6)',
      'Don\'t skip heading levels',
      'Use headings to organize content'
    ],
    examples: [
      'Logical heading hierarchy',
      'One h1 per page',
      'Proper heading nesting'
    ],
    violations: [
      'Skipped heading levels',
      'Multiple h1 elements',
      'Headings used for styling only'
    ],
    automated: true,
    priority: 'medium'
  },
  'form-labels': {
    id: 'form-labels',
    name: 'Form Labels',
    level: 'A',
    category: 'perceivable',
    description: 'Form inputs have associated labels',
    criteria: '1.3.1 Info and Relationships',
    techniques: [
      'Use label elements for form controls',
      'Associate labels with inputs using for/id',
      'Provide instructions for complex forms'
    ],
    examples: [
      'Proper label-input associations',
      'Clear form instructions',
      'Error messages associated with inputs'
    ],
    violations: [
      'Missing form labels',
      'Labels not associated with inputs',
      'Unclear form instructions'
    ],
    automated: true,
    priority: 'high'
  },
  'aria-labels': {
    id: 'aria-labels',
    name: 'ARIA Labels',
    level: 'A',
    category: 'perceivable',
    description: 'Interactive elements have accessible names',
    criteria: '4.1.2 Name, Role, Value',
    techniques: [
      'Use aria-label for accessible names',
      'Use aria-labelledby for complex labels',
      'Provide role attributes where needed'
    ],
    examples: [
      'aria-label for buttons without text',
      'aria-labelledby for complex controls',
      'Proper ARIA roles and states'
    ],
    violations: [
      'Missing accessible names',
      'Incorrect ARIA usage',
      'Missing ARIA roles'
    ],
    automated: true,
    priority: 'high'
  },
  'error-identification': {
    id: 'error-identification',
    name: 'Error Identification',
    level: 'A',
    category: 'understandable',
    description: 'Input errors are identified and described to the user',
    criteria: '3.3.1 Error Identification',
    techniques: [
      'Provide clear error messages',
      'Associate errors with form fields',
      'Use aria-describedby for error messages'
    ],
    examples: [
      'Clear error messages',
      'Errors associated with specific fields',
      'Visual and programmatic error indication'
    ],
    violations: [
      'Generic error messages',
      'Errors not associated with fields',
      'No programmatic error indication'
    ],
    automated: false,
    priority: 'high'
  },
  'language-identification': {
    id: 'language-identification',
    name: 'Language Identification',
    level: 'A',
    category: 'understandable',
    description: 'The default human language of each page is programmatically determined',
    criteria: '3.1.1 Language of Page',
    techniques: [
      'Use lang attribute on html element',
      'Specify language for content in different languages',
      'Use hreflang for language alternatives'
    ],
    examples: [
      'lang="en" on html element',
      'lang attributes for foreign language content',
      'Proper language declarations'
    ],
    violations: [
      'Missing lang attribute',
      'Incorrect language codes',
      'No language specification for foreign content'
    ],
    automated: true,
    priority: 'medium'
  },
  'responsive-design': {
    id: 'responsive-design',
    name: 'Responsive Design',
    level: 'A',
    category: 'perceivable',
    description: 'Content is accessible across different screen sizes and orientations',
    criteria: '1.4.10 Reflow',
    techniques: [
      'Use responsive design principles',
      'Test on different screen sizes',
      'Ensure content reflows properly'
    ],
    examples: [
      'Mobile-friendly layouts',
      'Readable text at all sizes',
      'Touch-friendly interactive elements'
    ],
    violations: [
      'Fixed width layouts',
      'Text too small on mobile',
      'Interactive elements too small to touch'
    ],
    automated: false,
    priority: 'high'
  }
};

// Accessibility Tests
export const ACCESSIBILITY_TESTS: Record<string, AccessibilityTest> = {
  'automated-scan': {
    id: 'automated-scan',
    name: 'Automated Accessibility Scan',
    type: 'automated',
    description: 'Automated testing using accessibility tools',
    rules: ['color-contrast', 'alt-text', 'heading-structure', 'form-labels', 'aria-labels', 'language-identification'],
    tools: ['axe-core', 'WAVE', 'Lighthouse', 'Pa11y'],
    duration: '5 minutes',
    frequency: 'continuous'
  },
  'keyboard-testing': {
    id: 'keyboard-testing',
    name: 'Keyboard Navigation Testing',
    type: 'manual',
    description: 'Manual testing of keyboard navigation',
    rules: ['keyboard-navigation', 'focus-management'],
    tools: ['Keyboard', 'Screen reader'],
    duration: '30 minutes',
    frequency: 'weekly'
  },
  'screen-reader-testing': {
    id: 'screen-reader-testing',
    name: 'Screen Reader Testing',
    type: 'assistive-technology',
    description: 'Testing with screen reader software',
    rules: ['alt-text', 'aria-labels', 'heading-structure', 'form-labels'],
    tools: ['NVDA', 'JAWS', 'VoiceOver', 'TalkBack'],
    duration: '60 minutes',
    frequency: 'monthly'
  },
  'color-contrast-testing': {
    id: 'color-contrast-testing',
    name: 'Color Contrast Testing',
    type: 'automated',
    description: 'Testing color contrast ratios',
    rules: ['color-contrast'],
    tools: ['WebAIM Contrast Checker', 'Colour Contrast Analyser', 'axe-core'],
    duration: '15 minutes',
    frequency: 'daily'
  }
};

// Accessibility Compliance Manager
export class AccessibilityComplianceManager {
  private rules: Map<string, AccessibilityRule> = new Map();
  private tests: Map<string, AccessibilityTest> = new Map();
  private issues: Map<string, AccessibilityIssue> = new Map();

  constructor() {
    this.initializeRules();
    this.initializeTests();
  }

  private initializeRules(): void {
    Object.entries(ACCESSIBILITY_RULES).forEach(([key, rule]) => {
      this.rules.set(key, rule);
    });
  }

  private initializeTests(): void {
    Object.entries(ACCESSIBILITY_TESTS).forEach(([key, test]) => {
      this.tests.set(key, test);
    });
  }

  // Get rule
  getRule(id: string): AccessibilityRule | undefined {
    return this.rules.get(id);
  }

  // Get all rules
  getAllRules(): AccessibilityRule[] {
    return Array.from(this.rules.values());
  }

  // Get rules by level
  getRulesByLevel(level: string): AccessibilityRule[] {
    return Array.from(this.rules.values()).filter(rule => 
      rule.level === level
    );
  }

  // Get rules by category
  getRulesByCategory(category: string): AccessibilityRule[] {
    return Array.from(this.rules.values()).filter(rule => 
      rule.category === category
    );
  }

  // Get test
  getTest(id: string): AccessibilityTest | undefined {
    return this.tests.get(id);
  }

  // Get all tests
  getAllTests(): AccessibilityTest[] {
    return Array.from(this.tests.values());
  }

  // Add issue
  addIssue(issue: AccessibilityIssue): void {
    this.issues.set(issue.id, issue);
  }

  // Get issues by severity
  getIssuesBySeverity(severity: string): AccessibilityIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.severity === severity
    );
  }

  // Get issues by status
  getIssuesByStatus(status: string): AccessibilityIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.status === status
    );
  }

  // Calculate compliance score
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

  // Generate compliance report
  generateComplianceReport(): object {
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
      recommendations: this.generateComplianceRecommendations(issues)
    };

    return report;
  }

  // Generate compliance recommendations
  private generateComplianceRecommendations(issues: AccessibilityIssue[]): string[] {
    const recommendations: string[] = [];
    
    const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved');
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical accessibility issues immediately`);
    }

    const highIssues = issues.filter(i => i.severity === 'high' && i.status !== 'resolved');
    if (highIssues.length > 0) {
      recommendations.push(`Prioritize ${highIssues.length} high-severity accessibility issues`);
    }

    const automatedIssues = issues.filter(i => {
      const rule = this.rules.get(i.ruleId);
      return rule?.automated && i.status !== 'resolved';
    });
    if (automatedIssues.length > 0) {
      recommendations.push(`Fix ${automatedIssues.length} automated accessibility issues`);
    }

    recommendations.push('Implement continuous accessibility testing');
    recommendations.push('Train development team on accessibility best practices');
    recommendations.push('Regular accessibility audits and reviews');

    return recommendations;
  }

  // Get accessibility recommendations
  getAccessibilityRecommendations(): string[] {
    const recommendations: string[] = [];
    const rules = Array.from(this.rules.values());
    const issues = Array.from(this.issues.values());

    // Check for critical issues
    const criticalIssues = issues.filter(i => i.severity === 'critical');
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical accessibility issues`);
    }

    // Check for missing automated rules
    const automatedRules = rules.filter(r => r.automated);
    const automatedIssues = issues.filter(i => {
      const rule = rules.find(r => r.id === i.ruleId);
      return rule?.automated;
    });
    if (automatedIssues.length < automatedRules.length) {
      recommendations.push('Implement automated accessibility testing for all automated rules');
    }

    // Check for compliance levels
    const aaScore = this.calculateComplianceScore('AA');
    if (aaScore < 80) {
      recommendations.push('Improve WCAG AA compliance - current score is below 80%');
    }

    return recommendations;
  }
}

// Export accessibility compliance manager
export const accessibilityCompliance = new AccessibilityComplianceManager();
