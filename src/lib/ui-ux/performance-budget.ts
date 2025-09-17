// Advanced Performance Budget System - Resource Management & Optimization
export interface PerformanceBudget {
  id: string;
  name: string;
  category: 'loading' | 'interactivity' | 'visual-stability' | 'resource' | 'network';
  metric: string;
  target: number;
  warning: number;
  critical: number;
  unit: string;
  description: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  priority: number; // 1-10 scale
}

export interface ResourceBudget {
  id: string;
  name: string;
  type: 'javascript' | 'css' | 'images' | 'fonts' | 'html' | 'other';
  target: number;
  warning: number;
  critical: number;
  unit: 'kb' | 'mb' | 'bytes';
  description: string;
  optimization: string[];
}

export interface BudgetViolation {
  id: string;
  budgetId: string;
  severity: 'warning' | 'critical';
  currentValue: number;
  targetValue: number;
  difference: number;
  percentage: number;
  page: string;
  component: string;
  recommendation: string;
  createdAt: Date;
}

// Performance Budgets
export const PERFORMANCE_BUDGETS: Record<string, PerformanceBudget> = {
  'first-contentful-paint': {
    id: 'first-contentful-paint',
    name: 'First Contentful Paint (FCP)',
    category: 'loading',
    metric: 'FCP',
    target: 1.8,
    warning: 2.0,
    critical: 2.5,
    unit: 'seconds',
    description: 'Time to first contentful paint',
    impact: 'high',
    priority: 8
  },
  'largest-contentful-paint': {
    id: 'largest-contentful-paint',
    name: 'Largest Contentful Paint (LCP)',
    category: 'loading',
    metric: 'LCP',
    target: 2.5,
    warning: 3.0,
    critical: 4.0,
    unit: 'seconds',
    description: 'Time to largest contentful paint',
    impact: 'critical',
    priority: 10
  },
  'first-input-delay': {
    id: 'first-input-delay',
    name: 'First Input Delay (FID)',
    category: 'interactivity',
    metric: 'FID',
    target: 100,
    warning: 200,
    critical: 300,
    unit: 'milliseconds',
    description: 'Time from first user interaction to browser response',
    impact: 'critical',
    priority: 10
  },
  'cumulative-layout-shift': {
    id: 'cumulative-layout-shift',
    name: 'Cumulative Layout Shift (CLS)',
    category: 'visual-stability',
    metric: 'CLS',
    target: 0.1,
    warning: 0.15,
    critical: 0.25,
    unit: 'score',
    description: 'Visual stability of the page',
    impact: 'high',
    priority: 8
  },
  'time-to-interactive': {
    id: 'time-to-interactive',
    name: 'Time to Interactive (TTI)',
    category: 'interactivity',
    metric: 'TTI',
    target: 3.8,
    warning: 4.5,
    critical: 6.0,
    unit: 'seconds',
    description: 'Time until page is fully interactive',
    impact: 'high',
    priority: 8
  },
  'total-blocking-time': {
    id: 'total-blocking-time',
    name: 'Total Blocking Time (TBT)',
    category: 'interactivity',
    metric: 'TBT',
    target: 200,
    warning: 300,
    critical: 500,
    unit: 'milliseconds',
    description: 'Total time between FCP and TTI',
    impact: 'high',
    priority: 7
  },
  'speed-index': {
    id: 'speed-index',
    name: 'Speed Index',
    category: 'loading',
    metric: 'SI',
    target: 3.4,
    warning: 4.0,
    critical: 5.0,
    unit: 'seconds',
    description: 'Time to visually complete page load',
    impact: 'medium',
    priority: 6
  },
  'first-meaningful-paint': {
    id: 'first-meaningful-paint',
    name: 'First Meaningful Paint (FMP)',
    category: 'loading',
    metric: 'FMP',
    target: 2.0,
    warning: 2.5,
    critical: 3.0,
    unit: 'seconds',
    description: 'Time to first meaningful paint',
    impact: 'medium',
    priority: 6
  }
};

// Resource Budgets
export const RESOURCE_BUDGETS: Record<string, ResourceBudget> = {
  'javascript-budget': {
    id: 'javascript-budget',
    name: 'JavaScript Budget',
    type: 'javascript',
    target: 250,
    warning: 300,
    critical: 400,
    unit: 'kb',
    description: 'Total JavaScript bundle size',
    optimization: [
      'Code splitting',
      'Tree shaking',
      'Minification',
      'Compression',
      'Lazy loading'
    ]
  },
  'css-budget': {
    id: 'css-budget',
    name: 'CSS Budget',
    type: 'css',
    target: 50,
    warning: 75,
    critical: 100,
    unit: 'kb',
    description: 'Total CSS bundle size',
    optimization: [
      'CSS purging',
      'Critical CSS',
      'Minification',
      'Compression',
      'Unused CSS removal'
    ]
  },
  'images-budget': {
    id: 'images-budget',
    name: 'Images Budget',
    type: 'images',
    target: 500,
    warning: 750,
    critical: 1000,
    unit: 'kb',
    description: 'Total images size',
    optimization: [
      'Image optimization',
      'WebP format',
      'Lazy loading',
      'Responsive images',
      'Compression'
    ]
  },
  'fonts-budget': {
    id: 'fonts-budget',
    name: 'Fonts Budget',
    type: 'fonts',
    target: 100,
    warning: 150,
    critical: 200,
    unit: 'kb',
    description: 'Total fonts size',
    optimization: [
      'Font subsetting',
      'WOFF2 format',
      'Font display swap',
      'Preloading',
      'System fonts fallback'
    ]
  },
  'html-budget': {
    id: 'html-budget',
    name: 'HTML Budget',
    type: 'html',
    target: 50,
    warning: 75,
    critical: 100,
    unit: 'kb',
    description: 'Total HTML size',
    optimization: [
      'HTML minification',
      'Compression',
      'Critical HTML',
      'Server-side rendering',
      'CDN optimization'
    ]
  },
  'total-budget': {
    id: 'total-budget',
    name: 'Total Page Budget',
    type: 'other',
    target: 1000,
    warning: 1500,
    critical: 2000,
    unit: 'kb',
    description: 'Total page size',
    optimization: [
      'Overall optimization',
      'Resource prioritization',
      'Critical path optimization',
      'Caching strategies',
      'CDN implementation'
    ]
  }
};

// Performance Budget Manager
export class PerformanceBudgetManager {
  private budgets: Map<string, PerformanceBudget> = new Map();
  private resourceBudgets: Map<string, ResourceBudget> = new Map();
  private violations: Map<string, BudgetViolation> = new Map();

  constructor() {
    this.initializeBudgets();
    this.initializeResourceBudgets();
  }

  private initializeBudgets(): void {
    Object.entries(PERFORMANCE_BUDGETS).forEach(([key, budget]) => {
      this.budgets.set(key, budget);
    });
  }

  private initializeResourceBudgets(): void {
    Object.entries(RESOURCE_BUDGETS).forEach(([key, budget]) => {
      this.resourceBudgets.set(key, budget);
    });
  }

  // Get budget
  getBudget(id: string): PerformanceBudget | undefined {
    return this.budgets.get(id);
  }

  // Get all budgets
  getAllBudgets(): PerformanceBudget[] {
    return Array.from(this.budgets.values());
  }

  // Get budgets by category
  getBudgetsByCategory(category: string): PerformanceBudget[] {
    return Array.from(this.budgets.values()).filter(budget => 
      budget.category === category
    );
  }

  // Get budgets by priority
  getBudgetsByPriority(priority: number): PerformanceBudget[] {
    return Array.from(this.budgets.values()).filter(budget => 
      budget.priority >= priority
    );
  }

  // Get resource budget
  getResourceBudget(id: string): ResourceBudget | undefined {
    return this.resourceBudgets.get(id);
  }

  // Get all resource budgets
  getAllResourceBudgets(): ResourceBudget[] {
    return Array.from(this.resourceBudgets.values());
  }

  // Get resource budgets by type
  getResourceBudgetsByType(type: string): ResourceBudget[] {
    return Array.from(this.resourceBudgets.values()).filter(budget => 
      budget.type === type
    );
  }

  // Check budget violation
  checkBudgetViolation(budgetId: string, currentValue: number, page: string, component: string): BudgetViolation | null {
    const budget = this.budgets.get(budgetId);
    if (!budget) return null;

    let severity: 'warning' | 'critical' | null = null;
    let targetValue = budget.target;

    if (currentValue > budget.critical) {
      severity = 'critical';
      targetValue = budget.critical;
    } else if (currentValue > budget.warning) {
      severity = 'warning';
      targetValue = budget.warning;
    }

    if (!severity) return null;

    const difference = currentValue - targetValue;
    const percentage = Math.round((difference / targetValue) * 100);

    const violation: BudgetViolation = {
      id: `violation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      budgetId,
      severity,
      currentValue,
      targetValue,
      difference,
      percentage,
      page,
      component,
      recommendation: this.generateRecommendation(budget, currentValue, severity),
      createdAt: new Date()
    };

    this.violations.set(violation.id, violation);
    return violation;
  }

  // Generate recommendation
  private generateRecommendation(budget: PerformanceBudget, currentValue: number, severity: 'warning' | 'critical'): string {
    const category = budget.category;
    const metric = budget.metric;
    const difference = currentValue - budget.target;

    switch (category) {
      case 'loading':
        if (metric === 'FCP' || metric === 'LCP') {
          return `Optimize ${metric} by ${difference.toFixed(2)}${budget.unit}. Focus on critical resources, image optimization, and server response time.`;
        }
        if (metric === 'SI' || metric === 'FMP') {
          return `Improve ${metric} by ${difference.toFixed(2)}${budget.unit}. Optimize above-the-fold content and critical rendering path.`;
        }
        break;
      case 'interactivity':
        if (metric === 'FID' || metric === 'TBT') {
          return `Reduce ${metric} by ${difference.toFixed(2)}${budget.unit}. Minimize JavaScript execution time and optimize main thread.`;
        }
        if (metric === 'TTI') {
          return `Improve ${metric} by ${difference.toFixed(2)}${budget.unit}. Optimize JavaScript loading and execution.`;
        }
        break;
      case 'visual-stability':
        if (metric === 'CLS') {
          return `Reduce ${metric} by ${difference.toFixed(2)}${budget.unit}. Reserve space for dynamic content and optimize layout shifts.`;
        }
        break;
    }

    return `Optimize ${metric} to meet performance budget. Current: ${currentValue}${budget.unit}, Target: ${budget.target}${budget.unit}.`;
  }

  // Add violation
  addViolation(violation: BudgetViolation): void {
    this.violations.set(violation.id, violation);
  }

  // Get violations by severity
  getViolationsBySeverity(severity: string): BudgetViolation[] {
    return Array.from(this.violations.values()).filter(violation => 
      violation.severity === severity
    );
  }

  // Get violations by budget
  getViolationsByBudget(budgetId: string): BudgetViolation[] {
    return Array.from(this.violations.values()).filter(violation => 
      violation.budgetId === budgetId
    );
  }

  // Calculate budget compliance score
  calculateBudgetComplianceScore(): number {
    const budgets = Array.from(this.budgets.values());
    const totalBudgets = budgets.length;
    
    if (totalBudgets === 0) return 100;

    const violatedBudgets = budgets.filter(budget => {
      const budgetViolations = Array.from(this.violations.values()).filter(violation => 
        violation.budgetId === budget.id
      );
      return budgetViolations.length > 0;
    });

    const compliantBudgets = totalBudgets - violatedBudgets.length;
    return Math.round((compliantBudgets / totalBudgets) * 100);
  }

  // Generate budget report
  generateBudgetReport(): object {
    const budgets = Array.from(this.budgets.values());
    const resourceBudgets = Array.from(this.resourceBudgets.values());
    const violations = Array.from(this.violations.values());
    
    const report = {
      complianceScore: this.calculateBudgetComplianceScore(),
      totalBudgets: budgets.length,
      totalResourceBudgets: resourceBudgets.length,
      totalViolations: violations.length,
      violationsBySeverity: {
        critical: violations.filter(v => v.severity === 'critical').length,
        warning: violations.filter(v => v.severity === 'warning').length
      },
      budgetsByCategory: {
        loading: budgets.filter(b => b.category === 'loading').length,
        interactivity: budgets.filter(b => b.category === 'interactivity').length,
        visualStability: budgets.filter(b => b.category === 'visual-stability').length,
        resource: budgets.filter(b => b.category === 'resource').length,
        network: budgets.filter(b => b.category === 'network').length
      },
      resourceBudgetsByType: {
        javascript: resourceBudgets.filter(b => b.type === 'javascript').length,
        css: resourceBudgets.filter(b => b.type === 'css').length,
        images: resourceBudgets.filter(b => b.type === 'images').length,
        fonts: resourceBudgets.filter(b => b.type === 'fonts').length,
        html: resourceBudgets.filter(b => b.type === 'html').length,
        other: resourceBudgets.filter(b => b.type === 'other').length
      },
      recommendations: this.generateBudgetRecommendations(violations)
    };

    return report;
  }

  // Generate budget recommendations
  private generateBudgetRecommendations(violations: BudgetViolation[]): string[] {
    const recommendations: string[] = [];
    
    const criticalViolations = violations.filter(v => v.severity === 'critical');
    if (criticalViolations.length > 0) {
      recommendations.push(`Address ${criticalViolations.length} critical budget violations immediately`);
    }

    const warningViolations = violations.filter(v => v.severity === 'warning');
    if (warningViolations.length > 0) {
      recommendations.push(`Monitor ${warningViolations.length} warning-level budget violations`);
    }

    const loadingViolations = violations.filter(v => {
      const budget = this.budgets.get(v.budgetId);
      return budget?.category === 'loading';
    });
    if (loadingViolations.length > 0) {
      recommendations.push(`Optimize loading performance - ${loadingViolations.length} violations found`);
    }

    const interactivityViolations = violations.filter(v => {
      const budget = this.budgets.get(v.budgetId);
      return budget?.category === 'interactivity';
    });
    if (interactivityViolations.length > 0) {
      recommendations.push(`Improve interactivity - ${interactivityViolations.length} violations found`);
    }

    recommendations.push('Implement continuous budget monitoring');
    recommendations.push('Set up automated budget alerts');
    recommendations.push('Regular budget review and optimization');

    return recommendations;
  }

  // Get budget recommendations
  getBudgetRecommendations(): string[] {
    const recommendations: string[] = [];
    const violations = Array.from(this.violations.values());

    // Check for critical violations
    const criticalViolations = violations.filter(v => v.severity === 'critical');
    if (criticalViolations.length > 0) {
      recommendations.push(`Fix ${criticalViolations.length} critical budget violations`);
    }

    // Check for compliance score
    const complianceScore = this.calculateBudgetComplianceScore();
    if (complianceScore < 80) {
      recommendations.push(`Improve budget compliance - current score: ${complianceScore}%`);
    }

    // Check for resource budgets
    const resourceViolations = violations.filter(v => {
      const budget = this.budgets.get(v.budgetId);
      return budget?.category === 'resource';
    });
    if (resourceViolations.length > 0) {
      recommendations.push(`Optimize resource usage - ${resourceViolations.length} violations found`);
    }

    return recommendations;
  }
}

// Export performance budget manager
export const performanceBudget = new PerformanceBudgetManager();
