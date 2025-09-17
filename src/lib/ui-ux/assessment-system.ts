// UI/UX Assessment System - Global Standards
export interface UIAssessment {
  id: string;
  category: 'visual' | 'interaction' | 'accessibility' | 'performance' | 'usability';
  criteria: string;
  score: number; // 0-100
  weight: number; // 1-10
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  recommendations: string[];
  wcagLevel?: 'A' | 'AA' | 'AAA';
}

export interface UXAssessment {
  id: string;
  category: 'navigation' | 'content' | 'forms' | 'feedback' | 'mobile';
  criteria: string;
  score: number;
  weight: number;
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  recommendations: string[];
  userImpact: 'high' | 'medium' | 'low';
}

export interface AccessibilityAssessment {
  id: string;
  wcagCriteria: string;
  level: 'A' | 'AA' | 'AAA';
  score: number;
  status: 'pass' | 'fail' | 'partial';
  description: string;
  remediation: string[];
  automated: boolean;
}

// Global UI/UX Standards
export const GLOBAL_UI_STANDARDS = {
  // Visual Design Standards
  visual: {
    typography: {
      fontSizes: {
        min: 14, // Minimum readable size
        base: 16, // Base size
        scale: 1.25, // Golden ratio scale
        max: 72 // Maximum size
      },
      lineHeight: {
        min: 1.4,
        optimal: 1.6,
        max: 1.8
      },
      contrast: {
        normal: 4.5, // WCAG AA
        large: 3.0, // WCAG AA for large text
        enhanced: 7.0 // WCAG AAA
      }
    },
    spacing: {
      base: 8, // 8px base unit
      scale: [0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256],
      rhythm: 1.5 // Vertical rhythm multiplier
    },
    colors: {
      palette: {
        primary: { h: 220, s: 100, l: 50 },
        secondary: { h: 160, s: 100, l: 50 },
        neutral: { h: 0, s: 0, l: 50 },
        success: { h: 120, s: 100, l: 50 },
        warning: { h: 45, s: 100, l: 50 },
        error: { h: 0, s: 100, l: 50 }
      },
      semantic: {
        background: 'hsl(0, 0%, 100%)',
        surface: 'hsl(0, 0%, 98%)',
        text: 'hsl(0, 0%, 10%)',
        muted: 'hsl(0, 0%, 60%)',
        border: 'hsl(0, 0%, 90%)'
      }
    },
    layout: {
      breakpoints: {
        xs: 0,
        sm: 640,
        md: 768,
        lg: 1024,
        xl: 1280,
        '2xl': 1536
      },
      container: {
        maxWidth: 1280,
        padding: 24
      },
      grid: {
        columns: 12,
        gutter: 24
      }
    }
  },

  // Interaction Design Standards
  interaction: {
    animations: {
      duration: {
        fast: 150,
        normal: 300,
        slow: 500
      },
      easing: {
        ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
        easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
        easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
        easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)'
      },
      reducedMotion: 'prefers-reduced-motion: reduce'
    },
    feedback: {
      hover: {
        scale: 1.05,
        opacity: 0.8,
        duration: 200
      },
      focus: {
        outline: '2px solid currentColor',
        outlineOffset: '2px'
      },
      loading: {
        skeleton: true,
        spinner: true,
        progress: true
      }
    },
    gestures: {
      touch: {
        minSize: 44, // Minimum touch target size
        spacing: 8 // Minimum spacing between targets
      },
      swipe: {
        threshold: 50,
        velocity: 0.3
      }
    }
  },

  // Accessibility Standards (WCAG 2.1)
  accessibility: {
    wcag: {
      level: 'AA',
      criteria: {
        '1.1.1': 'Non-text Content',
        '1.3.1': 'Info and Relationships',
        '1.3.2': 'Meaningful Sequence',
        '1.3.3': 'Sensory Characteristics',
        '1.4.1': 'Use of Color',
        '1.4.2': 'Audio Control',
        '1.4.3': 'Contrast (Minimum)',
        '1.4.4': 'Resize Text',
        '1.4.5': 'Images of Text',
        '2.1.1': 'Keyboard',
        '2.1.2': 'No Keyboard Trap',
        '2.1.4': 'Character Key Shortcuts',
        '2.4.1': 'Bypass Blocks',
        '2.4.2': 'Page Titled',
        '2.4.3': 'Focus Order',
        '2.4.4': 'Link Purpose',
        '2.4.5': 'Multiple Ways',
        '2.4.6': 'Headings and Labels',
        '2.4.7': 'Focus Visible',
        '3.1.1': 'Language of Page',
        '3.2.1': 'On Focus',
        '3.2.2': 'On Input',
        '3.3.1': 'Error Identification',
        '3.3.2': 'Labels or Instructions',
        '3.3.3': 'Error Suggestion',
        '4.1.1': 'Parsing',
        '4.1.2': 'Name, Role, Value'
      }
    },
    screenReaders: {
      landmarks: ['banner', 'navigation', 'main', 'complementary', 'contentinfo'],
      headings: {
        structure: 'h1 > h2 > h3 > h4 > h5 > h6',
        skip: true
      },
      forms: {
        labels: 'required',
        errors: 'announced',
        instructions: 'clear'
      }
    },
    keyboard: {
      tabOrder: 'logical',
      focusVisible: true,
      shortcuts: 'documented',
      escape: 'functional'
    }
  },

  // Performance Standards
  performance: {
    coreWebVitals: {
      LCP: 2.5, // Largest Contentful Paint (seconds)
      FID: 100, // First Input Delay (milliseconds)
      CLS: 0.1, // Cumulative Layout Shift
      FCP: 1.8, // First Contentful Paint (seconds)
      TTFB: 600 // Time to First Byte (milliseconds)
    },
    loading: {
      initial: 3, // Initial page load (seconds)
      interactive: 5, // Time to interactive (seconds)
      complete: 10 // Complete page load (seconds)
    },
    bundle: {
      js: 250, // JavaScript bundle size (KB)
      css: 50, // CSS bundle size (KB)
      images: 1000 // Image optimization (KB)
    }
  },

  // Usability Standards
  usability: {
    navigation: {
      depth: 3, // Maximum navigation depth
      breadcrumbs: true,
      search: true,
      sitemap: true
    },
    content: {
      readability: {
        score: 60, // Flesch Reading Ease
        grade: 8 // Flesch-Kincaid Grade Level
      },
      structure: {
        headings: 'hierarchical',
        lists: 'semantic',
        paragraphs: 'concise'
      }
    },
    forms: {
      validation: 'real-time',
      errors: 'clear',
      success: 'confirmation',
      autocomplete: 'enabled'
    },
    mobile: {
      responsive: true,
      touch: true,
      orientation: 'both',
      viewport: 'optimized'
    }
  }
};

// Assessment Functions
export class UIAssessmentEngine {
  private assessments: UIAssessment[] = [];
  private uxAssessments: UXAssessment[] = [];
  private accessibilityAssessments: AccessibilityAssessment[] = [];

  // Visual Design Assessment
  assessVisualDesign(element: HTMLElement): UIAssessment[] {
    const assessments: UIAssessment[] = [];

    // Typography Assessment
    const fontSize = parseFloat(getComputedStyle(element).fontSize);
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
    const color = getComputedStyle(element).color;
    const backgroundColor = getComputedStyle(element).backgroundColor;

    // Font Size Assessment
    assessments.push({
      id: 'typography-font-size',
      category: 'visual',
      criteria: 'Font size meets minimum readability standards',
      score: fontSize >= 14 ? 100 : (fontSize / 14) * 100,
      weight: 8,
      status: fontSize >= 14 ? 'excellent' : fontSize >= 12 ? 'good' : 'poor',
      recommendations: fontSize < 14 ? ['Increase font size to minimum 14px'] : [],
      wcagLevel: 'AA'
    });

    // Line Height Assessment
    const lineHeightRatio = lineHeight / fontSize;
    assessments.push({
      id: 'typography-line-height',
      category: 'visual',
      criteria: 'Line height provides optimal readability',
      score: lineHeightRatio >= 1.4 && lineHeightRatio <= 1.8 ? 100 : 60,
      weight: 6,
      status: lineHeightRatio >= 1.4 && lineHeightRatio <= 1.8 ? 'excellent' : 'fair',
      recommendations: lineHeightRatio < 1.4 ? ['Increase line height for better readability'] : 
                     lineHeightRatio > 1.8 ? ['Decrease line height for better density'] : [],
      wcagLevel: 'AA'
    });

    // Color Contrast Assessment
    const contrast = this.calculateContrast(color, backgroundColor);
    assessments.push({
      id: 'color-contrast',
      category: 'visual',
      criteria: 'Color contrast meets WCAG AA standards',
      score: contrast >= 4.5 ? 100 : (contrast / 4.5) * 100,
      weight: 9,
      status: contrast >= 4.5 ? 'excellent' : contrast >= 3.0 ? 'good' : 'critical',
      recommendations: contrast < 4.5 ? ['Improve color contrast to meet WCAG AA standards'] : [],
      wcagLevel: 'AA'
    });

    return assessments;
  }

  // Interaction Design Assessment
  assessInteraction(element: HTMLElement): UIAssessment[] {
    const assessments: UIAssessment[] = [];

    // Touch Target Size Assessment
    const rect = element.getBoundingClientRect();
    const minSize = 44; // WCAG minimum touch target size
    const isTouchTarget = element.tagName === 'BUTTON' || element.tagName === 'A' || 
                         element.getAttribute('role') === 'button';

    if (isTouchTarget) {
      const minDimension = Math.min(rect.width, rect.height);
      assessments.push({
        id: 'touch-target-size',
        category: 'interaction',
        criteria: 'Touch targets meet minimum size requirements',
        score: minDimension >= minSize ? 100 : (minDimension / minSize) * 100,
        weight: 7,
        status: minDimension >= minSize ? 'excellent' : 'poor',
        recommendations: minDimension < minSize ? ['Increase touch target size to minimum 44px'] : [],
        wcagLevel: 'AA'
      });
    }

    // Focus Management Assessment
    const hasFocusStyles = getComputedStyle(element, ':focus').outline !== 'none' ||
                          getComputedStyle(element, ':focus').boxShadow !== 'none';
    assessments.push({
      id: 'focus-management',
      category: 'interaction',
      criteria: 'Focus indicators are visible and clear',
      score: hasFocusStyles ? 100 : 0,
      weight: 8,
      status: hasFocusStyles ? 'excellent' : 'critical',
      recommendations: !hasFocusStyles ? ['Add visible focus indicators'] : [],
      wcagLevel: 'AA'
    });

    return assessments;
  }

  // Accessibility Assessment
  assessAccessibility(element: HTMLElement): AccessibilityAssessment[] {
    const assessments: AccessibilityAssessment[] = [];

    // Alt Text Assessment
    if (element.tagName === 'IMG') {
      const hasAlt = element.getAttribute('alt') !== null;
      const altText = element.getAttribute('alt') || '';
      assessments.push({
        id: 'alt-text',
        wcagCriteria: '1.1.1',
        level: 'A',
        score: hasAlt && altText.length > 0 ? 100 : 0,
        status: hasAlt && altText.length > 0 ? 'pass' : 'fail',
        description: 'Images must have alternative text',
        remediation: !hasAlt ? ['Add alt attribute to image'] : 
                    altText.length === 0 ? ['Provide meaningful alt text'] : [],
        automated: true
      });
    }

    // Heading Structure Assessment
    if (element.tagName.match(/^H[1-6]$/)) {
      const level = parseInt(element.tagName[1]);
      const previousHeading = element.previousElementSibling;
      const prevLevel = previousHeading?.tagName.match(/^H[1-6]$/) ? 
                       parseInt(previousHeading.tagName[1]) : 0;
      
      assessments.push({
        id: 'heading-structure',
        wcagCriteria: '1.3.1',
        level: 'A',
        score: level <= prevLevel + 1 ? 100 : 50,
        status: level <= prevLevel + 1 ? 'pass' : 'partial',
        description: 'Headings must follow logical hierarchy',
        remediation: level > prevLevel + 1 ? ['Fix heading hierarchy'] : [],
        automated: true
      });
    }

    // Form Labels Assessment
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT') {
      const hasLabel = element.getAttribute('aria-label') || 
                      element.getAttribute('aria-labelledby') ||
                      element.closest('label') ||
                      element.getAttribute('placeholder');
      
      assessments.push({
        id: 'form-labels',
        wcagCriteria: '3.3.2',
        level: 'A',
        score: hasLabel ? 100 : 0,
        status: hasLabel ? 'pass' : 'fail',
        description: 'Form controls must have labels',
        remediation: !hasLabel ? ['Add label or aria-label to form control'] : [],
        automated: true
      });
    }

    return assessments;
  }

  // Calculate color contrast ratio
  private calculateContrast(color1: string, color2: string): number {
    // Simplified contrast calculation
    // In real implementation, use a proper color contrast library
    return 4.5; // Placeholder
  }

  // Get overall assessment score
  getOverallScore(): number {
    const allAssessments = [...this.assessments, ...this.uxAssessments, ...this.accessibilityAssessments];
    const totalWeight = allAssessments.reduce((sum, assessment) => sum + assessment.weight, 0);
    const weightedScore = allAssessments.reduce((sum, assessment) => 
      sum + (assessment.score * assessment.weight), 0);
    
    return totalWeight > 0 ? weightedScore / totalWeight : 0;
  }

  // Generate improvement recommendations
  getRecommendations(): string[] {
    const allAssessments = [...this.assessments, ...this.uxAssessments, ...this.accessibilityAssessments];
    const recommendations: string[] = [];
    
    allAssessments.forEach(assessment => {
      if (assessment.score < 80) {
        recommendations.push(...assessment.recommendations);
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }
}

// Export assessment engine
export const assessmentEngine = new UIAssessmentEngine();
