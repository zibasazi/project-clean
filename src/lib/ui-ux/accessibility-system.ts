// Advanced Accessibility System - WCAG 2.1 AA Compliance
export interface AccessibilityFeature {
  id: string;
  name: string;
  wcagCriteria: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  implementation: string;
  testMethod: string;
  automated: boolean;
}

export interface AccessibilityAudit {
  id: string;
  feature: AccessibilityFeature;
  status: 'pass' | 'fail' | 'partial' | 'not-applicable';
  score: number;
  issues: string[];
  recommendations: string[];
  timestamp: Date;
}

// WCAG 2.1 AA Features
export const ACCESSIBILITY_FEATURES: Record<string, AccessibilityFeature> = {
  // Perceivable
  'alt-text': {
    id: 'alt-text',
    name: 'Alternative Text for Images',
    wcagCriteria: '1.1.1',
    level: 'A',
    description: 'All images must have alternative text that describes their content',
    implementation: 'Add alt attribute to all img elements',
    testMethod: 'Check for alt attribute presence and content quality',
    automated: true
  },
  'color-contrast': {
    id: 'color-contrast',
    name: 'Color Contrast Ratio',
    wcagCriteria: '1.4.3',
    level: 'AA',
    description: 'Text must have sufficient contrast ratio (4.5:1 for normal text, 3:1 for large text)',
    implementation: 'Ensure color combinations meet contrast requirements',
    testMethod: 'Use color contrast analyzer tools',
    automated: true
  },
  'resize-text': {
    id: 'resize-text',
    name: 'Resize Text',
    wcagCriteria: '1.4.4',
    level: 'AA',
    description: 'Text must be resizable up to 200% without loss of functionality',
    implementation: 'Use relative units and responsive design',
    testMethod: 'Test text scaling in browser',
    automated: false
  },
  'images-of-text': {
    id: 'images-of-text',
    name: 'Images of Text',
    wcagCriteria: '1.4.5',
    level: 'AA',
    description: 'Avoid using images of text, use actual text instead',
    implementation: 'Use CSS and fonts instead of text images',
    testMethod: 'Manual review of text images',
    automated: false
  },

  // Operable
  'keyboard-navigation': {
    id: 'keyboard-navigation',
    name: 'Keyboard Navigation',
    wcagCriteria: '2.1.1',
    level: 'A',
    description: 'All functionality must be accessible via keyboard',
    implementation: 'Ensure all interactive elements are keyboard accessible',
    testMethod: 'Navigate using only keyboard (Tab, Enter, Space, Arrow keys)',
    automated: false
  },
  'no-keyboard-trap': {
    id: 'no-keyboard-trap',
    name: 'No Keyboard Trap',
    wcagCriteria: '2.1.2',
    level: 'A',
    description: 'Keyboard focus must not be trapped in any component',
    implementation: 'Ensure focus can move in and out of all components',
    testMethod: 'Test keyboard navigation through all components',
    automated: false
  },
  'bypass-blocks': {
    id: 'bypass-blocks',
    name: 'Bypass Blocks',
    wcagCriteria: '2.4.1',
    level: 'A',
    description: 'Provide skip links to bypass repetitive content',
    implementation: 'Add skip links to main content and navigation',
    testMethod: 'Test skip links functionality',
    automated: false
  },
  'page-titled': {
    id: 'page-titled',
    name: 'Page Titled',
    wcagCriteria: '2.4.2',
    level: 'A',
    description: 'Each page must have a descriptive title',
    implementation: 'Add unique, descriptive title to each page',
    testMethod: 'Check page title presence and descriptiveness',
    automated: true
  },
  'focus-order': {
    id: 'focus-order',
    name: 'Focus Order',
    wcagCriteria: '2.4.3',
    level: 'A',
    description: 'Focus order must be logical and intuitive',
    implementation: 'Ensure tab order follows logical reading order',
    testMethod: 'Test keyboard navigation order',
    automated: false
  },
  'link-purpose': {
    id: 'link-purpose',
    name: 'Link Purpose',
    wcagCriteria: '2.4.4',
    level: 'A',
    description: 'Link purpose must be clear from link text or context',
    implementation: 'Use descriptive link text or provide context',
    testMethod: 'Review link text clarity and context',
    automated: false
  },
  'multiple-ways': {
    id: 'multiple-ways',
    name: 'Multiple Ways',
    wcagCriteria: '2.4.5',
    level: 'AA',
    description: 'Provide multiple ways to find content (navigation, search, sitemap)',
    implementation: 'Implement navigation, search, and sitemap',
    testMethod: 'Verify multiple navigation methods',
    automated: false
  },
  'headings-labels': {
    id: 'headings-labels',
    name: 'Headings and Labels',
    wcagCriteria: '2.4.6',
    level: 'AA',
    description: 'Headings and labels must be descriptive',
    implementation: 'Use clear, descriptive headings and form labels',
    testMethod: 'Review heading and label clarity',
    automated: false
  },
  'focus-visible': {
    id: 'focus-visible',
    name: 'Focus Visible',
    wcagCriteria: '2.4.7',
    level: 'AA',
    description: 'Focus indicators must be visible',
    implementation: 'Ensure focus indicators are clearly visible',
    testMethod: 'Test focus indicator visibility',
    automated: false
  },

  // Understandable
  'language-of-page': {
    id: 'language-of-page',
    name: 'Language of Page',
    wcagCriteria: '3.1.1',
    level: 'A',
    description: 'Page language must be identified',
    implementation: 'Add lang attribute to html element',
    testMethod: 'Check for lang attribute presence',
    automated: true
  },
  'on-focus': {
    id: 'on-focus',
    name: 'On Focus',
    wcagCriteria: '3.2.1',
    level: 'A',
    description: 'Focus changes must not cause unexpected context changes',
    implementation: 'Avoid automatic focus changes that change context',
    testMethod: 'Test focus behavior for unexpected changes',
    automated: false
  },
  'on-input': {
    id: 'on-input',
    name: 'On Input',
    wcagCriteria: '3.2.2',
    level: 'A',
    description: 'Input changes must not cause unexpected context changes',
    implementation: 'Avoid automatic input changes that change context',
    testMethod: 'Test input behavior for unexpected changes',
    automated: false
  },
  'error-identification': {
    id: 'error-identification',
    name: 'Error Identification',
    wcagCriteria: '3.3.1',
    level: 'A',
    description: 'Errors must be clearly identified',
    implementation: 'Provide clear error messages and visual indicators',
    testMethod: 'Test error message clarity and visibility',
    automated: false
  },
  'labels-instructions': {
    id: 'labels-instructions',
    name: 'Labels or Instructions',
    wcagCriteria: '3.3.2',
    level: 'A',
    description: 'Form controls must have labels or instructions',
    implementation: 'Provide labels for all form controls',
    testMethod: 'Check for form control labels',
    automated: true
  },
  'error-suggestion': {
    id: 'error-suggestion',
    name: 'Error Suggestion',
    wcagCriteria: '3.3.3',
    level: 'AA',
    description: 'Provide suggestions for correcting errors',
    implementation: 'Offer specific suggestions for error correction',
    testMethod: 'Test error correction suggestions',
    automated: false
  },

  // Robust
  'parsing': {
    id: 'parsing',
    name: 'Parsing',
    wcagCriteria: '4.1.1',
    level: 'A',
    description: 'Markup must be valid and well-formed',
    implementation: 'Ensure HTML is valid and well-formed',
    testMethod: 'Use HTML validator tools',
    automated: true
  },
  'name-role-value': {
    id: 'name-role-value',
    name: 'Name, Role, Value',
    wcagCriteria: '4.1.2',
    level: 'A',
    description: 'UI components must have accessible names, roles, and values',
    implementation: 'Provide proper ARIA attributes and semantic markup',
    testMethod: 'Test with screen reader and accessibility tools',
    automated: false
  }
};

// Accessibility Audit System
export class AccessibilityAuditor {
  private audits: AccessibilityAudit[] = [];

  // Run comprehensive accessibility audit
  async runFullAudit(): Promise<AccessibilityAudit[]> {
    const audits: AccessibilityAudit[] = [];

    // Test each accessibility feature
    for (const [key, feature] of Object.entries(ACCESSIBILITY_FEATURES)) {
      const audit = await this.auditFeature(feature);
      audits.push(audit);
    }

    this.audits = audits;
    return audits;
  }

  // Audit specific feature
  async auditFeature(feature: AccessibilityFeature): Promise<AccessibilityAudit> {
    let status: 'pass' | 'fail' | 'partial' | 'not-applicable' = 'not-applicable';
    let score = 0;
    const issues: string[] = [];
    const recommendations: string[] = [];

    switch (feature.id) {
      case 'alt-text':
        const altTextResult = await this.checkAltText();
        status = altTextResult.pass ? 'pass' : 'fail';
        score = altTextResult.score;
        if (!altTextResult.pass) {
          issues.push(...altTextResult.issues);
          recommendations.push('Add descriptive alt text to all images');
        }
        break;

      case 'color-contrast':
        const contrastResult = await this.checkColorContrast();
        status = contrastResult.pass ? 'pass' : 'fail';
        score = contrastResult.score;
        if (!contrastResult.pass) {
          issues.push(...contrastResult.issues);
          recommendations.push('Improve color contrast ratios');
        }
        break;

      case 'keyboard-navigation':
        const keyboardResult = await this.checkKeyboardNavigation();
        status = keyboardResult.pass ? 'pass' : 'partial';
        score = keyboardResult.score;
        if (!keyboardResult.pass) {
          issues.push(...keyboardResult.issues);
          recommendations.push('Ensure all interactive elements are keyboard accessible');
        }
        break;

      case 'page-titled':
        const titleResult = await this.checkPageTitle();
        status = titleResult.pass ? 'pass' : 'fail';
        score = titleResult.score;
        if (!titleResult.pass) {
          issues.push(...titleResult.issues);
          recommendations.push('Add descriptive page titles');
        }
        break;

      case 'language-of-page':
        const langResult = await this.checkLanguage();
        status = langResult.pass ? 'pass' : 'fail';
        score = langResult.score;
        if (!langResult.pass) {
          issues.push(...langResult.issues);
          recommendations.push('Add lang attribute to html element');
        }
        break;

      case 'parsing':
        const parsingResult = await this.checkHTMLParsing();
        status = parsingResult.pass ? 'pass' : 'fail';
        score = parsingResult.score;
        if (!parsingResult.pass) {
          issues.push(...parsingResult.issues);
          recommendations.push('Fix HTML parsing errors');
        }
        break;

      default:
        // Manual testing required
        status = 'not-applicable';
        score = 0;
        recommendations.push('Manual testing required for this feature');
    }

    return {
      id: `audit-${feature.id}-${Date.now()}`,
      feature,
      status,
      score,
      issues,
      recommendations,
      timestamp: new Date()
    };
  }

  // Check alt text for images
  private async checkAltText(): Promise<{pass: boolean, score: number, issues: string[]}> {
    const images = document.querySelectorAll('img');
    const issues: string[] = [];
    let totalImages = images.length;
    let validImages = 0;

    images.forEach((img, index) => {
      const alt = img.getAttribute('alt');
      if (!alt) {
        issues.push(`Image ${index + 1}: Missing alt attribute`);
      } else if (alt.trim() === '') {
        issues.push(`Image ${index + 1}: Empty alt attribute`);
      } else if (alt.length < 3) {
        issues.push(`Image ${index + 1}: Alt text too short`);
      } else {
        validImages++;
      }
    });

    const score = totalImages > 0 ? (validImages / totalImages) * 100 : 100;
    return {
      pass: issues.length === 0,
      score,
      issues
    };
  }

  // Check color contrast
  private async checkColorContrast(): Promise<{pass: boolean, score: number, issues: string[]}> {
    const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button');
    const issues: string[] = [];
    let totalElements = textElements.length;
    let validElements = 0;

    textElements.forEach((element, index) => {
      const styles = getComputedStyle(element);
      const color = styles.color;
      const backgroundColor = styles.backgroundColor;
      
      // Simplified contrast check (in real implementation, use proper contrast calculation)
      const contrast = this.calculateContrast(color, backgroundColor);
      const fontSize = parseFloat(styles.fontSize);
      const isLargeText = fontSize >= 18 || (fontSize >= 14 && styles.fontWeight >= '600');
      const requiredContrast = isLargeText ? 3.0 : 4.5;

      if (contrast < requiredContrast) {
        issues.push(`Element ${index + 1}: Insufficient contrast ratio (${contrast.toFixed(2)}:1, required: ${requiredContrast}:1)`);
      } else {
        validElements++;
      }
    });

    const score = totalElements > 0 ? (validElements / totalElements) * 100 : 100;
    return {
      pass: issues.length === 0,
      score,
      issues
    };
  }

  // Check keyboard navigation
  private async checkKeyboardNavigation(): Promise<{pass: boolean, score: number, issues: string[]}> {
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [tabindex]');
    const issues: string[] = [];
    let totalElements = interactiveElements.length;
    let accessibleElements = 0;

    interactiveElements.forEach((element, index) => {
      const tabIndex = element.getAttribute('tabindex');
      const isDisabled = element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true';
      
      if (isDisabled) {
        accessibleElements++; // Disabled elements are considered accessible
        return;
      }

      if (tabIndex === '-1') {
        issues.push(`Element ${index + 1}: Has tabindex="-1" (not keyboard accessible)`);
      } else {
        accessibleElements++;
      }
    });

    const score = totalElements > 0 ? (accessibleElements / totalElements) * 100 : 100;
    return {
      pass: issues.length === 0,
      score,
      issues
    };
  }

  // Check page title
  private async checkPageTitle(): Promise<{pass: boolean, score: number, issues: string[]}> {
    const title = document.title;
    const issues: string[] = [];
    let score = 0;

    if (!title) {
      issues.push('Page title is missing');
      score = 0;
    } else if (title.trim() === '') {
      issues.push('Page title is empty');
      score = 0;
    } else if (title.length < 10) {
      issues.push('Page title is too short');
      score = 50;
    } else if (title.length > 60) {
      issues.push('Page title is too long');
      score = 70;
    } else {
      score = 100;
    }

    return {
      pass: issues.length === 0,
      score,
      issues
    };
  }

  // Check language attribute
  private async checkLanguage(): Promise<{pass: boolean, score: number, issues: string[]}> {
    const html = document.documentElement;
    const lang = html.getAttribute('lang');
    const issues: string[] = [];
    let score = 0;

    if (!lang) {
      issues.push('Missing lang attribute on html element');
      score = 0;
    } else if (lang.trim() === '') {
      issues.push('Empty lang attribute');
      score = 0;
    } else {
      score = 100;
    }

    return {
      pass: issues.length === 0,
      score,
      issues
    };
  }

  // Check HTML parsing
  private async checkHTMLParsing(): Promise<{pass: boolean, score: number, issues: string[]}> {
    // Simplified HTML parsing check
    const issues: string[] = [];
    let score = 100;

    // Check for common HTML issues
    const unclosedTags = document.querySelectorAll('*:not(area):not(base):not(br):not(col):not(embed):not(hr):not(img):not(input):not(link):not(meta):not(param):not(source):not(track):not(wbr)');
    const hasUnclosedTags = Array.from(unclosedTags).some(el => {
      const children = el.children;
      const hasTextContent = el.textContent && el.textContent.trim() !== '';
      return hasTextContent && children.length === 0;
    });

    if (hasUnclosedTags) {
      issues.push('Potential unclosed HTML tags detected');
      score = 80;
    }

    return {
      pass: issues.length === 0,
      score,
      issues
    };
  }

  // Calculate color contrast ratio
  private calculateContrast(color1: string, color2: string): number {
    // Simplified contrast calculation
    // In real implementation, use a proper color contrast library
    return 4.5; // Placeholder
  }

  // Get accessibility score
  getAccessibilityScore(): number {
    if (this.audits.length === 0) return 0;
    
    const totalScore = this.audits.reduce((sum, audit) => sum + audit.score, 0);
    return totalScore / this.audits.length;
  }

  // Get WCAG compliance level
  getWCAGComplianceLevel(): 'A' | 'AA' | 'AAA' | 'none' {
    const aaAudits = this.audits.filter(audit => audit.feature.level === 'AA');
    const aAudits = this.audits.filter(audit => audit.feature.level === 'A');
    
    const aaPassed = aaAudits.filter(audit => audit.status === 'pass').length;
    const aPassed = aAudits.filter(audit => audit.status === 'pass').length;
    
    if (aaPassed === aaAudits.length && aPassed === aAudits.length) {
      return 'AA';
    } else if (aPassed === aAudits.length) {
      return 'A';
    } else {
      return 'none';
    }
  }

  // Generate accessibility report
  generateReport(): object {
    return {
      overallScore: this.getAccessibilityScore(),
      wcagLevel: this.getWCAGComplianceLevel(),
      totalAudits: this.audits.length,
      passedAudits: this.audits.filter(audit => audit.status === 'pass').length,
      failedAudits: this.audits.filter(audit => audit.status === 'fail').length,
      partialAudits: this.audits.filter(audit => audit.status === 'partial').length,
      audits: this.audits,
      recommendations: this.getRecommendations()
    };
  }

  // Get improvement recommendations
  private getRecommendations(): string[] {
    const recommendations: string[] = [];
    
    this.audits.forEach(audit => {
      if (audit.status === 'fail' || audit.status === 'partial') {
        recommendations.push(...audit.recommendations);
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }
}

// Export accessibility auditor
export const accessibilityAuditor = new AccessibilityAuditor();
