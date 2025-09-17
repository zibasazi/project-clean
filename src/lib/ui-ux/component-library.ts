// Advanced Component Library System - Global UI Standards
export interface ComponentSpec {
  name: string;
  category: 'layout' | 'navigation' | 'form' | 'feedback' | 'data' | 'media' | 'overlay';
  description: string;
  accessibility: {
    wcagLevel: 'A' | 'AA' | 'AAA';
    keyboardSupport: boolean;
    screenReaderSupport: boolean;
    colorContrast: boolean;
    focusManagement: boolean;
  };
  responsive: {
    mobile: boolean;
    tablet: boolean;
    desktop: boolean;
    breakpoints: string[];
  };
  variants: ComponentVariant[];
  states: ComponentState[];
  props: ComponentProp[];
  examples: ComponentExample[];
}

export interface ComponentVariant {
  name: string;
  description: string;
  usage: string;
  code: string;
  preview: string;
}

export interface ComponentState {
  name: 'default' | 'hover' | 'focus' | 'active' | 'disabled' | 'loading' | 'error' | 'success';
  description: string;
  visual: string;
  interaction: string;
}

export interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
  default: any;
  description: string;
  options?: string[];
}

export interface ComponentExample {
  title: string;
  description: string;
  code: string;
  preview: string;
  accessibility: string[];
}

// Global Component Library
export const COMPONENT_LIBRARY: Record<string, ComponentSpec> = {
  // Layout Components
  'container': {
    name: 'Container',
    category: 'layout',
    description: 'Responsive container with max-width and padding',
    accessibility: {
      wcagLevel: 'A',
      keyboardSupport: false,
      screenReaderSupport: false,
      colorContrast: false,
      focusManagement: false
    },
    responsive: {
      mobile: true,
      tablet: true,
      desktop: true,
      breakpoints: ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
    },
    variants: [
      {
        name: 'Default',
        description: 'Standard container with responsive max-width',
        usage: 'Main content wrapper',
        code: '<Container>Content</Container>',
        preview: 'container-preview-1'
      },
      {
        name: 'Fluid',
        description: 'Full-width container',
        usage: 'Hero sections, full-width content',
        code: '<Container fluid>Content</Container>',
        preview: 'container-preview-2'
      }
    ],
    states: [
      {
        name: 'default',
        description: 'Standard container state',
        visual: 'Max-width with horizontal padding',
        interaction: 'None'
      }
    ],
    props: [
      {
        name: 'fluid',
        type: 'boolean',
        required: false,
        default: false,
        description: 'Make container full-width'
      },
      {
        name: 'maxWidth',
        type: 'string',
        required: false,
        default: 'xl',
        description: 'Maximum width of container',
        options: ['sm', 'md', 'lg', 'xl', '2xl']
      }
    ],
    examples: [
      {
        title: 'Basic Container',
        description: 'Standard responsive container',
        code: '<Container>\n  <h1>Page Title</h1>\n  <p>Page content goes here</p>\n</Container>',
        preview: 'container-example-1',
        accessibility: ['Semantic HTML structure', 'Proper heading hierarchy']
      }
    ]
  },

  'grid': {
    name: 'Grid',
    category: 'layout',
    description: 'CSS Grid layout system with responsive columns',
    accessibility: {
      wcagLevel: 'A',
      keyboardSupport: true,
      screenReaderSupport: true,
      colorContrast: false,
      focusManagement: true
    },
    responsive: {
      mobile: true,
      tablet: true,
      desktop: true,
      breakpoints: ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
    },
    variants: [
      {
        name: '12 Column',
        description: '12-column grid system',
        usage: 'Complex layouts with multiple columns',
        code: '<Grid columns={12}><GridItem span={6}>Content</GridItem></Grid>',
        preview: 'grid-preview-1'
      },
      {
        name: 'Auto Fit',
        description: 'Auto-fitting columns',
        usage: 'Dynamic column layouts',
        code: '<Grid autoFit minWidth="200px">Items</Grid>',
        preview: 'grid-preview-2'
      }
    ],
    states: [
      {
        name: 'default',
        description: 'Standard grid layout',
        visual: 'Grid with defined columns',
        interaction: 'None'
      }
    ],
    props: [
      {
        name: 'columns',
        type: 'number',
        required: false,
        default: 12,
        description: 'Number of grid columns'
      },
      {
        name: 'gap',
        type: 'string',
        required: false,
        default: 'md',
        description: 'Gap between grid items',
        options: ['xs', 'sm', 'md', 'lg', 'xl']
      }
    ],
    examples: [
      {
        title: 'Responsive Grid',
        description: 'Grid that adapts to different screen sizes',
        code: '<Grid columns={{ xs: 1, md: 2, lg: 3 }}>\n  <GridItem>Item 1</GridItem>\n  <GridItem>Item 2</GridItem>\n</Grid>',
        preview: 'grid-example-1',
        accessibility: ['Logical tab order', 'Screen reader navigation']
      }
    ]
  },

  // Navigation Components
  'button': {
    name: 'Button',
    category: 'navigation',
    description: 'Interactive button component with multiple variants',
    accessibility: {
      wcagLevel: 'AA',
      keyboardSupport: true,
      screenReaderSupport: true,
      colorContrast: true,
      focusManagement: true
    },
    responsive: {
      mobile: true,
      tablet: true,
      desktop: true,
      breakpoints: ['xs', 'sm', 'md', 'lg', 'xl']
    },
    variants: [
      {
        name: 'Primary',
        description: 'Main action button',
        usage: 'Primary user actions',
        code: '<Button variant="primary">Click me</Button>',
        preview: 'button-preview-1'
      },
      {
        name: 'Secondary',
        description: 'Secondary action button',
        usage: 'Alternative actions',
        code: '<Button variant="secondary">Cancel</Button>',
        preview: 'button-preview-2'
      },
      {
        name: 'Ghost',
        description: 'Minimal button style',
        usage: 'Subtle actions',
        code: '<Button variant="ghost">Learn more</Button>',
        preview: 'button-preview-3'
      }
    ],
    states: [
      {
        name: 'default',
        description: 'Normal button state',
        visual: 'Standard button appearance',
        interaction: 'Hover and focus effects'
      },
      {
        name: 'hover',
        description: 'Button on hover',
        visual: 'Slightly elevated or color change',
        interaction: 'Mouse hover state'
      },
      {
        name: 'focus',
        description: 'Button when focused',
        visual: 'Focus ring or outline',
        interaction: 'Keyboard focus state'
      },
      {
        name: 'active',
        description: 'Button when pressed',
        visual: 'Pressed down appearance',
        interaction: 'Mouse down or keyboard activation'
      },
      {
        name: 'disabled',
        description: 'Disabled button state',
        visual: 'Reduced opacity and no interaction',
        interaction: 'No interaction possible'
      }
    ],
    props: [
      {
        name: 'variant',
        type: 'string',
        required: false,
        default: 'primary',
        description: 'Button style variant',
        options: ['primary', 'secondary', 'ghost', 'danger']
      },
      {
        name: 'size',
        type: 'string',
        required: false,
        default: 'md',
        description: 'Button size',
        options: ['sm', 'md', 'lg']
      },
      {
        name: 'disabled',
        type: 'boolean',
        required: false,
        default: false,
        description: 'Disable button interaction'
      }
    ],
    examples: [
      {
        title: 'Accessible Button',
        description: 'Button with proper accessibility attributes',
        code: '<Button\n  variant="primary"\n  aria-label="Submit form"\n  onClick={handleSubmit}\n>\n  Submit\n</Button>',
        preview: 'button-example-1',
        accessibility: ['Keyboard accessible', 'Screen reader support', 'Focus management']
      }
    ]
  },

  // Form Components
  'input': {
    name: 'Input',
    category: 'form',
    description: 'Text input field with validation and accessibility',
    accessibility: {
      wcagLevel: 'AA',
      keyboardSupport: true,
      screenReaderSupport: true,
      colorContrast: true,
      focusManagement: true
    },
    responsive: {
      mobile: true,
      tablet: true,
      desktop: true,
      breakpoints: ['xs', 'sm', 'md', 'lg', 'xl']
    },
    variants: [
      {
        name: 'Text',
        description: 'Standard text input',
        usage: 'Single-line text entry',
        code: '<Input type="text" placeholder="Enter text" />',
        preview: 'input-preview-1'
      },
      {
        name: 'Email',
        description: 'Email input with validation',
        usage: 'Email address entry',
        code: '<Input type="email" placeholder="Enter email" />',
        preview: 'input-preview-2'
      },
      {
        name: 'Password',
        description: 'Password input with toggle',
        usage: 'Secure password entry',
        code: '<Input type="password" placeholder="Enter password" />',
        preview: 'input-preview-3'
      }
    ],
    states: [
      {
        name: 'default',
        description: 'Normal input state',
        visual: 'Standard input appearance',
        interaction: 'Text entry and focus'
      },
      {
        name: 'focus',
        description: 'Input when focused',
        visual: 'Focus ring and border highlight',
        interaction: 'Keyboard focus state'
      },
      {
        name: 'error',
        description: 'Input with validation error',
        visual: 'Red border and error message',
        interaction: 'Error state indication'
      },
      {
        name: 'disabled',
        description: 'Disabled input state',
        visual: 'Grayed out appearance',
        interaction: 'No interaction possible'
      }
    ],
    props: [
      {
        name: 'type',
        type: 'string',
        required: false,
        default: 'text',
        description: 'Input type',
        options: ['text', 'email', 'password', 'number', 'tel', 'url']
      },
      {
        name: 'placeholder',
        type: 'string',
        required: false,
        default: '',
        description: 'Placeholder text'
      },
      {
        name: 'required',
        type: 'boolean',
        required: false,
        default: false,
        description: 'Make input required'
      }
    ],
    examples: [
      {
        title: 'Accessible Input',
        description: 'Input with proper labels and validation',
        code: '<div>\n  <Label htmlFor="email">Email Address</Label>\n  <Input\n    id="email"\n    type="email"\n    required\n    aria-describedby="email-error"\n  />\n  <ErrorMessage id="email-error">Invalid email</ErrorMessage>\n</div>',
        preview: 'input-example-1',
        accessibility: ['Proper labeling', 'Error announcement', 'Keyboard navigation']
      }
    ]
  },

  // Feedback Components
  'alert': {
    name: 'Alert',
    category: 'feedback',
    description: 'Alert message component for user feedback',
    accessibility: {
      wcagLevel: 'AA',
      keyboardSupport: true,
      screenReaderSupport: true,
      colorContrast: true,
      focusManagement: true
    },
    responsive: {
      mobile: true,
      tablet: true,
      desktop: true,
      breakpoints: ['xs', 'sm', 'md', 'lg', 'xl']
    },
    variants: [
      {
        name: 'Info',
        description: 'Informational alert',
        usage: 'General information messages',
        code: '<Alert type="info">Information message</Alert>',
        preview: 'alert-preview-1'
      },
      {
        name: 'Success',
        description: 'Success alert',
        usage: 'Success confirmations',
        code: '<Alert type="success">Operation successful</Alert>',
        preview: 'alert-preview-2'
      },
      {
        name: 'Warning',
        description: 'Warning alert',
        usage: 'Warning messages',
        code: '<Alert type="warning">Please be careful</Alert>',
        preview: 'alert-preview-3'
      },
      {
        name: 'Error',
        description: 'Error alert',
        usage: 'Error messages',
        code: '<Alert type="error">Something went wrong</Alert>',
        preview: 'alert-preview-4'
      }
    ],
    states: [
      {
        name: 'default',
        description: 'Standard alert state',
        visual: 'Colored background with icon',
        interaction: 'Dismissible with close button'
      },
      {
        name: 'dismissed',
        description: 'Alert after dismissal',
        visual: 'Hidden or removed',
        interaction: 'No longer visible'
      }
    ],
    props: [
      {
        name: 'type',
        type: 'string',
        required: true,
        default: 'info',
        description: 'Alert type',
        options: ['info', 'success', 'warning', 'error']
      },
      {
        name: 'dismissible',
        type: 'boolean',
        required: false,
        default: true,
        description: 'Allow alert to be dismissed'
      }
    ],
    examples: [
      {
        title: 'Accessible Alert',
        description: 'Alert with proper ARIA attributes',
        code: '<Alert\n  type="error"\n  role="alert"\n  aria-live="assertive"\n>\n  <AlertTitle>Error</AlertTitle>\n  <AlertDescription>Please check your input</AlertDescription>\n</Alert>',
        preview: 'alert-example-1',
        accessibility: ['ARIA live regions', 'Screen reader announcements', 'Keyboard dismissible']
      }
    ]
  }
};

// Component Library Manager
export class ComponentLibraryManager {
  private components: Map<string, ComponentSpec> = new Map();

  constructor() {
    this.initializeComponents();
  }

  private initializeComponents(): void {
    Object.entries(COMPONENT_LIBRARY).forEach(([key, spec]) => {
      this.components.set(key, spec);
    });
  }

  // Get component specification
  getComponent(name: string): ComponentSpec | undefined {
    return this.components.get(name);
  }

  // Get all components
  getAllComponents(): ComponentSpec[] {
    return Array.from(this.components.values());
  }

  // Get components by category
  getComponentsByCategory(category: string): ComponentSpec[] {
    return Array.from(this.components.values()).filter(
      component => component.category === category
    );
  }

  // Get accessibility-compliant components
  getAccessibleComponents(level: 'A' | 'AA' | 'AAA'): ComponentSpec[] {
    return Array.from(this.components.values()).filter(
      component => component.accessibility.wcagLevel === level
    );
  }

  // Get responsive components
  getResponsiveComponents(): ComponentSpec[] {
    return Array.from(this.components.values()).filter(
      component => component.responsive.mobile && 
                  component.responsive.tablet && 
                  component.responsive.desktop
    );
  }

  // Generate component documentation
  generateDocumentation(componentName: string): string {
    const component = this.getComponent(componentName);
    if (!component) return '';

    let doc = `# ${component.name}\n\n`;
    doc += `${component.description}\n\n`;
    
    doc += `## Accessibility\n`;
    doc += `- WCAG Level: ${component.accessibility.wcagLevel}\n`;
    doc += `- Keyboard Support: ${component.accessibility.keyboardSupport ? 'Yes' : 'No'}\n`;
    doc += `- Screen Reader Support: ${component.accessibility.screenReaderSupport ? 'Yes' : 'No'}\n`;
    doc += `- Color Contrast: ${component.accessibility.colorContrast ? 'Yes' : 'No'}\n`;
    doc += `- Focus Management: ${component.accessibility.focusManagement ? 'Yes' : 'No'}\n\n`;
    
    doc += `## Variants\n`;
    component.variants.forEach(variant => {
      doc += `### ${variant.name}\n`;
      doc += `${variant.description}\n\n`;
      doc += `**Usage:** ${variant.usage}\n\n`;
      doc += `\`\`\`jsx\n${variant.code}\n\`\`\`\n\n`;
    });
    
    doc += `## Props\n`;
    component.props.forEach(prop => {
      doc += `- **${prop.name}** (\`${prop.type}\`): ${prop.description}\n`;
      if (prop.required) doc += `  - Required: Yes\n`;
      if (prop.default !== undefined) doc += `  - Default: \`${prop.default}\`\n`;
      if (prop.options) doc += `  - Options: ${prop.options.join(', ')}\n`;
    });
    
    return doc;
  }

  // Generate accessibility report
  generateAccessibilityReport(): object {
    const components = Array.from(this.components.values());
    const report = {
      total: components.length,
      wcagA: components.filter(c => c.accessibility.wcagLevel === 'A').length,
      wcagAA: components.filter(c => c.accessibility.wcagLevel === 'AA').length,
      wcagAAA: components.filter(c => c.accessibility.wcagLevel === 'AAA').length,
      keyboardSupport: components.filter(c => c.accessibility.keyboardSupport).length,
      screenReaderSupport: components.filter(c => c.accessibility.screenReaderSupport).length,
      colorContrast: components.filter(c => c.accessibility.colorContrast).length,
      focusManagement: components.filter(c => c.accessibility.focusManagement).length
    };
    
    return report;
  }

  // Generate responsive report
  generateResponsiveReport(): object {
    const components = Array.from(this.components.values());
    const report = {
      total: components.length,
      mobile: components.filter(c => c.responsive.mobile).length,
      tablet: components.filter(c => c.responsive.tablet).length,
      desktop: components.filter(c => c.responsive.desktop).length,
      fullyResponsive: components.filter(c => 
        c.responsive.mobile && c.responsive.tablet && c.responsive.desktop
      ).length
    };
    
    return report;
  }
}

// Export component library manager
export const componentLibrary = new ComponentLibraryManager();
