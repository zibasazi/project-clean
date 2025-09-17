// Advanced Performance Testing System - Core Web Vitals & Optimization
export interface PerformanceMetric {
  id: string;
  name: string;
  description: string;
  category: 'loading' | 'interactivity' | 'visual-stability' | 'user-experience';
  measurement: string;
  target: number;
  current: number;
  unit: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  impact: number; // 1-10 scale
}

export interface PerformanceTest {
  id: string;
  name: string;
  description: string;
  type: 'automated' | 'manual' | 'synthetic' | 'real-user';
  metrics: string[];
  tools: string[];
  frequency: 'continuous' | 'daily' | 'weekly' | 'monthly';
  duration: string;
}

export interface PerformanceIssue {
  id: string;
  metricId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  page: string;
  currentValue: number;
  targetValue: number;
  impact: string;
  solution: string;
  status: 'open' | 'in-progress' | 'resolved' | 'false-positive';
  createdAt: Date;
  updatedAt: Date;
}

// Core Web Vitals Metrics
export const PERFORMANCE_METRICS: Record<string, PerformanceMetric> = {
  'first-contentful-paint': {
    id: 'first-contentful-paint',
    name: 'First Contentful Paint (FCP)',
    description: 'Time to first contentful paint',
    category: 'loading',
    measurement: 'Time from navigation to first contentful paint',
    target: 1.8,
    current: 2.3,
    unit: 'seconds',
    priority: 'high',
    impact: 8
  },
  'largest-contentful-paint': {
    id: 'largest-contentful-paint',
    name: 'Largest Contentful Paint (LCP)',
    description: 'Time to largest contentful paint',
    category: 'loading',
    measurement: 'Time from navigation to largest contentful paint',
    target: 2.5,
    current: 3.2,
    unit: 'seconds',
    priority: 'critical',
    impact: 9
  },
  'first-input-delay': {
    id: 'first-input-delay',
    name: 'First Input Delay (FID)',
    description: 'Time from first user interaction to browser response',
    category: 'interactivity',
    measurement: 'Time from first user interaction to browser response',
    target: 100,
    current: 150,
    unit: 'milliseconds',
    priority: 'critical',
    impact: 9
  },
  'cumulative-layout-shift': {
    id: 'cumulative-layout-shift',
    name: 'Cumulative Layout Shift (CLS)',
    description: 'Visual stability of the page',
    category: 'visual-stability',
    measurement: 'Sum of all layout shift scores',
    target: 0.1,
    current: 0.15,
    unit: 'score',
    priority: 'high',
    impact: 8
  },
  'time-to-interactive': {
    id: 'time-to-interactive',
    name: 'Time to Interactive (TTI)',
    description: 'Time until page is fully interactive',
    category: 'interactivity',
    measurement: 'Time from navigation to interactive state',
    target: 3.8,
    current: 4.5,
    unit: 'seconds',
    priority: 'high',
    impact: 7
  },
  'total-blocking-time': {
    id: 'total-blocking-time',
    name: 'Total Blocking Time (TBT)',
    description: 'Total time between FCP and TTI',
    category: 'interactivity',
    measurement: 'Sum of all blocking time between FCP and TTI',
    target: 200,
    current: 300,
    unit: 'milliseconds',
    priority: 'high',
    impact: 7
  },
  'speed-index': {
    id: 'speed-index',
    name: 'Speed Index',
    description: 'Time to visually complete page load',
    category: 'loading',
    measurement: 'Time to visually complete page load',
    target: 3.4,
    current: 4.1,
    unit: 'seconds',
    priority: 'medium',
    impact: 6
  },
  'first-meaningful-paint': {
    id: 'first-meaningful-paint',
    name: 'First Meaningful Paint (FMP)',
    description: 'Time to first meaningful paint',
    category: 'loading',
    measurement: 'Time from navigation to first meaningful paint',
    target: 2.0,
    current: 2.5,
    unit: 'seconds',
    priority: 'medium',
    impact: 6
  }
};

// Performance Tests
export const PERFORMANCE_TESTS: Record<string, PerformanceTest> = {
  'lighthouse-audit': {
    id: 'lighthouse-audit',
    name: 'Lighthouse Performance Audit',
    description: 'Comprehensive performance audit using Lighthouse',
    type: 'automated',
    metrics: ['first-contentful-paint', 'largest-contentful-paint', 'first-input-delay', 'cumulative-layout-shift'],
    tools: ['Lighthouse', 'Chrome DevTools', 'PageSpeed Insights'],
    frequency: 'continuous',
    duration: '2 minutes'
  },
  'webpagetest': {
    id: 'webpagetest',
    name: 'WebPageTest Analysis',
    description: 'Detailed performance analysis using WebPageTest',
    type: 'synthetic',
    metrics: ['first-contentful-paint', 'speed-index', 'time-to-interactive', 'total-blocking-time'],
    tools: ['WebPageTest', 'GTmetrix', 'Pingdom'],
    frequency: 'weekly',
    duration: '5 minutes'
  },
  'real-user-monitoring': {
    id: 'real-user-monitoring',
    name: 'Real User Monitoring (RUM)',
    description: 'Performance monitoring from real users',
    type: 'real-user',
    metrics: ['largest-contentful-paint', 'first-input-delay', 'cumulative-layout-shift'],
    tools: ['Google Analytics', 'New Relic', 'DataDog', 'Sentry'],
    frequency: 'continuous',
    duration: '24/7'
  },
  'core-web-vitals': {
    id: 'core-web-vitals',
    name: 'Core Web Vitals Test',
    description: 'Focused testing on Core Web Vitals metrics',
    type: 'automated',
    metrics: ['largest-contentful-paint', 'first-input-delay', 'cumulative-layout-shift'],
    tools: ['Chrome DevTools', 'Lighthouse', 'Web Vitals Extension'],
    frequency: 'daily',
    duration: '1 minute'
  }
};

// Performance Testing Manager
export class PerformanceTestingManager {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private tests: Map<string, PerformanceTest> = new Map();
  private issues: Map<string, PerformanceIssue> = new Map();

  constructor() {
    this.initializeMetrics();
    this.initializeTests();
  }

  private initializeMetrics(): void {
    Object.entries(PERFORMANCE_METRICS).forEach(([key, metric]) => {
      this.metrics.set(key, metric);
    });
  }

  private initializeTests(): void {
    Object.entries(PERFORMANCE_TESTS).forEach(([key, test]) => {
      this.tests.set(key, test);
    });
  }

  // Get metric
  getMetric(id: string): PerformanceMetric | undefined {
    return this.metrics.get(id);
  }

  // Get all metrics
  getAllMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  // Get metrics by category
  getMetricsByCategory(category: string): PerformanceMetric[] {
    return Array.from(this.metrics.values()).filter(metric => 
      metric.category === category
    );
  }

  // Get metrics by priority
  getMetricsByPriority(priority: string): PerformanceMetric[] {
    return Array.from(this.metrics.values()).filter(metric => 
      metric.priority === priority
    );
  }

  // Get test
  getTest(id: string): PerformanceTest | undefined {
    return this.tests.get(id);
  }

  // Get all tests
  getAllTests(): PerformanceTest[] {
    return Array.from(this.tests.values());
  }

  // Add issue
  addIssue(issue: PerformanceIssue): void {
    this.issues.set(issue.id, issue);
  }

  // Get issues by severity
  getIssuesBySeverity(severity: string): PerformanceIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.severity === severity
    );
  }

  // Calculate performance score
  calculatePerformanceScore(): number {
    const metrics = Array.from(this.metrics.values());
    const totalWeight = metrics.reduce((sum, metric) => sum + metric.impact, 0);
    
    const weightedScore = metrics.reduce((sum, metric) => {
      const normalizedScore = Math.max(0, (metric.target - metric.current) / metric.target * 100);
      return sum + (normalizedScore * metric.impact);
    }, 0);
    
    return Math.round(weightedScore / totalWeight);
  }

  // Calculate Core Web Vitals score
  calculateCoreWebVitalsScore(): number {
    const coreMetrics = ['largest-contentful-paint', 'first-input-delay', 'cumulative-layout-shift'];
    const coreIssues = Array.from(this.issues.values()).filter(issue => 
      coreMetrics.includes(issue.metricId) && issue.status !== 'resolved'
    );
    
    const totalCoreMetrics = coreMetrics.length;
    const compliantCoreMetrics = totalCoreMetrics - coreIssues.length;
    
    return Math.round((compliantCoreMetrics / totalCoreMetrics) * 100);
  }

  // Generate performance report
  generatePerformanceReport(): object {
    const metrics = Array.from(this.metrics.values());
    const issues = Array.from(this.issues.values());
    
    const report = {
      overallScore: this.calculatePerformanceScore(),
      coreWebVitalsScore: this.calculateCoreWebVitalsScore(),
      totalMetrics: metrics.length,
      totalIssues: issues.length,
      metricsByCategory: {
        loading: metrics.filter(m => m.category === 'loading').length,
        interactivity: metrics.filter(m => m.category === 'interactivity').length,
        visualStability: metrics.filter(m => m.category === 'visual-stability').length,
        userExperience: metrics.filter(m => m.category === 'user-experience').length
      },
      issuesBySeverity: {
        critical: issues.filter(i => i.severity === 'critical').length,
        high: issues.filter(i => i.severity === 'high').length,
        medium: issues.filter(i => i.severity === 'medium').length,
        low: issues.filter(i => i.severity === 'low').length
      },
      recommendations: this.generatePerformanceRecommendations(issues)
    };

    return report;
  }

  // Generate performance recommendations
  private generatePerformanceRecommendations(issues: PerformanceIssue[]): string[] {
    const recommendations: string[] = [];
    
    const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved');
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical performance issues immediately`);
    }

    const lcpIssues = issues.filter(i => i.metricId === 'largest-contentful-paint' && i.status !== 'resolved');
    if (lcpIssues.length > 0) {
      recommendations.push('Optimize Largest Contentful Paint - focus on image optimization and critical resources');
    }

    const fidIssues = issues.filter(i => i.metricId === 'first-input-delay' && i.status !== 'resolved');
    if (fidIssues.length > 0) {
      recommendations.push('Reduce First Input Delay - minimize JavaScript execution time');
    }

    const clsIssues = issues.filter(i => i.metricId === 'cumulative-layout-shift' && i.status !== 'resolved');
    if (clsIssues.length > 0) {
      recommendations.push('Improve Cumulative Layout Shift - reserve space for dynamic content');
    }

    recommendations.push('Implement continuous performance monitoring');
    recommendations.push('Use performance budgets to prevent regressions');
    recommendations.push('Optimize images and assets for faster loading');

    return recommendations;
  }

  // Get performance recommendations
  getPerformanceRecommendations(): string[] {
    const recommendations: string[] = [];
    const metrics = Array.from(this.metrics.values());
    const issues = Array.from(this.issues.values());

    // Check for critical metrics
    const criticalMetrics = metrics.filter(m => m.priority === 'critical' && m.current > m.target);
    if (criticalMetrics.length > 0) {
      recommendations.push(`Optimize ${criticalMetrics.length} critical performance metrics`);
    }

    // Check for Core Web Vitals
    const coreWebVitalsScore = this.calculateCoreWebVitalsScore();
    if (coreWebVitalsScore < 80) {
      recommendations.push('Improve Core Web Vitals - current score is below 80%');
    }

    // Check for loading performance
    const loadingIssues = issues.filter(i => 
      metrics.find(m => m.id === i.metricId)?.category === 'loading' && i.status !== 'resolved'
    );
    if (loadingIssues.length > 0) {
      recommendations.push(`Optimize loading performance - ${loadingIssues.length} issues found`);
    }

    return recommendations;
  }
}

// Export performance testing manager
export const performanceTesting = new PerformanceTestingManager();
