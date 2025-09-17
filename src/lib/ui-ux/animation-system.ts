// Advanced Animation System - Smooth & Accessible Animations
export interface AnimationPreset {
  name: string;
  category: 'entrance' | 'exit' | 'attention' | 'transition' | 'loading';
  description: string;
  usage: string;
  duration: number;
  easing: string;
  delay?: number;
  iteration?: number | 'infinite';
  direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
  fillMode?: 'none' | 'forwards' | 'backwards' | 'both';
  keyframes: {
    [key: string]: {
      transform?: string;
      opacity?: number;
      scale?: number;
      rotate?: number;
      translateX?: number;
      translateY?: number;
      translateZ?: number;
      skewX?: number;
      skewY?: number;
      filter?: string;
      boxShadow?: string;
      backgroundColor?: string;
      color?: string;
    };
  };
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    screenReader: boolean;
  };
  css: string;
  javascript?: string;
  react?: string;
}

// Animation Presets
export const ANIMATION_PRESETS: Record<string, AnimationPreset> = {
  'fade-in': {
    name: 'Fade In',
    category: 'entrance',
    description: 'Smooth fade in animation',
    usage: 'Page elements, modals, overlays',
    duration: 300,
    easing: 'ease-out',
    keyframes: {
      '0%': { opacity: 0 },
      '100%': { opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes fadeIn {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }
      .fade-in {
        animation: fadeIn 0.3s ease-out;
      }
    `,
    react: `
      const [isVisible, setIsVisible] = useState(false);
      
      useEffect(() => {
        setIsVisible(true);
      }, []);
      
      <div className={\`fade-in \${isVisible ? 'visible' : ''}\`}>
        Content
      </div>
    `
  },

  'fade-out': {
    name: 'Fade Out',
    category: 'exit',
    description: 'Smooth fade out animation',
    usage: 'Closing modals, removing elements',
    duration: 200,
    easing: 'ease-in',
    keyframes: {
      '0%': { opacity: 1 },
      '100%': { opacity: 0 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes fadeOut {
        0% { opacity: 1; }
        100% { opacity: 0; }
      }
      .fade-out {
        animation: fadeOut 0.2s ease-in;
      }
    `
  },

  'slide-in-left': {
    name: 'Slide In Left',
    category: 'entrance',
    description: 'Slide in from left animation',
    usage: 'Navigation menus, side panels, content reveals',
    duration: 400,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    keyframes: {
      '0%': { transform: 'translateX(-100%)', opacity: 0 },
      '100%': { transform: 'translateX(0)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes slideInLeft {
        0% { transform: translateX(-100%); opacity: 0; }
        100% { transform: translateX(0); opacity: 1; }
      }
      .slide-in-left {
        animation: slideInLeft 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }
    `
  },

  'slide-in-right': {
    name: 'Slide In Right',
    category: 'entrance',
    description: 'Slide in from right animation',
    usage: 'Notifications, alerts, side content',
    duration: 400,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    keyframes: {
      '0%': { transform: 'translateX(100%)', opacity: 0 },
      '100%': { transform: 'translateX(0)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes slideInRight {
        0% { transform: translateX(100%); opacity: 0; }
        100% { transform: translateX(0); opacity: 1; }
      }
      .slide-in-right {
        animation: slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }
    `
  },

  'slide-in-up': {
    name: 'Slide In Up',
    category: 'entrance',
    description: 'Slide in from bottom animation',
    usage: 'Modals, popups, bottom sheets',
    duration: 400,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    keyframes: {
      '0%': { transform: 'translateY(100%)', opacity: 0 },
      '100%': { transform: 'translateY(0)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes slideInUp {
        0% { transform: translateY(100%); opacity: 0; }
        100% { transform: translateY(0); opacity: 1; }
      }
      .slide-in-up {
        animation: slideInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }
    `
  },

  'slide-in-down': {
    name: 'Slide In Down',
    category: 'entrance',
    description: 'Slide in from top animation',
    usage: 'Dropdowns, tooltips, top notifications',
    duration: 400,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    keyframes: {
      '0%': { transform: 'translateY(-100%)', opacity: 0 },
      '100%': { transform: 'translateY(0)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes slideInDown {
        0% { transform: translateY(-100%); opacity: 0; }
        100% { transform: translateY(0); opacity: 1; }
      }
      .slide-in-down {
        animation: slideInDown 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }
    `
  },

  'scale-in': {
    name: 'Scale In',
    category: 'entrance',
    description: 'Scale in animation',
    usage: 'Buttons, cards, interactive elements',
    duration: 300,
    easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    keyframes: {
      '0%': { transform: 'scale(0)', opacity: 0 },
      '100%': { transform: 'scale(1)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes scaleIn {
        0% { transform: scale(0); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
      }
      .scale-in {
        animation: scaleIn 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      }
    `
  },

  'scale-out': {
    name: 'Scale Out',
    category: 'exit',
    description: 'Scale out animation',
    usage: 'Removing elements, closing modals',
    duration: 200,
    easing: 'ease-in',
    keyframes: {
      '0%': { transform: 'scale(1)', opacity: 1 },
      '100%': { transform: 'scale(0)', opacity: 0 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes scaleOut {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(0); opacity: 0; }
      }
      .scale-out {
        animation: scaleOut 0.2s ease-in;
      }
    `
  },

  'bounce': {
    name: 'Bounce',
    category: 'attention',
    description: 'Bouncing animation for attention',
    usage: 'Important notifications, alerts, call-to-action',
    duration: 1000,
    easing: 'ease',
    iteration: 'infinite',
    keyframes: {
      '0%, 20%, 50%, 80%, 100%': { transform: 'translateY(0)' },
      '40%': { transform: 'translateY(-10px)' },
      '60%': { transform: 'translateY(-5px)' }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes bounce {
        0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
        40% { transform: translateY(-10px); }
        60% { transform: translateY(-5px); }
      }
      .bounce {
        animation: bounce 1s ease infinite;
      }
    `
  },

  'pulse': {
    name: 'Pulse',
    category: 'attention',
    description: 'Pulsing animation for attention',
    usage: 'Loading states, important elements, status indicators',
    duration: 2000,
    easing: 'ease-in-out',
    iteration: 'infinite',
    keyframes: {
      '0%': { transform: 'scale(1)', opacity: 1 },
      '50%': { transform: 'scale(1.05)', opacity: 0.8 },
      '100%': { transform: 'scale(1)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes pulse {
        0% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.05); opacity: 0.8; }
        100% { transform: scale(1); opacity: 1; }
      }
      .pulse {
        animation: pulse 2s ease-in-out infinite;
      }
    `
  },

  'shake': {
    name: 'Shake',
    category: 'attention',
    description: 'Shaking animation for errors',
    usage: 'Error states, validation failures, warnings',
    duration: 500,
    easing: 'ease-in-out',
    keyframes: {
      '0%, 100%': { transform: 'translateX(0)' },
      '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
      '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
      }
      .shake {
        animation: shake 0.5s ease-in-out;
      }
    `
  },

  'rotate': {
    name: 'Rotate',
    category: 'loading',
    description: 'Rotating animation for loading',
    usage: 'Loading spinners, refresh buttons, status indicators',
    duration: 1000,
    easing: 'linear',
    iteration: 'infinite',
    keyframes: {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes rotate {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      .rotate {
        animation: rotate 1s linear infinite;
      }
    `
  },

  'flip': {
    name: 'Flip',
    category: 'transition',
    description: '3D flip animation',
    usage: 'Cards, interactive elements, transitions',
    duration: 600,
    easing: 'ease-in-out',
    keyframes: {
      '0%': { transform: 'perspective(400px) rotateY(0)' },
      '50%': { transform: 'perspective(400px) rotateY(90deg)' },
      '100%': { transform: 'perspective(400px) rotateY(0)' }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes flip {
        0% { transform: perspective(400px) rotateY(0); }
        50% { transform: perspective(400px) rotateY(90deg); }
        100% { transform: perspective(400px) rotateY(0); }
      }
      .flip {
        animation: flip 0.6s ease-in-out;
      }
    `
  },

  'zoom-in': {
    name: 'Zoom In',
    category: 'entrance',
    description: 'Zoom in animation',
    usage: 'Image galleries, modals, focus elements',
    duration: 300,
    easing: 'ease-out',
    keyframes: {
      '0%': { transform: 'scale(0.8)', opacity: 0 },
      '100%': { transform: 'scale(1)', opacity: 1 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes zoomIn {
        0% { transform: scale(0.8); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
      }
      .zoom-in {
        animation: zoomIn 0.3s ease-out;
      }
    `
  },

  'zoom-out': {
    name: 'Zoom Out',
    category: 'exit',
    description: 'Zoom out animation',
    usage: 'Closing modals, removing elements',
    duration: 200,
    easing: 'ease-in',
    keyframes: {
      '0%': { transform: 'scale(1)', opacity: 1 },
      '100%': { transform: 'scale(0.8)', opacity: 0 }
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    css: `
      @keyframes zoomOut {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(0.8); opacity: 0; }
      }
      .zoom-out {
        animation: zoomOut 0.2s ease-in;
      }
    `
  }
};

// Animation System Manager
export class AnimationSystemManager {
  private presets: Map<string, AnimationPreset> = new Map();

  constructor() {
    this.initializePresets();
  }

  private initializePresets(): void {
    Object.entries(ANIMATION_PRESETS).forEach(([key, preset]) => {
      this.presets.set(key, preset);
    });
  }

  // Get animation preset
  getPreset(name: string): AnimationPreset | undefined {
    return this.presets.get(name);
  }

  // Get all presets
  getAllPresets(): AnimationPreset[] {
    return Array.from(this.presets.values());
  }

  // Get presets by category
  getPresetsByCategory(category: string): AnimationPreset[] {
    return Array.from(this.presets.values()).filter(preset => 
      preset.category === category
    );
  }

  // Get accessible presets
  getAccessiblePresets(): AnimationPreset[] {
    return Array.from(this.presets.values()).filter(preset => 
      preset.accessibility.reducedMotion && 
      preset.accessibility.highContrast && 
      preset.accessibility.screenReader
    );
  }

  // Generate custom animation
  generateCustomAnimation(
    name: string,
    keyframes: { [key: string]: any },
    duration: number = 300,
    easing: string = 'ease',
    delay: number = 0
  ): AnimationPreset {
    const css = `
      @keyframes ${name} {
        ${Object.entries(keyframes).map(([key, value]) => 
          `${key} { ${Object.entries(value).map(([prop, val]) => 
            `${prop}: ${val};`
          ).join(' ')} }`
        ).join('\n        ')}
      }
      .${name} {
        animation: ${name} ${duration}ms ${easing} ${delay}ms;
      }
    `;

    return {
      name,
      category: 'transition',
      description: `Custom animation: ${name}`,
      usage: 'Custom animation for specific needs',
      duration,
      easing,
      delay,
      keyframes,
      accessibility: {
        reducedMotion: true,
        highContrast: true,
        screenReader: true
      },
      css
    };
  }

  // Generate all CSS
  generateAllCSS(): string {
    let css = '';
    
    Object.values(ANIMATION_PRESETS).forEach(preset => {
      css += preset.css;
      css += '\n';
    });
    
    return css;
  }

  // Generate accessibility CSS
  generateAccessibilityCSS(): string {
    let css = '';
    
    // Reduced motion
    css += '@media (prefers-reduced-motion: reduce) {\n';
    css += '  * {\n';
    css += '    animation-duration: 0.01ms !important;\n';
    css += '    animation-iteration-count: 1 !important;\n';
    css += '    transition-duration: 0.01ms !important;\n';
    css += '  }\n';
    css += '}\n\n';
    
    // High contrast
    css += '@media (prefers-contrast: high) {\n';
    css += '  .bounce,\n';
    css += '  .pulse,\n';
    css += '  .shake {\n';
    css += '    animation: none !important;\n';
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate animation utilities
  generateAnimationUtilities(): string {
    let css = '';
    
    // Duration utilities
    css += '.duration-75 { animation-duration: 75ms; }\n';
    css += '.duration-100 { animation-duration: 100ms; }\n';
    css += '.duration-150 { animation-duration: 150ms; }\n';
    css += '.duration-200 { animation-duration: 200ms; }\n';
    css += '.duration-300 { animation-duration: 300ms; }\n';
    css += '.duration-500 { animation-duration: 500ms; }\n';
    css += '.duration-700 { animation-duration: 700ms; }\n';
    css += '.duration-1000 { animation-duration: 1000ms; }\n\n';
    
    // Easing utilities
    css += '.ease-linear { animation-timing-function: linear; }\n';
    css += '.ease-in { animation-timing-function: ease-in; }\n';
    css += '.ease-out { animation-timing-function: ease-out; }\n';
    css += '.ease-in-out { animation-timing-function: ease-in-out; }\n\n';
    
    // Delay utilities
    css += '.delay-75 { animation-delay: 75ms; }\n';
    css += '.delay-100 { animation-delay: 100ms; }\n';
    css += '.delay-150 { animation-delay: 150ms; }\n';
    css += '.delay-200 { animation-delay: 200ms; }\n';
    css += '.delay-300 { animation-delay: 300ms; }\n';
    css += '.delay-500 { animation-delay: 500ms; }\n\n';
    
    // Iteration utilities
    css += '.animate-once { animation-iteration-count: 1; }\n';
    css += '.animate-twice { animation-iteration-count: 2; }\n';
    css += '.animate-infinite { animation-iteration-count: infinite; }\n\n';
    
    // Direction utilities
    css += '.animate-normal { animation-direction: normal; }\n';
    css += '.animate-reverse { animation-direction: reverse; }\n';
    css += '.animate-alternate { animation-direction: alternate; }\n';
    css += '.animate-alternate-reverse { animation-direction: alternate-reverse; }\n';
    
    return css;
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const presets = Array.from(this.presets.values());
    
    const report = {
      totalPresets: presets.length,
      accessiblePresets: presets.filter(p => 
        p.accessibility.reducedMotion && 
        p.accessibility.highContrast && 
        p.accessibility.screenReader
      ).length,
      categories: {
        entrance: presets.filter(p => p.category === 'entrance').length,
        exit: presets.filter(p => p.category === 'exit').length,
        attention: presets.filter(p => p.category === 'attention').length,
        transition: presets.filter(p => p.category === 'transition').length,
        loading: presets.filter(p => p.category === 'loading').length
      },
      issues: [] as string[]
    };
    
    // Check for accessibility issues
    presets.forEach(preset => {
      if (!preset.accessibility.reducedMotion) {
        report.issues.push(`${preset.name}: Not optimized for reduced motion`);
      }
      if (!preset.accessibility.highContrast) {
        report.issues.push(`${preset.name}: Not optimized for high contrast`);
      }
      if (!preset.accessibility.screenReader) {
        report.issues.push(`${preset.name}: Not screen reader accessible`);
      }
    });
    
    return report;
  }

  // Get animation recommendations
  getAnimationRecommendations(): string[] {
    const recommendations: string[] = [];
    const presets = Array.from(this.presets.values());
    
    // Check for missing categories
    const categories = ['entrance', 'exit', 'attention', 'transition', 'loading'];
    const missingCategories = categories.filter(cat => 
      !presets.some(p => p.category === cat)
    );
    
    if (missingCategories.length > 0) {
      recommendations.push(`Consider adding animations for: ${missingCategories.join(', ')}`);
    }
    
    // Check for accessibility improvements
    const nonAccessiblePresets = presets.filter(p => 
      !p.accessibility.reducedMotion || 
      !p.accessibility.highContrast || 
      !p.accessibility.screenReader
    );
    
    if (nonAccessiblePresets.length > 0) {
      recommendations.push(`Improve accessibility for: ${nonAccessiblePresets.map(p => p.name).join(', ')}`);
    }
    
    // Check for duration variety
    const durations = presets.map(p => p.duration);
    const uniqueDurations = [...new Set(durations)];
    if (uniqueDurations.length < 5) {
      recommendations.push('Consider adding more duration variations for different use cases');
    }
    
    return recommendations;
  }
}

// Export animation system manager
export const animationSystem = new AnimationSystemManager();
