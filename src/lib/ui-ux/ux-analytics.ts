// Advanced UX Analytics System - User Behavior & Experience Metrics
export interface UXEvent {
  id: string;
  type: 'click' | 'scroll' | 'hover' | 'focus' | 'blur' | 'input' | 'submit' | 'error' | 'pageview' | 'custom';
  element: string;
  timestamp: Date;
  data: Record<string, any>;
  sessionId: string;
  userId?: string;
  page: string;
  viewport: {
    width: number;
    height: number;
  };
  device: {
    type: 'mobile' | 'tablet' | 'desktop';
    os: string;
    browser: string;
  };
}

export interface UXMetric {
  name: string;
  value: number;
  unit: string;
  description: string;
  category: 'engagement' | 'usability' | 'performance' | 'conversion' | 'satisfaction';
  trend: 'up' | 'down' | 'stable';
  benchmark?: number;
}

export interface UXReport {
  id: string;
  timestamp: Date;
  period: {
    start: Date;
    end: Date;
  };
  metrics: UXMetric[];
  insights: string[];
  recommendations: string[];
  score: number;
  sessionCount: number;
  userCount: number;
}

// UX Analytics System Class
export class UXAnalyticsSystem {
  private events: UXEvent[] = [];
  private sessions: Map<string, UXEvent[]> = new Map();
  private metrics: Map<string, UXMetric> = new Map();
  private reports: UXReport[] = [];
  private currentSessionId: string;
  private isTracking = false;

  constructor() {
    this.currentSessionId = this.generateSessionId();
    this.initializeMetrics();
  }

  // Initialize UX metrics
  private initializeMetrics(): void {
    // Engagement Metrics
    this.metrics.set('session-duration', {
      name: 'Session Duration',
      value: 0,
      unit: 'seconds',
      description: 'Average time users spend on the site',
      category: 'engagement',
      trend: 'stable',
      benchmark: 120
    });

    this.metrics.set('page-views', {
      name: 'Page Views',
      value: 0,
      unit: 'count',
      description: 'Total number of page views',
      category: 'engagement',
      trend: 'stable'
    });

    this.metrics.set('bounce-rate', {
      name: 'Bounce Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of single-page sessions',
      category: 'engagement',
      trend: 'stable',
      benchmark: 40
    });

    this.metrics.set('scroll-depth', {
      name: 'Scroll Depth',
      value: 0,
      unit: 'percentage',
      description: 'Average scroll depth percentage',
      category: 'engagement',
      trend: 'stable',
      benchmark: 60
    });

    // Usability Metrics
    this.metrics.set('click-through-rate', {
      name: 'Click Through Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of clicks on interactive elements',
      category: 'usability',
      trend: 'stable',
      benchmark: 2
    });

    this.metrics.set('form-completion-rate', {
      name: 'Form Completion Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of completed forms',
      category: 'usability',
      trend: 'stable',
      benchmark: 70
    });

    this.metrics.set('error-rate', {
      name: 'Error Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of sessions with errors',
      category: 'usability',
      trend: 'stable',
      benchmark: 5
    });

    this.metrics.set('task-completion-rate', {
      name: 'Task Completion Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of completed user tasks',
      category: 'usability',
      trend: 'stable',
      benchmark: 80
    });

    // Performance Metrics
    this.metrics.set('page-load-time', {
      name: 'Page Load Time',
      value: 0,
      unit: 'seconds',
      description: 'Average time to load pages',
      category: 'performance',
      trend: 'stable',
      benchmark: 3
    });

    this.metrics.set('interaction-delay', {
      name: 'Interaction Delay',
      value: 0,
      unit: 'milliseconds',
      description: 'Average delay before user interactions respond',
      category: 'performance',
      trend: 'stable',
      benchmark: 100
    });

    // Conversion Metrics
    this.metrics.set('conversion-rate', {
      name: 'Conversion Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of users who complete desired actions',
      category: 'conversion',
      trend: 'stable',
      benchmark: 2
    });

    this.metrics.set('funnel-dropoff', {
      name: 'Funnel Dropoff Rate',
      value: 0,
      unit: 'percentage',
      description: 'Percentage of users who drop off in conversion funnel',
      category: 'conversion',
      trend: 'stable',
      benchmark: 20
    });

    // Satisfaction Metrics
    this.metrics.set('user-satisfaction', {
      name: 'User Satisfaction',
      value: 0,
      unit: 'score',
      description: 'Overall user satisfaction score (1-10)',
      category: 'satisfaction',
      trend: 'stable',
      benchmark: 7
    });

    this.metrics.set('net-promoter-score', {
      name: 'Net Promoter Score',
      value: 0,
      unit: 'score',
      description: 'Likelihood to recommend the product (1-10)',
      category: 'satisfaction',
      trend: 'stable',
      benchmark: 0
    });
  }

  // Start tracking
  startTracking(): void {
    if (this.isTracking) return;
    
    this.isTracking = true;
    this.setupEventListeners();
    this.trackPageView();
  }

  // Stop tracking
  stopTracking(): void {
    this.isTracking = false;
    this.removeEventListeners();
  }

  // Setup event listeners
  private setupEventListeners(): void {
    // Click tracking
    document.addEventListener('click', (e) => {
      this.trackEvent('click', e.target as HTMLElement, {
        x: (e as MouseEvent).clientX,
        y: (e as MouseEvent).clientY,
        button: (e as MouseEvent).button
      });
    });

    // Scroll tracking
    let scrollTimeout: NodeJS.Timeout;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.trackScrollDepth();
      }, 100);
    });

    // Hover tracking
    document.addEventListener('mouseover', (e) => {
      this.trackEvent('hover', e.target as HTMLElement, {
        x: (e as MouseEvent).clientX,
        y: (e as MouseEvent).clientY
      });
    });

    // Focus tracking
    document.addEventListener('focus', (e) => {
      this.trackEvent('focus', e.target as HTMLElement, {});
    }, true);

    // Blur tracking
    document.addEventListener('blur', (e) => {
      this.trackEvent('blur', e.target as HTMLElement, {});
    }, true);

    // Input tracking
    document.addEventListener('input', (e) => {
      this.trackEvent('input', e.target as HTMLElement, {
        value: (e.target as HTMLInputElement).value,
        type: (e.target as HTMLInputElement).type
      });
    });

    // Form submission tracking
    document.addEventListener('submit', (e) => {
      this.trackEvent('submit', e.target as HTMLElement, {
        formId: (e.target as HTMLFormElement).id,
        formClass: (e.target as HTMLFormElement).className
      });
    });

    // Error tracking
    window.addEventListener('error', (e) => {
      this.trackEvent('error', document.body, {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno
      });
    });

    // Page visibility tracking
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.trackEvent('custom', document.body, {
          action: 'page-hidden'
        });
      } else {
        this.trackEvent('custom', document.body, {
          action: 'page-visible'
        });
      }
    });
  }

  // Remove event listeners
  private removeEventListeners(): void {
    // In a real implementation, you would store references to the event listeners
    // and remove them here
  }

  // Track custom event
  trackEvent(type: UXEvent['type'], element: HTMLElement, data: Record<string, any>): void {
    if (!this.isTracking) return;

    const event: UXEvent = {
      id: this.generateEventId(),
      type,
      element: this.getElementSelector(element),
      timestamp: new Date(),
      data,
      sessionId: this.currentSessionId,
      page: window.location.pathname,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      device: this.getDeviceInfo()
    };

    this.events.push(event);
    this.addToSession(event);
    this.updateMetrics(event);
  }

  // Track page view
  trackPageView(): void {
    this.trackEvent('pageview', document.body, {
      url: window.location.href,
      referrer: document.referrer,
      title: document.title
    });
  }

  // Track scroll depth
  private trackScrollDepth(): void {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercentage = Math.round((scrollTop / scrollHeight) * 100);

    this.trackEvent('scroll', document.body, {
      depth: scrollPercentage,
      scrollTop,
      scrollHeight
    });
  }

  // Add event to session
  private addToSession(event: UXEvent): void {
    if (!this.sessions.has(event.sessionId)) {
      this.sessions.set(event.sessionId, []);
    }
    this.sessions.get(event.sessionId)!.push(event);
  }

  // Update metrics based on event
  private updateMetrics(event: UXEvent): void {
    switch (event.type) {
      case 'pageview':
        this.updatePageViewMetrics();
        break;
      case 'click':
        this.updateClickMetrics();
        break;
      case 'scroll':
        this.updateScrollMetrics(event.data.depth);
        break;
      case 'submit':
        this.updateFormMetrics();
        break;
      case 'error':
        this.updateErrorMetrics();
        break;
    }
  }

  // Update page view metrics
  private updatePageViewMetrics(): void {
    const metric = this.metrics.get('page-views');
    if (metric) {
      metric.value++;
      this.metrics.set('page-views', metric);
    }
  }

  // Update click metrics
  private updateClickMetrics(): void {
    const metric = this.metrics.get('click-through-rate');
    if (metric) {
      // Calculate CTR based on clicks vs page views
      const pageViews = this.metrics.get('page-views')?.value || 1;
      const clicks = this.events.filter(e => e.type === 'click').length;
      metric.value = (clicks / pageViews) * 100;
      this.metrics.set('click-through-rate', metric);
    }
  }

  // Update scroll metrics
  private updateScrollMetrics(depth: number): void {
    const metric = this.metrics.get('scroll-depth');
    if (metric) {
      const scrollEvents = this.events.filter(e => e.type === 'scroll');
      const totalDepth = scrollEvents.reduce((sum, e) => sum + (e.data.depth || 0), 0);
      metric.value = totalDepth / scrollEvents.length || 0;
      this.metrics.set('scroll-depth', metric);
    }
  }

  // Update form metrics
  private updateFormMetrics(): void {
    const metric = this.metrics.get('form-completion-rate');
    if (metric) {
      const formSubmissions = this.events.filter(e => e.type === 'submit').length;
      const formStarts = this.events.filter(e => e.type === 'input' && e.data.type === 'text').length;
      metric.value = formStarts > 0 ? (formSubmissions / formStarts) * 100 : 0;
      this.metrics.set('form-completion-rate', metric);
    }
  }

  // Update error metrics
  private updateErrorMetrics(): void {
    const metric = this.metrics.get('error-rate');
    if (metric) {
      const errorSessions = new Set(this.events.filter(e => e.type === 'error').map(e => e.sessionId));
      const totalSessions = this.sessions.size;
      metric.value = totalSessions > 0 ? (errorSessions.size / totalSessions) * 100 : 0;
      this.metrics.set('error-rate', metric);
    }
  }

  // Generate session ID
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Generate event ID
  private generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get element selector
  private getElementSelector(element: HTMLElement): string {
    if (element.id) return `#${element.id}`;
    if (element.className) return `.${element.className.split(' ')[0]}`;
    return element.tagName.toLowerCase();
  }

  // Get device info
  private getDeviceInfo(): UXEvent['device'] {
    const userAgent = navigator.userAgent;
    const width = window.innerWidth;
    
    let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop';
    if (width < 768) deviceType = 'mobile';
    else if (width < 1024) deviceType = 'tablet';
    
    let os = 'Unknown';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';
    
    let browser = 'Unknown';
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';
    
    return { type: deviceType, os, browser };
  }

  // Generate UX report
  generateReport(period: { start: Date; end: Date }): UXReport {
    const periodEvents = this.events.filter(e => 
      e.timestamp >= period.start && e.timestamp <= period.end
    );
    
    const periodSessions = new Set(periodEvents.map(e => e.sessionId));
    
    // Calculate metrics for the period
    const metrics = this.calculatePeriodMetrics(periodEvents);
    
    // Generate insights
    const insights = this.generateInsights(metrics);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(metrics);
    
    // Calculate overall score
    const score = this.calculateOverallScore(metrics);
    
    const report: UXReport = {
      id: `report_${Date.now()}`,
      timestamp: new Date(),
      period,
      metrics,
      insights,
      recommendations,
      score,
      sessionCount: periodSessions.size,
      userCount: periodSessions.size // Simplified - in real implementation, track unique users
    };
    
    this.reports.push(report);
    return report;
  }

  // Calculate metrics for a period
  private calculatePeriodMetrics(events: UXEvent[]): UXMetric[] {
    const metrics: UXMetric[] = [];
    
    // Session duration
    const sessions = new Map<string, UXEvent[]>();
    events.forEach(event => {
      if (!sessions.has(event.sessionId)) {
        sessions.set(event.sessionId, []);
      }
      sessions.get(event.sessionId)!.push(event);
    });
    
    const sessionDurations = Array.from(sessions.values()).map(sessionEvents => {
      const timestamps = sessionEvents.map(e => e.timestamp.getTime());
      return Math.max(...timestamps) - Math.min(...timestamps);
    });
    
    const avgSessionDuration = sessionDurations.reduce((sum, duration) => sum + duration, 0) / sessionDurations.length / 1000;
    
    metrics.push({
      name: 'Session Duration',
      value: avgSessionDuration,
      unit: 'seconds',
      description: 'Average session duration',
      category: 'engagement',
      trend: 'stable'
    });
    
    // Page views
    const pageViews = events.filter(e => e.type === 'pageview').length;
    metrics.push({
      name: 'Page Views',
      value: pageViews,
      unit: 'count',
      description: 'Total page views',
      category: 'engagement',
      trend: 'stable'
    });
    
    // Bounce rate
    const singlePageSessions = Array.from(sessions.values()).filter(session => 
      session.filter(e => e.type === 'pageview').length === 1
    ).length;
    const bounceRate = (singlePageSessions / sessions.size) * 100;
    
    metrics.push({
      name: 'Bounce Rate',
      value: bounceRate,
      unit: 'percentage',
      description: 'Percentage of single-page sessions',
      category: 'engagement',
      trend: 'stable'
    });
    
    return metrics;
  }

  // Generate insights
  private generateInsights(metrics: UXMetric[]): string[] {
    const insights: string[] = [];
    
    metrics.forEach(metric => {
      if (metric.benchmark) {
        if (metric.value > metric.benchmark * 1.2) {
          insights.push(`${metric.name} is significantly above benchmark (${metric.value} vs ${metric.benchmark})`);
        } else if (metric.value < metric.benchmark * 0.8) {
          insights.push(`${metric.name} is below benchmark (${metric.value} vs ${metric.benchmark})`);
        }
      }
    });
    
    return insights;
  }

  // Generate recommendations
  private generateRecommendations(metrics: UXMetric[]): string[] {
    const recommendations: string[] = [];
    
    metrics.forEach(metric => {
      if (metric.benchmark && metric.value < metric.benchmark * 0.8) {
        switch (metric.name) {
          case 'Session Duration':
            recommendations.push('Improve content engagement and user experience to increase session duration');
            break;
          case 'Bounce Rate':
            recommendations.push('Optimize landing pages and improve content relevance to reduce bounce rate');
            break;
          case 'Form Completion Rate':
            recommendations.push('Simplify forms and improve form UX to increase completion rates');
            break;
          case 'Error Rate':
            recommendations.push('Fix bugs and improve error handling to reduce error rate');
            break;
        }
      }
    });
    
    return recommendations;
  }

  // Calculate overall score
  private calculateOverallScore(metrics: UXMetric[]): number {
    if (metrics.length === 0) return 0;
    
    const scores = metrics.map(metric => {
      if (metric.benchmark) {
        const ratio = metric.value / metric.benchmark;
        return Math.min(100, ratio * 100);
      }
      return 50; // Default score if no benchmark
    });
    
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  // Get events
  getEvents(): UXEvent[] {
    return [...this.events];
  }

  // Get metrics
  getMetrics(): Map<string, UXMetric> {
    return new Map(this.metrics);
  }

  // Get reports
  getReports(): UXReport[] {
    return [...this.reports];
  }

  // Clear data
  clearData(): void {
    this.events = [];
    this.sessions.clear();
    this.reports = [];
  }

  // Export data
  exportData(): string {
    return JSON.stringify({
      events: this.events,
      metrics: Array.from(this.metrics.entries()),
      reports: this.reports,
      timestamp: new Date().toISOString()
    }, null, 2);
  }
}

// Export UX analytics system
export const uxAnalytics = new UXAnalyticsSystem();
