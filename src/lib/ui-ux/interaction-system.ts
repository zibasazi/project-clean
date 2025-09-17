// Advanced Interaction Design System - User Experience & Micro-interactions
export interface InteractionState {
  name: string;
  description: string;
  visual: string;
  behavior: string;
  duration: number;
  easing: string;
  accessibility: {
    keyboardSupport: boolean;
    screenReaderSupport: boolean;
    reducedMotion: boolean;
  };
}

export interface InteractionPattern {
  name: string;
  category: 'navigation' | 'feedback' | 'input' | 'display' | 'overlay';
  description: string;
  usage: string;
  states: InteractionState[];
  triggers: string[];
  outcomes: string[];
  accessibility: {
    wcagLevel: 'A' | 'AA' | 'AAA';
    compliant: boolean;
    requirements: string[];
  };
}

// Interaction Patterns
export const INTERACTION_PATTERNS: Record<string, InteractionPattern> = {
  'button-interaction': {
    name: 'Button Interaction',
    category: 'feedback',
    description: 'Standard button interaction pattern',
    usage: 'Primary actions, form submissions, navigation',
    triggers: ['click', 'keyboard', 'touch'],
    outcomes: ['action execution', 'state change', 'navigation'],
    states: [
      {
        name: 'default',
        description: 'Normal button state',
        visual: 'Standard appearance with base styling',
        behavior: 'Ready for interaction',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'hover',
        description: 'Button on hover',
        visual: 'Slight elevation, color change, or scale',
        behavior: 'Visual feedback on mouse hover',
        duration: 200,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: false,
          reducedMotion: true
        }
      },
      {
        name: 'focus',
        description: 'Button when focused',
        visual: 'Focus ring, outline, or highlight',
        behavior: 'Clear focus indication for keyboard navigation',
        duration: 150,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'active',
        description: 'Button when pressed',
        visual: 'Pressed down appearance, scale reduction',
        behavior: 'Immediate feedback on press',
        duration: 100,
        easing: 'ease-in',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'loading',
        description: 'Button in loading state',
        visual: 'Spinner, progress indicator, disabled appearance',
        behavior: 'Prevents multiple clicks, shows progress',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: false,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'disabled',
        description: 'Disabled button state',
        visual: 'Reduced opacity, muted colors, no interaction',
        behavior: 'No interaction possible',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: false,
          screenReaderSupport: true,
          reducedMotion: true
        }
      }
    ],
    accessibility: {
      wcagLevel: 'AA',
      compliant: true,
      requirements: [
        'Keyboard accessible',
        'Focus indicators visible',
        'Screen reader support',
        'Color not sole indicator'
      ]
    }
  },

  'form-input': {
    name: 'Form Input Interaction',
    category: 'input',
    description: 'Form input field interaction pattern',
    usage: 'Text inputs, form fields, data entry',
    triggers: ['focus', 'blur', 'input', 'validation'],
    outcomes: ['data entry', 'validation feedback', 'form state change'],
    states: [
      {
        name: 'default',
        description: 'Empty input field',
        visual: 'Standard input appearance with placeholder',
        behavior: 'Ready for input',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'focused',
        description: 'Input when focused',
        visual: 'Focus ring, border highlight, label animation',
        behavior: 'Clear focus indication, label moves up',
        duration: 200,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'filled',
        description: 'Input with content',
        visual: 'Label positioned above, content visible',
        behavior: 'Label stays in elevated position',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'error',
        description: 'Input with validation error',
        visual: 'Red border, error message, warning icon',
        behavior: 'Error message appears, input highlighted',
        duration: 300,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'success',
        description: 'Input with valid content',
        visual: 'Green border, success icon, positive feedback',
        behavior: 'Success indication appears',
        duration: 300,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      }
    ],
    accessibility: {
      wcagLevel: 'AA',
      compliant: true,
      requirements: [
        'Proper labeling',
        'Error identification',
        'Keyboard navigation',
        'Screen reader support'
      ]
    }
  },

  'modal-overlay': {
    name: 'Modal Overlay Interaction',
    category: 'overlay',
    description: 'Modal dialog interaction pattern',
    usage: 'Dialogs, confirmations, important messages',
    triggers: ['click', 'keyboard', 'programmatic'],
    outcomes: ['dialog display', 'user decision', 'action execution'],
    states: [
      {
        name: 'closed',
        description: 'Modal not visible',
        visual: 'Hidden or not rendered',
        behavior: 'No interaction possible',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: false,
          screenReaderSupport: false,
          reducedMotion: true
        }
      },
      {
        name: 'opening',
        description: 'Modal opening animation',
        visual: 'Fade in, scale up, slide in',
        behavior: 'Smooth entrance animation',
        duration: 300,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'open',
        description: 'Modal fully open',
        visual: 'Fully visible with backdrop',
        behavior: 'Focus trapped, keyboard navigation',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'closing',
        description: 'Modal closing animation',
        visual: 'Fade out, scale down, slide out',
        behavior: 'Smooth exit animation',
        duration: 200,
        easing: 'ease-in',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      }
    ],
    accessibility: {
      wcagLevel: 'AA',
      compliant: true,
      requirements: [
        'Focus management',
        'Keyboard escape',
        'Screen reader announcements',
        'Focus trap'
      ]
    }
  },

  'navigation-menu': {
    name: 'Navigation Menu Interaction',
    category: 'navigation',
    description: 'Navigation menu interaction pattern',
    usage: 'Main navigation, dropdown menus, mobile menus',
    triggers: ['hover', 'click', 'keyboard', 'touch'],
    outcomes: ['menu display', 'navigation', 'submenu reveal'],
    states: [
      {
        name: 'closed',
        description: 'Menu not visible',
        visual: 'Hidden or collapsed',
        behavior: 'No interaction possible',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'opening',
        description: 'Menu opening animation',
        visual: 'Slide down, fade in, scale up',
        behavior: 'Smooth entrance animation',
        duration: 200,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'open',
        description: 'Menu fully open',
        visual: 'Fully visible with items',
        behavior: 'Keyboard navigation, hover states',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'hover-item',
        description: 'Menu item on hover',
        visual: 'Item highlighted, background change',
        behavior: 'Visual feedback on hover',
        duration: 150,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: false,
          reducedMotion: true
        }
      },
      {
        name: 'closing',
        description: 'Menu closing animation',
        visual: 'Slide up, fade out, scale down',
        behavior: 'Smooth exit animation',
        duration: 150,
        easing: 'ease-in',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      }
    ],
    accessibility: {
      wcagLevel: 'AA',
      compliant: true,
      requirements: [
        'Keyboard navigation',
        'ARIA attributes',
        'Focus management',
        'Screen reader support'
      ]
    }
  },

  'card-hover': {
    name: 'Card Hover Interaction',
    category: 'display',
    description: 'Card component hover interaction',
    usage: 'Product cards, content cards, interactive elements',
    triggers: ['hover', 'focus', 'touch'],
    outcomes: ['visual feedback', 'preview information', 'interaction hint'],
    states: [
      {
        name: 'default',
        description: 'Card in normal state',
        visual: 'Standard card appearance',
        behavior: 'Ready for interaction',
        duration: 0,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'hover',
        description: 'Card on hover',
        visual: 'Elevation increase, subtle scale, shadow change',
        behavior: 'Visual feedback on hover',
        duration: 200,
        easing: 'ease-out',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: false,
          reducedMotion: true
        }
      },
      {
        name: 'focus',
        description: 'Card when focused',
        visual: 'Focus ring, outline, or highlight',
        behavior: 'Clear focus indication',
        duration: 150,
        easing: 'ease',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      },
      {
        name: 'active',
        description: 'Card when pressed',
        visual: 'Scale down, pressed appearance',
        behavior: 'Immediate feedback on press',
        duration: 100,
        easing: 'ease-in',
        accessibility: {
          keyboardSupport: true,
          screenReaderSupport: true,
          reducedMotion: true
        }
      }
    ],
    accessibility: {
      wcagLevel: 'AA',
      compliant: true,
      requirements: [
        'Keyboard accessible',
        'Focus indicators',
        'Touch target size',
        'Screen reader support'
      ]
    }
  }
};

// Interaction System Manager
export class InteractionSystemManager {
  private patterns: Map<string, InteractionPattern> = new Map();

  constructor() {
    this.initializePatterns();
  }

  private initializePatterns(): void {
    Object.entries(INTERACTION_PATTERNS).forEach(([key, pattern]) => {
      this.patterns.set(key, pattern);
    });
  }

  // Get interaction pattern
  getPattern(name: string): InteractionPattern | undefined {
    return this.patterns.get(name);
  }

  // Get all patterns
  getAllPatterns(): InteractionPattern[] {
    return Array.from(this.patterns.values());
  }

  // Get patterns by category
  getPatternsByCategory(category: string): InteractionPattern[] {
    return Array.from(this.patterns.values()).filter(pattern => 
      pattern.category === category
    );
  }

  // Get accessible patterns
  getAccessiblePatterns(level: 'A' | 'AA' | 'AAA' = 'AA'): InteractionPattern[] {
    return Array.from(this.patterns.values()).filter(pattern => 
      pattern.accessibility.wcagLevel === level
    );
  }

  // Generate interaction CSS
  generateInteractionCSS(): string {
    let css = '';
    
    Object.entries(INTERACTION_PATTERNS).forEach(([key, pattern]) => {
      const className = `.${key.replace(/-/g, '-')}`;
      
      pattern.states.forEach(state => {
        if (state.name === 'default') {
          css += `${className} {\n`;
          css += `  transition: all ${state.duration}ms ${state.easing};\n`;
          css += '}\n\n';
        } else {
          const stateClass = state.name === 'hover' ? ':hover' : 
                           state.name === 'focus' ? ':focus' : 
                           state.name === 'active' ? ':active' : 
                           `.${state.name}`;
          
          css += `${className}${stateClass} {\n`;
          if (state.visual.includes('scale')) {
            css += `  transform: scale(1.05);\n`;
          }
          if (state.visual.includes('elevation')) {
            css += `  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);\n`;
          }
          if (state.visual.includes('focus ring')) {
            css += `  outline: 2px solid #3b82f6;\n`;
            css += `  outline-offset: 2px;\n`;
          }
          css += '}\n\n';
        }
      });
    });
    
    return css;
  }

  // Generate accessibility CSS
  generateAccessibilityCSS(): string {
    let css = '';
    
    // High contrast mode
    css += '@media (prefers-contrast: high) {\n';
    css += '  .button-interaction:focus,\n';
    css += '  .form-input:focus,\n';
    css += '  .card-hover:focus {\n';
    css += '    outline: 3px solid currentColor;\n';
    css += '    outline-offset: 2px;\n';
    css += '  }\n';
    css += '}\n\n';
    
    // Reduced motion
    css += '@media (prefers-reduced-motion: reduce) {\n';
    css += '  * {\n';
    css += '    transition: none !important;\n';
    css += '    animation: none !important;\n';
    css += '  }\n';
    css += '}\n\n';
    
    // Focus visible
    css += '.button-interaction:focus-visible,\n';
    css += '.form-input:focus-visible,\n';
    css += '.card-hover:focus-visible {\n';
    css += '  outline: 2px solid #3b82f6;\n';
    css += '  outline-offset: 2px;\n';
    css += '}\n';
    
    return css;
  }

  // Generate interaction utilities
  generateInteractionUtilities(): string {
    let css = '';
    
    // Hover utilities
    css += '.hover-lift:hover {\n';
    css += '  transform: translateY(-2px);\n';
    css += '  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);\n';
    css += '}\n\n';
    
    css += '.hover-scale:hover {\n';
    css += '  transform: scale(1.05);\n';
    css += '}\n\n';
    
    // Focus utilities
    css += '.focus-ring:focus {\n';
    css += '  outline: 2px solid #3b82f6;\n';
    css += '  outline-offset: 2px;\n';
    css += '}\n\n';
    
    // Active utilities
    css += '.active-press:active {\n';
    css += '  transform: scale(0.98);\n';
    css += '}\n\n';
    
    // Transition utilities
    css += '.transition-fast {\n';
    css += '  transition: all 150ms ease;\n';
    css += '}\n\n';
    
    css += '.transition-normal {\n';
    css += '  transition: all 300ms ease;\n';
    css += '}\n\n';
    
    css += '.transition-slow {\n';
    css += '  transition: all 500ms ease;\n';
    css += '}\n';
    
    return css;
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const patterns = Array.from(this.patterns.values());
    
    const report = {
      totalPatterns: patterns.length,
      wcagACompliant: patterns.filter(p => p.accessibility.wcagLevel === 'A').length,
      wcagAACompliant: patterns.filter(p => p.accessibility.wcagLevel === 'AA').length,
      wcagAAACompliant: patterns.filter(p => p.accessibility.wcagLevel === 'AAA').length,
      categories: {
        navigation: patterns.filter(p => p.category === 'navigation').length,
        feedback: patterns.filter(p => p.category === 'feedback').length,
        input: patterns.filter(p => p.category === 'input').length,
        display: patterns.filter(p => p.category === 'display').length,
        overlay: patterns.filter(p => p.category === 'overlay').length
      },
      issues: [] as string[]
    };
    
    // Check for accessibility issues
    patterns.forEach(pattern => {
      if (!pattern.accessibility.compliant) {
        report.issues.push(`${pattern.name}: Accessibility compliance issues`);
      }
      
      const nonKeyboardStates = pattern.states.filter(s => !s.accessibility.keyboardSupport);
      if (nonKeyboardStates.length > 0) {
        report.issues.push(`${pattern.name}: ${nonKeyboardStates.length} states not keyboard accessible`);
      }
      
      const nonScreenReaderStates = pattern.states.filter(s => !s.accessibility.screenReaderSupport);
      if (nonScreenReaderStates.length > 0) {
        report.issues.push(`${pattern.name}: ${nonScreenReaderStates.length} states not screen reader accessible`);
      }
    });
    
    return report;
  }

  // Get interaction recommendations
  getInteractionRecommendations(): string[] {
    const recommendations: string[] = [];
    const patterns = Array.from(this.patterns.values());
    
    // Check for missing patterns
    const categories = ['navigation', 'feedback', 'input', 'display', 'overlay'];
    const missingCategories = categories.filter(cat => 
      !patterns.some(p => p.category === cat)
    );
    
    if (missingCategories.length > 0) {
      recommendations.push(`Consider adding interaction patterns for: ${missingCategories.join(', ')}`);
    }
    
    // Check for accessibility improvements
    const nonCompliantPatterns = patterns.filter(p => !p.accessibility.compliant);
    if (nonCompliantPatterns.length > 0) {
      recommendations.push(`Improve accessibility for: ${nonCompliantPatterns.map(p => p.name).join(', ')}`);
    }
    
    // Check for reduced motion support
    const nonReducedMotionPatterns = patterns.filter(p => 
      p.states.some(s => !s.accessibility.reducedMotion)
    );
    if (nonReducedMotionPatterns.length > 0) {
      recommendations.push(`Add reduced motion support for: ${nonReducedMotionPatterns.map(p => p.name).join(', ')}`);
    }
    
    return recommendations;
  }
}

// Export interaction system manager
export const interactionSystem = new InteractionSystemManager();
