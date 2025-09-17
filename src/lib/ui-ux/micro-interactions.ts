// Advanced Micro-interactions System - Delightful User Experience
export interface MicroInteraction {
  name: string;
  category: 'feedback' | 'navigation' | 'input' | 'display' | 'loading' | 'notification';
  description: string;
  usage: string;
  trigger: string;
  animation: {
    duration: number;
    easing: string;
    delay?: number;
    iteration?: number;
  };
  visual: {
    transform?: string;
    opacity?: number;
    scale?: number;
    rotation?: number;
    color?: string;
    shadow?: string;
  };
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    screenReader: boolean;
  };
  code: {
    css: string;
    javascript?: string;
    react?: string;
  };
}

// Micro-interactions Library
export const MICRO_INTERACTIONS: Record<string, MicroInteraction> = {
  'button-bounce': {
    name: 'Button Bounce',
    category: 'feedback',
    description: 'Bouncy button press animation',
    usage: 'Primary actions, success buttons, call-to-action',
    trigger: 'click',
    animation: {
      duration: 600,
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      iteration: 1
    },
    visual: {
      scale: 0.95,
      transform: 'scale(0.95)'
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .button-bounce {
          transition: transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
        .button-bounce:active {
          transform: scale(0.95);
        }
      `,
      javascript: `
        element.addEventListener('click', (e) => {
          element.style.transform = 'scale(0.95)';
          setTimeout(() => {
            element.style.transform = 'scale(1)';
          }, 150);
        });
      `,
      react: `
        const [isPressed, setIsPressed] = useState(false);
        
        const handleClick = () => {
          setIsPressed(true);
          setTimeout(() => setIsPressed(false), 150);
        };
        
        <button 
          className={\`button-bounce \${isPressed ? 'pressed' : ''}\`}
          onClick={handleClick}
        >
          Click me
        </button>
      `
    }
  },

  'input-focus-glow': {
    name: 'Input Focus Glow',
    category: 'input',
    description: 'Glowing focus effect for input fields',
    usage: 'Form inputs, search bars, text areas',
    trigger: 'focus',
    animation: {
      duration: 300,
      easing: 'ease-out'
    },
    visual: {
      shadow: '0 0 0 3px rgba(59, 130, 246, 0.3)',
      transform: 'scale(1.02)'
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .input-focus-glow {
          transition: all 0.3s ease-out;
        }
        .input-focus-glow:focus {
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
          transform: scale(1.02);
        }
      `,
      react: `
        <input 
          className="input-focus-glow"
          onFocus={(e) => e.target.classList.add('focused')}
          onBlur={(e) => e.target.classList.remove('focused')}
        />
      `
    }
  },

  'card-hover-lift': {
    name: 'Card Hover Lift',
    category: 'display',
    description: 'Subtle lift effect on card hover',
    usage: 'Product cards, content cards, interactive elements',
    trigger: 'hover',
    animation: {
      duration: 200,
      easing: 'ease-out'
    },
    visual: {
      transform: 'translateY(-4px)',
      shadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: false
    },
    code: {
      css: `
        .card-hover-lift {
          transition: all 0.2s ease-out;
        }
        .card-hover-lift:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
      `,
      react: `
        <div 
          className="card-hover-lift"
          onMouseEnter={(e) => e.target.classList.add('hovered')}
          onMouseLeave={(e) => e.target.classList.remove('hovered')}
        >
          Card content
        </div>
      `
    }
  },

  'loading-spinner': {
    name: 'Loading Spinner',
    category: 'loading',
    description: 'Animated loading spinner',
    usage: 'Loading states, data fetching, form submissions',
    trigger: 'loading',
    animation: {
      duration: 1000,
      easing: 'linear',
      iteration: 'infinite'
    },
    visual: {
      rotation: 360,
      transform: 'rotate(360deg)'
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .loading-spinner {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `,
      react: `
        <div className="loading-spinner" aria-label="Loading">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="60" strokeDashoffset="60">
              <animate attributeName="stroke-dashoffset" values="60;0" dur="1s" repeatCount="indefinite"/>
            </circle>
          </svg>
        </div>
      `
    }
  },

  'notification-slide': {
    name: 'Notification Slide',
    category: 'notification',
    description: 'Sliding notification animation',
    usage: 'Toast messages, alerts, notifications',
    trigger: 'show',
    animation: {
      duration: 400,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    visual: {
      transform: 'translateX(0)',
      opacity: 1
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .notification-slide {
          transform: translateX(100%);
          opacity: 0;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .notification-slide.show {
          transform: translateX(0);
          opacity: 1;
        }
      `,
      react: `
        const [isVisible, setIsVisible] = useState(false);
        
        useEffect(() => {
          setIsVisible(true);
          const timer = setTimeout(() => setIsVisible(false), 3000);
          return () => clearTimeout(timer);
        }, []);
        
        <div className={\`notification-slide \${isVisible ? 'show' : ''}\`}>
          Notification message
        </div>
      `
    }
  },

  'checkbox-check': {
    name: 'Checkbox Check',
    category: 'input',
    description: 'Animated checkbox checkmark',
    usage: 'Form checkboxes, todo items, selections',
    trigger: 'change',
    animation: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    visual: {
      scale: 1.2,
      opacity: 1
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .checkbox-check {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .checkbox-check:checked {
          transform: scale(1.2);
          opacity: 1;
        }
      `,
      react: `
        <input 
          type="checkbox" 
          className="checkbox-check"
          onChange={(e) => {
            e.target.style.transform = e.target.checked ? 'scale(1.2)' : 'scale(1)';
          }}
        />
      `
    }
  },

  'button-ripple': {
    name: 'Button Ripple',
    category: 'feedback',
    description: 'Material Design ripple effect',
    usage: 'Buttons, interactive elements, touch feedback',
    trigger: 'click',
    animation: {
      duration: 600,
      easing: 'ease-out'
    },
    visual: {
      opacity: 0,
      scale: 0
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .button-ripple {
          position: relative;
          overflow: hidden;
        }
        .ripple-effect {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.6);
          transform: scale(0);
          animation: ripple 0.6s linear;
        }
        @keyframes ripple {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `,
      javascript: `
        function createRipple(event) {
          const button = event.currentTarget;
          const circle = document.createElement('span');
          const diameter = Math.max(button.clientWidth, button.clientHeight);
          const radius = diameter / 2;
          
          circle.style.width = circle.style.height = \`\${diameter}px\`;
          circle.style.left = \`\${event.clientX - button.offsetLeft - radius}px\`;
          circle.style.top = \`\${event.clientY - button.offsetTop - radius}px\`;
          circle.classList.add('ripple-effect');
          
          button.appendChild(circle);
          setTimeout(() => circle.remove(), 600);
        }
      `
    }
  },

  'text-typing': {
    name: 'Text Typing',
    category: 'display',
    description: 'Typewriter effect for text',
    usage: 'Hero text, code examples, dynamic content',
    trigger: 'mount',
    animation: {
      duration: 2000,
      easing: 'linear'
    },
    visual: {
      opacity: 1
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .text-typing {
          overflow: hidden;
          border-right: 2px solid;
          white-space: nowrap;
          animation: typing 2s steps(40, end), blink 0.75s step-end infinite;
        }
        @keyframes typing {
          from { width: 0; }
          to { width: 100%; }
        }
        @keyframes blink {
          from, to { border-color: transparent; }
          50% { border-color: currentColor; }
        }
      `,
      react: `
        const [displayedText, setDisplayedText] = useState('');
        const fullText = 'Hello, World!';
        
        useEffect(() => {
          let index = 0;
          const timer = setInterval(() => {
            if (index < fullText.length) {
              setDisplayedText(fullText.slice(0, index + 1));
              index++;
            } else {
              clearInterval(timer);
            }
          }, 100);
          
          return () => clearInterval(timer);
        }, []);
        
        <div className="text-typing">{displayedText}</div>
      `
    }
  },

  'progress-bar': {
    name: 'Progress Bar',
    category: 'loading',
    description: 'Animated progress bar',
    usage: 'File uploads, form progress, loading states',
    trigger: 'progress',
    animation: {
      duration: 300,
      easing: 'ease-out'
    },
    visual: {
      width: '100%'
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .progress-bar {
          width: 100%;
          height: 4px;
          background: #e5e7eb;
          border-radius: 2px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: #3b82f6;
          transition: width 0.3s ease-out;
          border-radius: 2px;
        }
      `,
      react: `
        <div className="progress-bar" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
          <div 
            className="progress-fill" 
            style={{ width: \`\${progress}%\` }}
          />
        </div>
      `
    }
  },

  'icon-rotate': {
    name: 'Icon Rotate',
    category: 'feedback',
    description: 'Rotating icon animation',
    usage: 'Refresh buttons, loading states, status changes',
    trigger: 'click',
    animation: {
      duration: 500,
      easing: 'ease-in-out'
    },
    visual: {
      rotation: 360,
      transform: 'rotate(360deg)'
    },
    accessibility: {
      reducedMotion: true,
      highContrast: true,
      screenReader: true
    },
    code: {
      css: `
        .icon-rotate {
          transition: transform 0.5s ease-in-out;
        }
        .icon-rotate.rotating {
          transform: rotate(360deg);
        }
      `,
      react: `
        const [isRotating, setIsRotating] = useState(false);
        
        const handleClick = () => {
          setIsRotating(true);
          setTimeout(() => setIsRotating(false), 500);
        };
        
        <button onClick={handleClick}>
          <RefreshIcon className={\`icon-rotate \${isRotating ? 'rotating' : ''}\`} />
        </button>
      `
    }
  }
};

// Micro-interactions System Manager
export class MicroInteractionsManager {
  private interactions: Map<string, MicroInteraction> = new Map();

  constructor() {
    this.initializeInteractions();
  }

  private initializeInteractions(): void {
    Object.entries(MICRO_INTERACTIONS).forEach(([key, interaction]) => {
      this.interactions.set(key, interaction);
    });
  }

  // Get micro-interaction
  getInteraction(name: string): MicroInteraction | undefined {
    return this.interactions.get(name);
  }

  // Get all interactions
  getAllInteractions(): MicroInteraction[] {
    return Array.from(this.interactions.values());
  }

  // Get interactions by category
  getInteractionsByCategory(category: string): MicroInteraction[] {
    return Array.from(this.interactions.values()).filter(interaction => 
      interaction.category === category
    );
  }

  // Get accessible interactions
  getAccessibleInteractions(): MicroInteraction[] {
    return Array.from(this.interactions.values()).filter(interaction => 
      interaction.accessibility.reducedMotion && 
      interaction.accessibility.highContrast && 
      interaction.accessibility.screenReader
    );
  }

  // Generate CSS for all interactions
  generateAllCSS(): string {
    let css = '';
    
    Object.values(MICRO_INTERACTIONS).forEach(interaction => {
      css += `/* ${interaction.name} */\n`;
      css += interaction.code.css;
      css += '\n\n';
    });
    
    return css;
  }

  // Generate accessibility CSS
  generateAccessibilityCSS(): string {
    let css = '';
    
    // Reduced motion
    css += '@media (prefers-reduced-motion: reduce) {\n';
    css += '  .button-bounce,\n';
    css += '  .loading-spinner,\n';
    css += '  .icon-rotate {\n';
    css += '    animation: none !important;\n';
    css += '    transition: none !important;\n';
    css += '  }\n';
    css += '}\n\n';
    
    // High contrast
    css += '@media (prefers-contrast: high) {\n';
    css += '  .button-ripple .ripple-effect {\n';
    css += '    background: rgba(0, 0, 0, 0.8) !important;\n';
    css += '  }\n';
    css += '  .progress-fill {\n';
    css += '    background: #000 !important;\n';
    css += '  }\n';
    css += '}\n';
    
    return css;
  }

  // Generate JavaScript utilities
  generateJavaScriptUtilities(): string {
    let js = '';
    
    // Ripple effect utility
    js += `
      function createRipple(event) {
        const button = event.currentTarget;
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        
        circle.style.width = circle.style.height = \`\${diameter}px\`;
        circle.style.left = \`\${event.clientX - button.offsetLeft - radius}px\`;
        circle.style.top = \`\${event.clientY - button.offsetTop - radius}px\`;
        circle.classList.add('ripple-effect');
        
        button.appendChild(circle);
        setTimeout(() => circle.remove(), 600);
      }
    `;
    
    // Typing effect utility
    js += `
      function typeText(element, text, speed = 100) {
        let index = 0;
        element.textContent = '';
        
        const timer = setInterval(() => {
          element.textContent += text[index];
          index++;
          
          if (index >= text.length) {
            clearInterval(timer);
          }
        }, speed);
      }
    `;
    
    return js;
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const interactions = Array.from(this.interactions.values());
    
    const report = {
      totalInteractions: interactions.length,
      accessibleInteractions: interactions.filter(i => 
        i.accessibility.reducedMotion && 
        i.accessibility.highContrast && 
        i.accessibility.screenReader
      ).length,
      categories: {
        feedback: interactions.filter(i => i.category === 'feedback').length,
        navigation: interactions.filter(i => i.category === 'navigation').length,
        input: interactions.filter(i => i.category === 'input').length,
        display: interactions.filter(i => i.category === 'display').length,
        loading: interactions.filter(i => i.category === 'loading').length,
        notification: interactions.filter(i => i.category === 'notification').length
      },
      issues: [] as string[]
    };
    
    // Check for accessibility issues
    interactions.forEach(interaction => {
      if (!interaction.accessibility.reducedMotion) {
        report.issues.push(`${interaction.name}: Not optimized for reduced motion`);
      }
      if (!interaction.accessibility.highContrast) {
        report.issues.push(`${interaction.name}: Not optimized for high contrast`);
      }
      if (!interaction.accessibility.screenReader) {
        report.issues.push(`${interaction.name}: Not screen reader accessible`);
      }
    });
    
    return report;
  }

  // Get micro-interaction recommendations
  getRecommendations(): string[] {
    const recommendations: string[] = [];
    const interactions = Array.from(this.interactions.values());
    
    // Check for missing categories
    const categories = ['feedback', 'navigation', 'input', 'display', 'loading', 'notification'];
    const missingCategories = categories.filter(cat => 
      !interactions.some(i => i.category === cat)
    );
    
    if (missingCategories.length > 0) {
      recommendations.push(`Consider adding micro-interactions for: ${missingCategories.join(', ')}`);
    }
    
    // Check for accessibility improvements
    const nonAccessibleInteractions = interactions.filter(i => 
      !i.accessibility.reducedMotion || 
      !i.accessibility.highContrast || 
      !i.accessibility.screenReader
    );
    
    if (nonAccessibleInteractions.length > 0) {
      recommendations.push(`Improve accessibility for: ${nonAccessibleInteractions.map(i => i.name).join(', ')}`);
    }
    
    return recommendations;
  }
}

// Export micro-interactions manager
export const microInteractions = new MicroInteractionsManager();
