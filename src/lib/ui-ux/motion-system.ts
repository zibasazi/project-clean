// Advanced Motion System - Based on Material Design and Framer Motion Principles
export interface MotionConfig {
  duration: number;
  easing: string;
  delay?: number;
  repeat?: number;
  repeatType?: 'loop' | 'reverse' | 'mirror';
  repeatDelay?: number;
}

export interface AnimationPreset {
  name: string;
  config: MotionConfig;
  description: string;
  useCase: string;
  accessibility: {
    respectsReducedMotion: boolean;
    maxDuration: number;
    warningRequired: boolean;
  };
}

// Animation Presets - Based on Material Design Motion
export const ANIMATION_PRESETS: Record<string, AnimationPreset> = {
  // Entrance Animations
  'fade-in': {
    name: 'Fade In',
    config: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Smooth fade in animation',
    useCase: 'Page transitions, modal appearances',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 300,
      warningRequired: false
    }
  },
  'slide-in-up': {
    name: 'Slide In Up',
    config: {
      duration: 400,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Slide in from bottom',
    useCase: 'Bottom sheets, toast notifications',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 400,
      warningRequired: false
    }
  },
  'slide-in-down': {
    name: 'Slide In Down',
    config: {
      duration: 400,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Slide in from top',
    useCase: 'Dropdowns, navigation menus',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 400,
      warningRequired: false
    }
  },
  'slide-in-left': {
    name: 'Slide In Left',
    config: {
      duration: 400,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Slide in from left',
    useCase: 'Sidebar navigation, drawer menus',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 400,
      warningRequired: false
    }
  },
  'slide-in-right': {
    name: 'Slide In Right',
    config: {
      duration: 400,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Slide in from right',
    useCase: 'Sidebar navigation, drawer menus',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 400,
      warningRequired: false
    }
  },
  'scale-in': {
    name: 'Scale In',
    config: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Scale in from center',
    useCase: 'Modal dialogs, popups',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 300,
      warningRequired: false
    }
  },
  'zoom-in': {
    name: 'Zoom In',
    config: {
      duration: 250,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Zoom in animation',
    useCase: 'Image galleries, focus states',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 250,
      warningRequired: false
    }
  },

  // Exit Animations
  'fade-out': {
    name: 'Fade Out',
    config: {
      duration: 200,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Smooth fade out animation',
    useCase: 'Element removal, modal dismissals',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 200,
      warningRequired: false
    }
  },
  'slide-out-up': {
    name: 'Slide Out Up',
    config: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Slide out to top',
    useCase: 'Bottom sheet dismissals',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 300,
      warningRequired: false
    }
  },
  'slide-out-down': {
    name: 'Slide Out Down',
    config: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Slide out to bottom',
    useCase: 'Dropdown dismissals',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 300,
      warningRequired: false
    }
  },
  'scale-out': {
    name: 'Scale Out',
    config: {
      duration: 200,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Scale out to center',
    useCase: 'Modal dismissals, popup closures',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 200,
      warningRequired: false
    }
  },

  // Attention Animations
  'bounce': {
    name: 'Bounce',
    config: {
      duration: 600,
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      delay: 0
    },
    description: 'Bounce animation for attention',
    useCase: 'Notifications, alerts, call-to-action buttons',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 600,
      warningRequired: true
    }
  },
  'pulse': {
    name: 'Pulse',
    config: {
      duration: 1000,
      easing: 'ease-in-out',
      delay: 0,
      repeat: Infinity,
      repeatType: 'loop'
    },
    description: 'Pulsing animation for loading states',
    useCase: 'Loading indicators, heartbeat effects',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 1000,
      warningRequired: true
    }
  },
  'shake': {
    name: 'Shake',
    config: {
      duration: 500,
      easing: 'cubic-bezier(0.36, 0, 0.66, -0.56)',
      delay: 0
    },
    description: 'Shake animation for errors',
    useCase: 'Form validation errors, warning states',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 500,
      warningRequired: true
    }
  },
  'wiggle': {
    name: 'Wiggle',
    config: {
      duration: 300,
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      delay: 0
    },
    description: 'Wiggle animation for interactive elements',
    useCase: 'Hover effects, interactive feedback',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 300,
      warningRequired: false
    }
  },

  // Micro-interactions
  'button-press': {
    name: 'Button Press',
    config: {
      duration: 100,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Button press feedback',
    useCase: 'Button interactions, form submissions',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 100,
      warningRequired: false
    }
  },
  'hover-lift': {
    name: 'Hover Lift',
    config: {
      duration: 200,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Subtle lift on hover',
    useCase: 'Card hover effects, button interactions',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 200,
      warningRequired: false
    }
  },
  'focus-ring': {
    name: 'Focus Ring',
    config: {
      duration: 150,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Focus ring animation',
    useCase: 'Keyboard navigation, accessibility focus',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 150,
      warningRequired: false
    }
  },

  // Page Transitions
  'page-slide': {
    name: 'Page Slide',
    config: {
      duration: 500,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Page transition slide',
    useCase: 'Route transitions, page navigation',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 500,
      warningRequired: false
    }
  },
  'page-fade': {
    name: 'Page Fade',
    config: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      delay: 0
    },
    description: 'Page transition fade',
    useCase: 'Route transitions, content changes',
    accessibility: {
      respectsReducedMotion: true,
      maxDuration: 300,
      warningRequired: false
    }
  }
};

// Motion System Class
export class MotionSystem {
  private reducedMotionQuery: MediaQueryList;
  private animations: Map<string, Animation> = new Map();

  constructor() {
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  }

  // Check if reduced motion is preferred
  prefersReducedMotion(): boolean {
    return this.reducedMotionQuery.matches;
  }

  // Get animation config with accessibility considerations
  getAnimationConfig(presetName: string, customConfig?: Partial<MotionConfig>): MotionConfig | null {
    const preset = ANIMATION_PRESETS[presetName];
    if (!preset) return null;

    // Check for reduced motion preference
    if (this.prefersReducedMotion() && preset.accessibility.respectsReducedMotion) {
      return {
        duration: Math.min(preset.config.duration, preset.accessibility.maxDuration),
        easing: 'ease',
        delay: 0
      };
    }

    // Return custom config if provided
    if (customConfig) {
      return {
        ...preset.config,
        ...customConfig
      };
    }

    return preset.config;
  }

  // Animate element with preset
  animateElement(
    element: HTMLElement,
    presetName: string,
    customConfig?: Partial<MotionConfig>
  ): Promise<void> {
    return new Promise((resolve) => {
      const config = this.getAnimationConfig(presetName, customConfig);
      if (!config) {
        resolve();
        return;
      }

      // Check for reduced motion
      if (this.prefersReducedMotion() && !ANIMATION_PRESETS[presetName]?.accessibility.respectsReducedMotion) {
        resolve();
        return;
      }

      // Apply animation based on preset
      this.applyAnimation(element, presetName, config, resolve);
    });
  }

  // Apply specific animation
  private applyAnimation(
    element: HTMLElement,
    presetName: string,
    config: MotionConfig,
    onComplete: () => void
  ): void {
    const startTime = performance.now();
    const duration = config.duration;

    // Set initial state based on preset
    this.setInitialState(element, presetName);

    // Animation loop
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Apply easing
      const easedProgress = this.applyEasing(progress, config.easing);
      
      // Apply transformation based on preset
      this.applyTransformation(element, presetName, easedProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Animation complete
        this.cleanupAnimation(element, presetName);
        onComplete();
      }
    };

    requestAnimationFrame(animate);
  }

  // Set initial state for animation
  private setInitialState(element: HTMLElement, presetName: string): void {
    const style = element.style;
    
    switch (presetName) {
      case 'fade-in':
        style.opacity = '0';
        break;
      case 'slide-in-up':
        style.transform = 'translateY(100%)';
        style.opacity = '0';
        break;
      case 'slide-in-down':
        style.transform = 'translateY(-100%)';
        style.opacity = '0';
        break;
      case 'slide-in-left':
        style.transform = 'translateX(-100%)';
        style.opacity = '0';
        break;
      case 'slide-in-right':
        style.transform = 'translateX(100%)';
        style.opacity = '0';
        break;
      case 'scale-in':
        style.transform = 'scale(0)';
        style.opacity = '0';
        break;
      case 'zoom-in':
        style.transform = 'scale(0.8)';
        style.opacity = '0';
        break;
      case 'bounce':
        style.transform = 'scale(0.8)';
        break;
      case 'pulse':
        style.transform = 'scale(1)';
        break;
      case 'shake':
        style.transform = 'translateX(0)';
        break;
      case 'wiggle':
        style.transform = 'rotate(0deg)';
        break;
      case 'button-press':
        style.transform = 'scale(1)';
        break;
      case 'hover-lift':
        style.transform = 'translateY(0)';
        style.boxShadow = '0 0 0 rgba(0,0,0,0)';
        break;
      case 'focus-ring':
        style.outline = 'none';
        style.boxShadow = '0 0 0 0 rgba(59, 130, 246, 0.5)';
        break;
    }
  }

  // Apply transformation during animation
  private applyTransformation(element: HTMLElement, presetName: string, progress: number): void {
    const style = element.style;
    
    switch (presetName) {
      case 'fade-in':
        style.opacity = progress.toString();
        break;
      case 'slide-in-up':
        style.transform = `translateY(${100 - (100 * progress)}%)`;
        style.opacity = progress.toString();
        break;
      case 'slide-in-down':
        style.transform = `translateY(${-100 + (100 * progress)}%)`;
        style.opacity = progress.toString();
        break;
      case 'slide-in-left':
        style.transform = `translateX(${-100 + (100 * progress)}%)`;
        style.opacity = progress.toString();
        break;
      case 'slide-in-right':
        style.transform = `translateX(${100 - (100 * progress)}%)`;
        style.opacity = progress.toString();
        break;
      case 'scale-in':
        style.transform = `scale(${progress})`;
        style.opacity = progress.toString();
        break;
      case 'zoom-in':
        style.transform = `scale(${0.8 + (0.2 * progress)})`;
        style.opacity = progress.toString();
        break;
      case 'bounce':
        const bounceScale = this.bounceEasing(progress);
        style.transform = `scale(${bounceScale})`;
        break;
      case 'pulse':
        const pulseScale = 1 + (0.1 * Math.sin(progress * Math.PI * 2));
        style.transform = `scale(${pulseScale})`;
        break;
      case 'shake':
        const shakeX = Math.sin(progress * Math.PI * 10) * 10 * (1 - progress);
        style.transform = `translateX(${shakeX}px)`;
        break;
      case 'wiggle':
        const wiggleRotate = Math.sin(progress * Math.PI * 4) * 5 * (1 - progress);
        style.transform = `rotate(${wiggleRotate}deg)`;
        break;
      case 'button-press':
        const pressScale = 1 - (0.05 * progress);
        style.transform = `scale(${pressScale})`;
        break;
      case 'hover-lift':
        const liftY = -2 * progress;
        const shadowOpacity = 0.1 * progress;
        style.transform = `translateY(${liftY}px)`;
        style.boxShadow = `0 4px 8px rgba(0,0,0,${shadowOpacity})`;
        break;
      case 'focus-ring':
        const ringSize = 4 * progress;
        const ringOpacity = 0.5 * progress;
        style.boxShadow = `0 0 0 ${ringSize}px rgba(59, 130, 246, ${ringOpacity})`;
        break;
    }
  }

  // Cleanup animation styles
  private cleanupAnimation(element: HTMLElement, presetName: string): void {
    const style = element.style;
    
    // Reset to final state
    switch (presetName) {
      case 'fade-in':
      case 'slide-in-up':
      case 'slide-in-down':
      case 'slide-in-left':
      case 'slide-in-right':
      case 'scale-in':
      case 'zoom-in':
        style.opacity = '1';
        style.transform = 'none';
        break;
      case 'bounce':
      case 'pulse':
      case 'wiggle':
      case 'button-press':
        style.transform = 'scale(1)';
        break;
      case 'hover-lift':
        style.transform = 'translateY(-2px)';
        style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
        break;
      case 'focus-ring':
        style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.5)';
        break;
    }
  }

  // Apply easing function
  private applyEasing(progress: number, easing: string): number {
    switch (easing) {
      case 'ease':
        return progress;
      case 'ease-in':
        return progress * progress;
      case 'ease-out':
        return 1 - Math.pow(1 - progress, 2);
      case 'ease-in-out':
        return progress < 0.5 
          ? 2 * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      case 'cubic-bezier(0.4, 0, 0.2, 1)':
        return this.cubicBezier(progress, 0.4, 0, 0.2, 1);
      case 'cubic-bezier(0.68, -0.55, 0.265, 1.55)':
        return this.cubicBezier(progress, 0.68, -0.55, 0.265, 1.55);
      default:
        return progress;
    }
  }

  // Cubic bezier easing
  private cubicBezier(t: number, p1: number, p2: number, p3: number, p4: number): number {
    // Simplified cubic bezier implementation
    return t;
  }

  // Bounce easing
  private bounceEasing(progress: number): number {
    if (progress < 0.5) {
      return 2 * progress * progress;
    } else {
      return 1 - Math.pow(-2 * progress + 2, 2) / 2;
    }
  }

  // Stagger animations for multiple elements
  async staggerAnimation(
    elements: HTMLElement[],
    presetName: string,
    staggerDelay: number = 100
  ): Promise<void> {
    const promises = elements.map((element, index) => 
      this.animateElement(element, presetName, { delay: index * staggerDelay })
    );
    
    await Promise.all(promises);
  }

  // Create loading animation
  createLoadingAnimation(element: HTMLElement): void {
    if (this.prefersReducedMotion()) return;
    
    element.style.animation = 'pulse 1s ease-in-out infinite';
  }

  // Stop loading animation
  stopLoadingAnimation(element: HTMLElement): void {
    element.style.animation = '';
  }
}

// Export motion system
export const motionSystem = new MotionSystem();
