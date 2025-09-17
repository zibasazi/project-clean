// Advanced Real-time Monitoring System - Live Performance & User Experience
export interface MonitoringMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  category: 'performance' | 'user-experience' | 'technical' | 'business';
  status: 'healthy' | 'warning' | 'critical';
  threshold: {
    warning: number;
    critical: number;
  };
}

export interface UserSession {
  id: string;
  userId?: string;
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  pageViews: number;
  interactions: number;
  conversions: number;
  device: string;
  browser: string;
  location: string;
  referrer?: string;
  status: 'active' | 'completed' | 'abandoned';
}

export interface RealTimeAlert {
  id: string;
  type: 'threshold' | 'anomaly' | 'spike' | 'drop';
  metric: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  value: number;
  threshold?: number;
  triggeredAt: Date;
  acknowledged: boolean;
  resolved: boolean;
}

// Real-time Monitoring Manager
export class RealTimeMonitoringManager {
  private metrics: Map<string, MonitoringMetric> = new Map();
  private sessions: Map<string, UserSession> = new Map();
  private alerts: Map<string, RealTimeAlert> = new Map();
  private metricHistory: Map<string, MonitoringMetric[]> = new Map();
  private isMonitoring: boolean = false;
  private monitoringInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeDefaultMetrics();
  }

  private initializeDefaultMetrics(): void {
    const defaultMetrics: Omit<MonitoringMetric, 'value' | 'timestamp'>[] = [
      {
        id: 'page-load-time',
        name: 'Page Load Time',
        unit: 'seconds',
        category: 'performance',
        status: 'healthy',
        threshold: { warning: 3.0, critical: 5.0 }
      },
      {
        id: 'first-contentful-paint',
        name: 'First Contentful Paint',
        unit: 'seconds',
        category: 'performance',
        status: 'healthy',
        threshold: { warning: 2.0, critical: 3.0 }
      },
      {
        id: 'largest-contentful-paint',
        name: 'Largest Contentful Paint',
        unit: 'seconds',
        category: 'performance',
        status: 'healthy',
        threshold: { warning: 2.5, critical: 4.0 }
      },
      {
        id: 'first-input-delay',
        name: 'First Input Delay',
        unit: 'milliseconds',
        category: 'performance',
        status: 'healthy',
        threshold: { warning: 200, critical: 300 }
      },
      {
        id: 'cumulative-layout-shift',
        name: 'Cumulative Layout Shift',
        unit: 'score',
        category: 'performance',
        status: 'healthy',
        threshold: { warning: 0.15, critical: 0.25 }
      },
      {
        id: 'active-users',
        name: 'Active Users',
        unit: 'count',
        category: 'user-experience',
        status: 'healthy',
        threshold: { warning: 1000, critical: 500 }
      },
      {
        id: 'conversion-rate',
        name: 'Conversion Rate',
        unit: 'percentage',
        category: 'business',
        status: 'healthy',
        threshold: { warning: 2.0, critical: 1.0 }
      },
      {
        id: 'bounce-rate',
        name: 'Bounce Rate',
        unit: 'percentage',
        category: 'user-experience',
        status: 'healthy',
        threshold: { warning: 70, critical: 85 }
      },
      {
        id: 'error-rate',
        name: 'Error Rate',
        unit: 'percentage',
        category: 'technical',
        status: 'healthy',
        threshold: { warning: 5.0, critical: 10.0 }
      },
      {
        id: 'api-response-time',
        name: 'API Response Time',
        unit: 'milliseconds',
        category: 'technical',
        status: 'healthy',
        threshold: { warning: 1000, critical: 2000 }
      }
    ];

    defaultMetrics.forEach(metric => {
      const fullMetric: MonitoringMetric = {
        ...metric,
        value: 0,
        timestamp: new Date()
      };
      this.metrics.set(metric.id, fullMetric);
      this.metricHistory.set(metric.id, []);
    });
  }

  // Start monitoring
  startMonitoring(intervalMs: number = 5000): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
      this.checkAlerts();
    }, intervalMs);
  }

  // Stop monitoring
  stopMonitoring(): void {
    if (!this.isMonitoring) return;

    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // Collect metrics
  private collectMetrics(): void {
    // Simulate metric collection
    // In practice, this would collect real metrics from various sources
    this.metrics.forEach((metric, id) => {
      const newValue = this.generateMockMetricValue(id);
      this.updateMetric(id, newValue);
    });
  }

  // Generate mock metric value
  private generateMockMetricValue(metricId: string): number {
    // This is a simplified mock data generator
    // In practice, you would collect real metrics
    const baseValues: Record<string, number> = {
      'page-load-time': 2.5,
      'first-contentful-paint': 1.8,
      'largest-contentful-paint': 2.2,
      'first-input-delay': 120,
      'cumulative-layout-shift': 0.08,
      'active-users': 1500,
      'conversion-rate': 3.2,
      'bounce-rate': 45,
      'error-rate': 2.1,
      'api-response-time': 800
    };

    const baseValue = baseValues[metricId] || 0;
    const variation = (Math.random() - 0.5) * 0.2; // ±10% variation
    return Math.max(0, baseValue * (1 + variation));
  }

  // Update metric
  updateMetric(id: string, value: number): void {
    const metric = this.metrics.get(id);
    if (!metric) return;

    const updatedMetric: MonitoringMetric = {
      ...metric,
      value,
      timestamp: new Date(),
      status: this.calculateMetricStatus(value, metric.threshold)
    };

    this.metrics.set(id, updatedMetric);
    this.addToHistory(id, updatedMetric);
  }

  // Calculate metric status
  private calculateMetricStatus(value: number, threshold: { warning: number; critical: number }): 'healthy' | 'warning' | 'critical' {
    if (value >= threshold.critical) return 'critical';
    if (value >= threshold.warning) return 'warning';
    return 'healthy';
  }

  // Add to history
  private addToHistory(metricId: string, metric: MonitoringMetric): void {
    const history = this.metricHistory.get(metricId) || [];
    history.push(metric);
    
    // Keep only last 1000 entries
    if (history.length > 1000) {
      history.shift();
    }
    
    this.metricHistory.set(metricId, history);
  }

  // Check alerts
  private checkAlerts(): void {
    this.metrics.forEach((metric, id) => {
      if (metric.status === 'warning' || metric.status === 'critical') {
        this.createAlert(metric);
      }
    });
  }

  // Create alert
  private createAlert(metric: MonitoringMetric): void {
    const existingAlert = Array.from(this.alerts.values()).find(alert => 
      alert.metric === metric.id && !alert.resolved
    );

    if (existingAlert) return;

    const alert: RealTimeAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'threshold',
      metric: metric.id,
      message: `${metric.name} is ${metric.status}: ${metric.value}${metric.unit}`,
      severity: metric.status === 'critical' ? 'critical' : 'high',
      value: metric.value,
      threshold: metric.status === 'critical' ? metric.threshold.critical : metric.threshold.warning,
      triggeredAt: new Date(),
      acknowledged: false,
      resolved: false
    };

    this.alerts.set(alert.id, alert);
  }

  // Get metric
  getMetric(id: string): MonitoringMetric | undefined {
    return this.metrics.get(id);
  }

  // Get all metrics
  getAllMetrics(): MonitoringMetric[] {
    return Array.from(this.metrics.values());
  }

  // Get metrics by category
  getMetricsByCategory(category: string): MonitoringMetric[] {
    return Array.from(this.metrics.values()).filter(metric => 
      metric.category === category
    );
  }

  // Get metrics by status
  getMetricsByStatus(status: string): MonitoringMetric[] {
    return Array.from(this.metrics.values()).filter(metric => 
      metric.status === status
    );
  }

  // Get metric history
  getMetricHistory(metricId: string, limit: number = 100): MonitoringMetric[] {
    const history = this.metricHistory.get(metricId) || [];
    return history.slice(-limit);
  }

  // Add user session
  addUserSession(session: Omit<UserSession, 'id' | 'startTime'>): UserSession {
    const newSession: UserSession = {
      ...session,
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      startTime: new Date()
    };

    this.sessions.set(newSession.id, newSession);
    return newSession;
  }

  // Update user session
  updateUserSession(id: string, updates: Partial<UserSession>): boolean {
    const session = this.sessions.get(id);
    if (!session) return false;

    const updatedSession: UserSession = {
      ...session,
      ...updates,
      duration: updates.endTime ? 
        updates.endTime.getTime() - session.startTime.getTime() : 
        session.duration
    };

    this.sessions.set(id, updatedSession);
    return true;
  }

  // Get active sessions
  getActiveSessions(): UserSession[] {
    return Array.from(this.sessions.values()).filter(session => 
      session.status === 'active'
    );
  }

  // Get all sessions
  getAllSessions(): UserSession[] {
    return Array.from(this.sessions.values());
  }

  // Get alerts
  getAlerts(): RealTimeAlert[] {
    return Array.from(this.alerts.values());
  }

  // Get active alerts
  getActiveAlerts(): RealTimeAlert[] {
    return Array.from(this.alerts.values()).filter(alert => 
      !alert.resolved
    );
  }

  // Acknowledge alert
  acknowledgeAlert(id: string): boolean {
    const alert = this.alerts.get(id);
    if (!alert) return false;

    alert.acknowledged = true;
    this.alerts.set(id, alert);
    return true;
  }

  // Resolve alert
  resolveAlert(id: string): boolean {
    const alert = this.alerts.get(id);
    if (!alert) return false;

    alert.resolved = true;
    this.alerts.set(id, alert);
    return true;
  }

  // Generate real-time report
  generateRealTimeReport(): object {
    const metrics = Array.from(this.metrics.values());
    const sessions = Array.from(this.sessions.values());
    const alerts = Array.from(this.alerts.values());
    
    const report = {
      timestamp: new Date(),
      isMonitoring: this.isMonitoring,
      summary: {
        totalMetrics: metrics.length,
        healthyMetrics: metrics.filter(m => m.status === 'healthy').length,
        warningMetrics: metrics.filter(m => m.status === 'warning').length,
        criticalMetrics: metrics.filter(m => m.status === 'critical').length,
        activeSessions: sessions.filter(s => s.status === 'active').length,
        totalSessions: sessions.length,
        activeAlerts: alerts.filter(a => !a.resolved).length,
        totalAlerts: alerts.length
      },
      metrics: metrics.map(metric => ({
        id: metric.id,
        name: metric.name,
        value: metric.value,
        unit: metric.unit,
        status: metric.status,
        category: metric.category,
        timestamp: metric.timestamp
      })),
      sessions: {
        active: sessions.filter(s => s.status === 'active').length,
        completed: sessions.filter(s => s.status === 'completed').length,
        abandoned: sessions.filter(s => s.status === 'abandoned').length,
        averageDuration: sessions
          .filter(s => s.duration)
          .reduce((sum, s) => sum + (s.duration || 0), 0) / 
          sessions.filter(s => s.duration).length || 0
      },
      alerts: alerts
        .filter(a => !a.resolved)
        .map(alert => ({
          id: alert.id,
          type: alert.type,
          metric: alert.metric,
          message: alert.message,
          severity: alert.severity,
          value: alert.value,
          triggeredAt: alert.triggeredAt,
          acknowledged: alert.acknowledged
        })),
      recommendations: this.generateRealTimeRecommendations(metrics, alerts)
    };

    return report;
  }

  // Generate real-time recommendations
  private generateRealTimeRecommendations(metrics: MonitoringMetric[], alerts: RealTimeAlert[]): string[] {
    const recommendations: string[] = [];
    
    const criticalMetrics = metrics.filter(m => m.status === 'critical');
    if (criticalMetrics.length > 0) {
      recommendations.push(`Address ${criticalMetrics.length} critical metrics immediately`);
    }

    const warningMetrics = metrics.filter(m => m.status === 'warning');
    if (warningMetrics.length > 0) {
      recommendations.push(`Monitor ${warningMetrics.length} warning-level metrics`);
    }

    const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged && !a.resolved);
    if (unacknowledgedAlerts.length > 0) {
      recommendations.push(`Review ${unacknowledgedAlerts.length} unacknowledged alerts`);
    }

    const performanceMetrics = metrics.filter(m => m.category === 'performance' && m.status !== 'healthy');
    if (performanceMetrics.length > 0) {
      recommendations.push(`Optimize performance - ${performanceMetrics.length} metrics need attention`);
    }

    const userExperienceMetrics = metrics.filter(m => m.category === 'user-experience' && m.status !== 'healthy');
    if (userExperienceMetrics.length > 0) {
      recommendations.push(`Improve user experience - ${userExperienceMetrics.length} metrics need attention`);
    }

    recommendations.push('Implement continuous monitoring and alerting');
    recommendations.push('Set up automated responses for critical issues');
    recommendations.push('Regular monitoring dashboard review');

    return recommendations;
  }

  // Get real-time monitoring recommendations
  getRealTimeMonitoringRecommendations(): string[] {
    const recommendations: string[] = [];
    const metrics = Array.from(this.metrics.values());
    const alerts = Array.from(this.alerts.values());

    // Check for critical metrics
    const criticalMetrics = metrics.filter(m => m.status === 'critical');
    if (criticalMetrics.length > 0) {
      recommendations.push(`Fix ${criticalMetrics.length} critical metrics immediately`);
    }

    // Check for alerts
    const activeAlerts = alerts.filter(a => !a.resolved);
    if (activeAlerts.length > 0) {
      recommendations.push(`Address ${activeAlerts.length} active alerts`);
    }

    // Check for monitoring status
    if (!this.isMonitoring) {
      recommendations.push('Start real-time monitoring to track system health');
    }

    // Check for session data
    const sessions = Array.from(this.sessions.values());
    if (sessions.length === 0) {
      recommendations.push('Implement user session tracking for better insights');
    }

    return recommendations;
  }
}

// Export real-time monitoring manager
export const realTimeMonitoring = new RealTimeMonitoringManager();
