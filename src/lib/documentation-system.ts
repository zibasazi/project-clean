/**
 * Documentation System - Golden Ratio Based
 * Provides consistent documentation utilities throughout the application
 */

import { GOLDEN_RATIO } from './design-tokens';

// Component documentation
export const COMPONENT_DOCS = {
  // Generate component documentation
  generateComponentDoc: (component: {
    name: string;
    description: string;
    props: Array<{
      name: string;
      type: string;
      required: boolean;
      description: string;
      defaultValue?: any;
    }>;
    examples: Array<{
      title: string;
      description: string;
      code: string;
    }>;
    usage: string;
  }) => {
    return {
      name: component.name,
      description: component.description,
      props: component.props,
      examples: component.examples,
      usage: component.usage,
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate prop documentation
  generatePropDoc: (prop: {
    name: string;
    type: string;
    required: boolean;
    description: string;
    defaultValue?: any;
    examples?: any[];
  }) => {
    return {
      name: prop.name,
      type: prop.type,
      required: prop.required,
      description: prop.description,
      defaultValue: prop.defaultValue,
      examples: prop.examples || [],
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// API documentation
export const API_DOCS = {
  // Generate API endpoint documentation
  generateEndpointDoc: (endpoint: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    path: string;
    description: string;
    parameters?: Array<{
      name: string;
      type: string;
      required: boolean;
      description: string;
      example?: any;
    }>;
    requestBody?: {
      type: string;
      description: string;
      schema: any;
      example?: any;
    };
    responses: Array<{
      status: number;
      description: string;
      schema?: any;
      example?: any;
    }>;
    examples?: Array<{
      title: string;
      description: string;
      request: any;
      response: any;
    }>;
  }) => {
    return {
      method: endpoint.method,
      path: endpoint.path,
      description: endpoint.description,
      parameters: endpoint.parameters || [],
      requestBody: endpoint.requestBody,
      responses: endpoint.responses,
      examples: endpoint.examples || [],
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate API schema documentation
  generateSchemaDoc: (schema: {
    name: string;
    description: string;
    properties: Array<{
      name: string;
      type: string;
      required: boolean;
      description: string;
      example?: any;
    }>;
    examples?: any[];
  }) => {
    return {
      name: schema.name,
      description: schema.description,
      properties: schema.properties,
      examples: schema.examples || [],
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// Design system documentation
export const DESIGN_DOCS = {
  // Generate design token documentation
  generateTokenDoc: (token: {
    name: string;
    category: string;
    description: string;
    value: any;
    usage: string;
    examples: Array<{
      title: string;
      description: string;
      code: string;
    }>;
  }) => {
    return {
      name: token.name,
      category: token.category,
      description: token.description,
      value: token.value,
      usage: token.usage,
      examples: token.examples,
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate color documentation
  generateColorDoc: (color: {
    name: string;
    value: string;
    description: string;
    usage: string;
    contrast: {
      light: number;
      dark: number;
    };
    examples: Array<{
      title: string;
      description: string;
      code: string;
    }>;
  }) => {
    return {
      name: color.name,
      value: color.value,
      description: color.description,
      usage: color.usage,
      contrast: color.contrast,
      examples: color.examples,
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate typography documentation
  generateTypographyDoc: (typography: {
    name: string;
    description: string;
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    letterSpacing: string;
    usage: string;
    examples: Array<{
      title: string;
      description: string;
      code: string;
    }>;
  }) => {
    return {
      name: typography.name,
      description: typography.description,
      fontFamily: typography.fontFamily,
      fontSize: typography.fontSize,
      fontWeight: typography.fontWeight,
      lineHeight: typography.lineHeight,
      letterSpacing: typography.letterSpacing,
      usage: typography.usage,
      examples: typography.examples,
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// Accessibility documentation
export const ACCESSIBILITY_DOCS = {
  // Generate accessibility checklist
  generateAccessibilityChecklist: (component: string) => {
    return {
      component,
      checklist: [
        'عنوان مناسب دارد',
        'توضیحات کافی دارد',
        'قابل دسترسی با کیبورد است',
        'رنگ‌ها کنتراست کافی دارند',
        'متن جایگزین برای تصاویر دارد',
        'ساختار HTML صحیح دارد',
        'برچسب‌های ARIA مناسب دارد',
        'تست شده با صفحه‌خوان است',
      ],
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate accessibility guidelines
  generateAccessibilityGuidelines: () => {
    return {
      guidelines: [
        {
          title: 'رنگ‌ها و کنتراست',
          description: 'از رنگ‌هایی استفاده کنید که کنتراست کافی داشته باشند',
          requirements: [
            'کنتراست متن عادی حداقل 4.5:1 باشد',
            'کنتراست متن بزرگ حداقل 3:1 باشد',
            'اطلاعات فقط با رنگ منتقل نشود',
          ],
        },
        {
          title: 'ناوبری با کیبورد',
          description: 'تمام عملکردها باید با کیبورد قابل دسترسی باشند',
          requirements: [
            'تمام عناصر قابل کلیک با Tab قابل دسترسی باشند',
            'ترتیب Tab منطقی باشد',
            'نشانگر فوکوس واضح باشد',
          ],
        },
        {
          title: 'متن جایگزین',
          description: 'برای تمام تصاویر متن جایگزین مناسب ارائه دهید',
          requirements: [
            'تصاویر اطلاعاتی توضیح مناسب داشته باشند',
            'تصاویر تزئینی با alt خالی علامت‌گذاری شوند',
            'تصاویر پیچیده توضیحات طولانی‌تر داشته باشند',
          ],
        },
      ],
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// Testing documentation
export const TESTING_DOCS = {
  // Generate test documentation
  generateTestDoc: (test: {
    name: string;
    description: string;
    type: 'unit' | 'integration' | 'e2e';
    coverage: number;
    examples: Array<{
      title: string;
      description: string;
      code: string;
    }>;
  }) => {
    return {
      name: test.name,
      description: test.description,
      type: test.type,
      coverage: test.coverage,
      examples: test.examples,
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate test coverage report
  generateCoverageReport: (coverage: {
    total: number;
    covered: number;
    percentage: number;
    byFile: Array<{
      file: string;
      total: number;
      covered: number;
      percentage: number;
    }>;
  }) => {
    return {
      total: coverage.total,
      covered: coverage.covered,
      percentage: coverage.percentage,
      byFile: coverage.byFile,
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// Performance documentation
export const PERFORMANCE_DOCS = {
  // Generate performance metrics
  generatePerformanceMetrics: (metrics: {
    name: string;
    value: number;
    unit: string;
    threshold: number;
    status: 'good' | 'needs-improvement' | 'poor';
    description: string;
  }) => {
    return {
      name: metrics.name,
      value: metrics.value,
      unit: metrics.unit,
      threshold: metrics.threshold,
      status: metrics.status,
      description: metrics.description,
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate performance report
  generatePerformanceReport: (report: {
    url: string;
    metrics: Array<{
      name: string;
      value: number;
      unit: string;
      threshold: number;
      status: 'good' | 'needs-improvement' | 'poor';
    }>;
    recommendations: string[];
  }) => {
    return {
      url: report.url,
      metrics: report.metrics,
      recommendations: report.recommendations,
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// Documentation utilities
export const DOC_UTILS = {
  // Generate table of contents
  generateTableOfContents: (sections: Array<{
    title: string;
    level: number;
    id: string;
  }>) => {
    return {
      sections: sections.map(section => ({
        title: section.title,
        level: section.level,
        id: section.id,
        anchor: `#${section.id}`,
      })),
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate search index
  generateSearchIndex: (content: Array<{
    title: string;
    content: string;
    url: string;
    tags: string[];
  }>) => {
    return {
      content: content.map(item => ({
        title: item.title,
        content: item.content,
        url: item.url,
        tags: item.tags,
        searchableText: `${item.title} ${item.content} ${item.tags.join(' ')}`.toLowerCase(),
      })),
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate changelog
  generateChangelog: (versions: Array<{
    version: string;
    date: string;
    changes: Array<{
      type: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed' | 'security';
      description: string;
    }>;
  }>) => {
    return {
      versions: versions.map(version => ({
        version: version.version,
        date: version.date,
        changes: version.changes.map(change => ({
          type: change.type,
          description: change.description,
          icon: {
            added: '➕',
            changed: '🔄',
            deprecated: '⚠️',
            removed: '❌',
            fixed: '🐛',
            security: '🔒',
          }[change.type],
        })),
      })),
      generatedAt: new Date().toISOString(),
    };
  },
  
  // Generate API reference
  generateAPIReference: (apis: Array<{
    name: string;
    description: string;
    parameters: Array<{
      name: string;
      type: string;
      required: boolean;
      description: string;
    }>;
    returns: {
      type: string;
      description: string;
    };
    examples: Array<{
      title: string;
      code: string;
    }>;
  }>) => {
    return {
      apis: apis.map(api => ({
        name: api.name,
        description: api.description,
        parameters: api.parameters,
        returns: api.returns,
        examples: api.examples,
        signature: `${api.name}(${api.parameters.map(p => `${p.name}: ${p.type}`).join(', ')}): ${api.returns.type}`,
      })),
      generatedAt: new Date().toISOString(),
    };
  },
} as const;

// Export all documentation utilities
export default {
  COMPONENT_DOCS,
  API_DOCS,
  DESIGN_DOCS,
  ACCESSIBILITY_DOCS,
  TESTING_DOCS,
  PERFORMANCE_DOCS,
  DOC_UTILS,
};
