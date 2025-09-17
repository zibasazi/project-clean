// UX Analytics Core - Basic Metrics and Events
export interface UXMetric {
  id: string;
  name: string;
  category: 'performance' | 'usability' | 'engagement' | 'conversion' | 'accessibility';
  description: string;
  measurement: string;
  target: number;
  current: number;
  unit: string;
  trend: 'improving' | 'stable' | 'declining';
  priority: 'low' | 'medium' | 'high' | 'critical';
  lastUpdated: Date;
}

export interface UXEvent {
  id: string;
  name: string;
  category: 'click' | 'scroll' | 'hover' | 'form' | 'navigation' | 'error' | 'conversion';
  description: string;
  properties: Record<string, any>;
  timestamp: Date;
  userId?: string;
  sessionId: string;
  page: string;
  device: string;
  browser: string;
}

// Core UX Metrics
export const CORE_UX_METRICS: Record<string, UXMetric> = {
  'page-load-time': {
    id: 'page-load-time',
    name: 'Page Load Time',
    category: 'performance',
    description: 'Average time to load a page',
    measurement: 'First Contentful Paint (FCP)',
    target: 1.5,
    current: 2.3,
    unit: 'seconds',
    trend: 'declining',
    priority: 'high',
    lastUpdated: new Date()
  },
  'bounce-rate': {
    id: 'bounce-rate',
    name: 'Bounce Rate',
    category: 'engagement',
    description: 'Percentage of users who leave after viewing one page',
    measurement: 'Single-page sessions / Total sessions',
    target: 40,
    current: 55,
    unit: 'percentage',
    trend: 'declining',
    priority: 'high',
    lastUpdated: new Date()
  },
  'conversion-rate': {
    id: 'conversion-rate',
    name: 'Conversion Rate',
    category: 'conversion',
    description: 'Percentage of users who complete desired actions',
    measurement: 'Conversions / Total visitors',
    target: 3.5,
    current: 2.1,
    unit: 'percentage',
    trend: 'declining',
    priority: 'critical',
    lastUpdated: new Date()
  }
};

// Basic UX Analytics Manager
export class UXAnalyticsManager {
  private metrics: Map<string, UXMetric> = new Map();
  private events: Map<string, UXEvent> = new Map();

  constructor() {
    this.initializeMetrics();
  }

  private initializeMetrics(): void {
    Object.entries(CORE_UX_METRICS).forEach(([key, metric]) => {
      this.metrics.set(key, metric);
    });
  }

  getMetric(id: string): UXMetric | undefined {
    return this.metrics.get(id);
  }

  getAllMetrics(): UXMetric[] {
    return Array.from(this.metrics.values());
  }

  calculateOverallUXScore(): number {
    const metrics = Array.from(this.metrics.values());
    const totalWeight = metrics.reduce((sum, metric) => {
      const weight = metric.priority === 'critical' ? 4 : 
                   metric.priority === 'high' ? 3 : 
                   metric.priority === 'medium' ? 2 : 1;
      return sum + weight;
    }, 0);

    const weightedScore = metrics.reduce((sum, metric) => {
      const weight = metric.priority === 'critical' ? 4 : 
                   metric.priority === 'high' ? 3 : 
                   metric.priority === 'medium' ? 2 : 1;
      const normalizedScore = (metric.current / metric.target) * 100;
      return sum + (normalizedScore * weight);
    }, 0);

    return Math.round(weightedScore / totalWeight);
  }
}

export const uxAnalytics = new UXAnalyticsManager();
