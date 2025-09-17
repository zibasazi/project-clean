// Advanced Performance Monitoring System - Core Web Vitals & UX Metrics
export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  rating: 'good' | 'needs-improvement' | 'poor';
  threshold: {
    good: number;
    poor: number;
  };
  description: string;
  impact: 'high' | 'medium' | 'low';
}

export interface PerformanceReport {
  timestamp: Date;
  url: string;
  metrics: PerformanceMetric[];
  overallScore: number;
  recommendations: string[];
  userAgent: string;
  connectionType?: string;
  deviceMemory?: number;
}

// Core Web Vitals Thresholds
export const CORE_WEB_VITALS = {
  LCP: {
    name: 'Largest Contentful Paint',
    unit: 's',
    thresholds: { good: 2.5, poor: 4.0 },
    description: 'Time to render the largest content element'
  },
  FID: {
    name: 'First Input Delay',
    unit: 'ms',
    thresholds: { good: 100, poor: 300 },
    description: 'Time from first user interaction to browser response'
  },
  CLS: {
    name: 'Cumulative Layout Shift',
    unit: 'score',
    thresholds: { good: 0.1, poor: 0.25 },
    description: 'Visual stability of the page'
  },
  FCP: {
    name: 'First Contentful Paint',
    unit: 's',
    thresholds: { good: 1.8, poor: 3.0 },
    description: 'Time to first content render'
  },
  TTFB: {
    name: 'Time to First Byte',
    unit: 'ms',
    thresholds: { good: 600, poor: 1500 },
    description: 'Time to receive first byte from server'
  }
};

// Performance System Class
export class PerformanceSystem {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private observers: Map<string, PerformanceObserver> = new Map();
  private reports: PerformanceReport[] = [];
  private isMonitoring = false;

  constructor() {
    this.initializeMetrics();
  }

  // Initialize performance metrics
  private initializeMetrics(): void {
    // Initialize Core Web Vitals
    Object.entries(CORE_WEB_VITALS).forEach(([key, config]) => {
      this.metrics.set(key, {
        name: config.name,
        value: 0,
        unit: config.unit,
        rating: 'good',
        threshold: config.thresholds,
        description: config.description,
        impact: 'high'
      });
    });

    // Initialize additional metrics
    this.metrics.set('TBT', {
      name: 'Total Blocking Time',
      value: 0,
      unit: 'ms',
      rating: 'good',
      threshold: { good: 200, poor: 600 },
      description: 'Total time when main thread was blocked',
      impact: 'high'
    });

    this.metrics.set('SI', {
      name: 'Speed Index',
      value: 0,
      unit: 's',
      rating: 'good',
      threshold: { good: 3.4, poor: 5.8 },
      description: 'Time to visually complete page load',
      impact: 'medium'
    });

    this.metrics.set('LCP', {
      name: 'Largest Contentful Paint',
      value: 0,
      unit: 's',
      rating: 'good',
      threshold: { good: 2.5, poor: 4.0 },
      description: 'Time to render the largest content element',
      impact: 'high'
    });
  }

  // Start performance monitoring
  startMonitoring(): void {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.setupObservers();
    this.measureInitialMetrics();
  }

  // Stop performance monitoring
  stopMonitoring(): void {
    this.isMonitoring = false;
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
  }

  // Setup performance observers
  private setupObservers(): void {
    // LCP Observer
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as PerformanceEntry;
          this.updateMetric('LCP', lastEntry.startTime / 1000);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.set('LCP', lcpObserver);
      } catch (e) {
        console.warn('LCP observer not supported');
      }

      // FID Observer
      try {
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            this.updateMetric('FID', entry.processingStart - entry.startTime);
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.set('FID', fidObserver);
      } catch (e) {
        console.warn('FID observer not supported');
      }

      // CLS Observer
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
              this.updateMetric('CLS', clsValue);
            }
          });
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.set('CLS', clsObserver);
      } catch (e) {
        console.warn('CLS observer not supported');
      }

      // Navigation Observer
      try {
        const navObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            this.updateMetric('FCP', entry.firstContentfulPaint / 1000);
            this.updateMetric('TTFB', entry.responseStart - entry.requestStart);
            this.updateMetric('TBT', entry.totalBlockingTime);
            this.updateMetric('SI', entry.speedIndex / 1000);
          });
        });
        navObserver.observe({ entryTypes: ['navigation'] });
        this.observers.set('navigation', navObserver);
      } catch (e) {
        console.warn('Navigation observer not supported');
      }
    }
  }

  // Measure initial metrics
  private measureInitialMetrics(): void {
    // Measure FCP using paint timing
    if ('performance' in window) {
      const paintEntries = performance.getEntriesByType('paint');
      paintEntries.forEach((entry) => {
        if (entry.name === 'first-contentful-paint') {
          this.updateMetric('FCP', entry.startTime / 1000);
        }
      });
    }
  }

  // Update metric value and rating
  private updateMetric(name: string, value: number): void {
    const metric = this.metrics.get(name);
    if (!metric) return;

    metric.value = value;
    
    // Determine rating based on thresholds
    if (value <= metric.threshold.good) {
      metric.rating = 'good';
    } else if (value <= metric.threshold.poor) {
      metric.rating = 'needs-improvement';
    } else {
      metric.rating = 'poor';
    }

    this.metrics.set(name, metric);
  }

  // Get current metrics
  getMetrics(): Map<string, PerformanceMetric> {
    return new Map(this.metrics);
  }

  // Get metric by name
  getMetric(name: string): PerformanceMetric | undefined {
    return this.metrics.get(name);
  }

  // Calculate overall performance score
  getOverallScore(): number {
    const metrics = Array.from(this.metrics.values());
    if (metrics.length === 0) return 0;

    const scores = metrics.map(metric => {
      switch (metric.rating) {
        case 'good': return 100;
        case 'needs-improvement': return 50;
        case 'poor': return 0;
        default: return 0;
      }
    });

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  // Generate performance report
  generateReport(): PerformanceReport {
    const metrics = Array.from(this.metrics.values());
    const recommendations = this.generateRecommendations();
    
    const report: PerformanceReport = {
      timestamp: new Date(),
      url: window.location.href,
      metrics,
      overallScore: this.getOverallScore(),
      recommendations,
      userAgent: navigator.userAgent,
      connectionType: this.getConnectionType(),
      deviceMemory: this.getDeviceMemory()
    };

    this.reports.push(report);
    return report;
  }

  // Generate performance recommendations
  private generateRecommendations(): string[] {
    const recommendations: string[] = [];
    const metrics = Array.from(this.metrics.values());

    metrics.forEach(metric => {
      if (metric.rating === 'poor') {
        switch (metric.name) {
          case 'Largest Contentful Paint':
            recommendations.push('Optimize images and reduce server response time');
            break;
          case 'First Input Delay':
            recommendations.push('Reduce JavaScript execution time and optimize third-party scripts');
            break;
          case 'Cumulative Layout Shift':
            recommendations.push('Add size attributes to images and avoid inserting content above existing content');
            break;
          case 'First Contentful Paint':
            recommendations.push('Optimize critical rendering path and reduce render-blocking resources');
            break;
          case 'Time to First Byte':
            recommendations.push('Improve server response time and use CDN');
            break;
          case 'Total Blocking Time':
            recommendations.push('Reduce JavaScript execution time and code splitting');
            break;
          case 'Speed Index':
            recommendations.push('Optimize above-the-fold content and reduce render-blocking resources');
            break;
        }
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  // Get connection type
  private getConnectionType(): string | undefined {
    const connection = (navigator as any).connection;
    return connection?.effectiveType || connection?.type;
  }

  // Get device memory
  private getDeviceMemory(): number | undefined {
    return (navigator as any).deviceMemory;
  }

  // Get performance reports
  getReports(): PerformanceReport[] {
    return [...this.reports];
  }

  // Get latest report
  getLatestReport(): PerformanceReport | undefined {
    return this.reports[this.reports.length - 1];
  }

  // Clear reports
  clearReports(): void {
    this.reports = [];
  }

  // Export performance data
  exportData(): string {
    return JSON.stringify({
      metrics: Array.from(this.metrics.entries()),
      reports: this.reports,
      timestamp: new Date().toISOString()
    }, null, 2);
  }

  // Import performance data
  importData(data: string): void {
    try {
      const parsed = JSON.parse(data);
      if (parsed.metrics) {
        this.metrics = new Map(parsed.metrics);
      }
      if (parsed.reports) {
        this.reports = parsed.reports;
      }
    } catch (e) {
      console.error('Failed to import performance data:', e);
    }
  }

  // Monitor specific element performance
  measureElement(element: HTMLElement, name: string): void {
    const startTime = performance.now();
    
    // Wait for element to be rendered
    requestAnimationFrame(() => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      this.metrics.set(name, {
        name: `Element ${name}`,
        value: duration,
        unit: 'ms',
        rating: duration < 16 ? 'good' : duration < 50 ? 'needs-improvement' : 'poor',
        threshold: { good: 16, poor: 50 },
        description: `Render time for element ${name}`,
        impact: 'medium'
      });
    });
  }

  // Monitor resource loading performance
  measureResource(url: string, startTime: number, endTime: number): void {
    const duration = endTime - startTime;
    const name = `Resource ${url}`;
    
    this.metrics.set(name, {
      name: `Resource ${url}`,
      value: duration,
      unit: 'ms',
      rating: duration < 1000 ? 'good' : duration < 3000 ? 'needs-improvement' : 'poor',
      threshold: { good: 1000, poor: 3000 },
      description: `Load time for resource ${url}`,
      impact: 'medium'
    });
  }

  // Get performance budget
  getPerformanceBudget(): Record<string, number> {
    return {
      'LCP': 2.5,
      'FID': 100,
      'CLS': 0.1,
      'FCP': 1.8,
      'TTFB': 600,
      'TBT': 200,
      'SI': 3.4
    };
  }

  // Check if performance budget is exceeded
  isBudgetExceeded(): boolean {
    const budget = this.getPerformanceBudget();
    
    for (const [metricName, threshold] of Object.entries(budget)) {
      const metric = this.metrics.get(metricName);
      if (metric && metric.value > threshold) {
        return true;
      }
    }
    
    return false;
  }

  // Get performance insights
  getInsights(): string[] {
    const insights: string[] = [];
    const metrics = Array.from(this.metrics.values());
    
    // Analyze metrics for insights
    const poorMetrics = metrics.filter(m => m.rating === 'poor');
    const goodMetrics = metrics.filter(m => m.rating === 'good');
    
    if (poorMetrics.length > 0) {
      insights.push(`Performance issues detected: ${poorMetrics.map(m => m.name).join(', ')}`);
    }
    
    if (goodMetrics.length === metrics.length) {
      insights.push('All performance metrics are within good thresholds');
    }
    
    const avgScore = this.getOverallScore();
    if (avgScore > 90) {
      insights.push('Excellent performance score');
    } else if (avgScore > 70) {
      insights.push('Good performance score with room for improvement');
    } else {
      insights.push('Performance needs significant improvement');
    }
    
    return insights;
  }
}

// Export performance system
export const performanceSystem = new PerformanceSystem();
