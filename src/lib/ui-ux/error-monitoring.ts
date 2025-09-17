// Advanced Error Monitoring System - Error Tracking & Analysis
export interface ErrorEvent {
  id: string;
  type: 'javascript' | 'network' | 'ui' | 'performance' | 'accessibility' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  stack: string;
  url: string;
  userAgent: string;
  userId?: string;
  sessionId: string;
  timestamp: Date;
  metadata: Record<string, any>;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export interface ErrorPattern {
  id: string;
  pattern: string;
  description: string;
  frequency: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  firstSeen: Date;
  lastSeen: Date;
  affectedUsers: number;
  affectedSessions: number;
  status: 'active' | 'investigating' | 'resolved' | 'ignored';
}

export interface ErrorAlert {
  id: string;
  errorId: string;
  type: 'threshold' | 'spike' | 'new' | 'critical';
  message: string;
  threshold?: number;
  currentValue: number;
  triggeredAt: Date;
  acknowledged: boolean;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
}

// Error Monitoring Manager
export class ErrorMonitoringManager {
  private errors: Map<string, ErrorEvent> = new Map();
  private patterns: Map<string, ErrorPattern> = new Map();
  private alerts: Map<string, ErrorAlert> = new Map();
  private errorCounts: Map<string, number> = new Map();

  constructor() {
    this.initializeErrorPatterns();
  }

  private initializeErrorPatterns(): void {
    // Initialize with common error patterns
    const commonPatterns: ErrorPattern[] = [
      {
        id: 'network-timeout',
        pattern: 'Network request failed',
        description: 'Network timeout errors',
        frequency: 0,
        severity: 'medium',
        firstSeen: new Date(),
        lastSeen: new Date(),
        affectedUsers: 0,
        affectedSessions: 0,
        status: 'active'
      },
      {
        id: 'javascript-error',
        pattern: 'TypeError|ReferenceError|SyntaxError',
        description: 'JavaScript runtime errors',
        frequency: 0,
        severity: 'high',
        firstSeen: new Date(),
        lastSeen: new Date(),
        affectedUsers: 0,
        affectedSessions: 0,
        status: 'active'
      },
      {
        id: 'ui-render-error',
        pattern: 'React render error|Component error',
        description: 'UI rendering errors',
        frequency: 0,
        severity: 'high',
        firstSeen: new Date(),
        lastSeen: new Date(),
        affectedUsers: 0,
        affectedSessions: 0,
        status: 'active'
      },
      {
        id: 'accessibility-error',
        pattern: 'Accessibility error|WCAG violation',
        description: 'Accessibility compliance errors',
        frequency: 0,
        severity: 'medium',
        firstSeen: new Date(),
        lastSeen: new Date(),
        affectedUsers: 0,
        affectedSessions: 0,
        status: 'active'
      }
    ];

    commonPatterns.forEach(pattern => {
      this.patterns.set(pattern.id, pattern);
    });
  }

  // Capture error
  captureError(error: Omit<ErrorEvent, 'id' | 'timestamp' | 'resolved'>): ErrorEvent {
    const newError: ErrorEvent = {
      ...error,
      id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      resolved: false
    };

    this.errors.set(newError.id, newError);
    this.updateErrorCounts(newError);
    this.updateErrorPatterns(newError);
    this.checkErrorAlerts(newError);

    return newError;
  }

  // Update error counts
  private updateErrorCounts(error: ErrorEvent): void {
    const key = `${error.type}-${error.severity}`;
    const currentCount = this.errorCounts.get(key) || 0;
    this.errorCounts.set(key, currentCount + 1);
  }

  // Update error patterns
  private updateErrorPatterns(error: ErrorEvent): void {
    const patterns = Array.from(this.patterns.values());
    
    patterns.forEach(pattern => {
      const regex = new RegExp(pattern.pattern, 'i');
      if (regex.test(error.message) || regex.test(error.stack)) {
        pattern.frequency += 1;
        pattern.lastSeen = new Date();
        
        if (pattern.firstSeen > error.timestamp) {
          pattern.firstSeen = error.timestamp;
        }

        // Update affected users and sessions
        if (error.userId) {
          pattern.affectedUsers += 1;
        }
        pattern.affectedSessions += 1;

        this.patterns.set(pattern.id, pattern);
      }
    });
  }

  // Check error alerts
  private checkErrorAlerts(error: ErrorEvent): void {
    const patterns = Array.from(this.patterns.values());
    const matchingPattern = patterns.find(pattern => {
      const regex = new RegExp(pattern.pattern, 'i');
      return regex.test(error.message) || regex.test(error.stack);
    });

    if (!matchingPattern) return;

    // Check for threshold alerts
    if (matchingPattern.frequency > 10) { // Threshold: 10 occurrences
      this.createAlert({
        errorId: error.id,
        type: 'threshold',
        message: `Error pattern "${matchingPattern.description}" exceeded threshold`,
        threshold: 10,
        currentValue: matchingPattern.frequency,
        triggeredAt: new Date(),
        acknowledged: false
      });
    }

    // Check for critical errors
    if (error.severity === 'critical') {
      this.createAlert({
        errorId: error.id,
        type: 'critical',
        message: `Critical error: ${error.message}`,
        currentValue: 1,
        triggeredAt: new Date(),
        acknowledged: false
      });
    }

    // Check for new error patterns
    if (matchingPattern.frequency === 1) {
      this.createAlert({
        errorId: error.id,
        type: 'new',
        message: `New error pattern detected: ${matchingPattern.description}`,
        currentValue: 1,
        triggeredAt: new Date(),
        acknowledged: false
      });
    }
  }

  // Create alert
  private createAlert(alert: Omit<ErrorAlert, 'id'>): ErrorAlert {
    const newAlert: ErrorAlert = {
      ...alert,
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    this.alerts.set(newAlert.id, newAlert);
    return newAlert;
  }

  // Get error
  getError(id: string): ErrorEvent | undefined {
    return this.errors.get(id);
  }

  // Get all errors
  getAllErrors(): ErrorEvent[] {
    return Array.from(this.errors.values());
  }

  // Get errors by type
  getErrorsByType(type: string): ErrorEvent[] {
    return Array.from(this.errors.values()).filter(error => 
      error.type === type
    );
  }

  // Get errors by severity
  getErrorsBySeverity(severity: string): ErrorEvent[] {
    return Array.from(this.errors.values()).filter(error => 
      error.severity === severity
    );
  }

  // Get unresolved errors
  getUnresolvedErrors(): ErrorEvent[] {
    return Array.from(this.errors.values()).filter(error => 
      !error.resolved
    );
  }

  // Get error patterns
  getErrorPatterns(): ErrorPattern[] {
    return Array.from(this.patterns.values());
  }

  // Get active error patterns
  getActiveErrorPatterns(): ErrorPattern[] {
    return Array.from(this.patterns.values()).filter(pattern => 
      pattern.status === 'active'
    );
  }

  // Get alerts
  getAlerts(): ErrorAlert[] {
    return Array.from(this.alerts.values());
  }

  // Get unacknowledged alerts
  getUnacknowledgedAlerts(): ErrorAlert[] {
    return Array.from(this.alerts.values()).filter(alert => 
      !alert.acknowledged
    );
  }

  // Resolve error
  resolveError(id: string, resolvedBy: string): boolean {
    const error = this.errors.get(id);
    if (!error || error.resolved) return false;

    error.resolved = true;
    error.resolvedAt = new Date();
    error.resolvedBy = resolvedBy;

    this.errors.set(id, error);
    return true;
  }

  // Acknowledge alert
  acknowledgeAlert(id: string, acknowledgedBy: string): boolean {
    const alert = this.alerts.get(id);
    if (!alert || alert.acknowledged) return false;

    alert.acknowledged = true;
    alert.acknowledgedAt = new Date();
    alert.acknowledgedBy = acknowledgedBy;

    this.alerts.set(id, alert);
    return true;
  }

  // Calculate error rate
  calculateErrorRate(timeframe: 'hour' | 'day' | 'week' = 'day'): number {
    const now = new Date();
    const timeframeMs = {
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000
    }[timeframe];

    const startTime = new Date(now.getTime() - timeframeMs);
    const errorsInTimeframe = Array.from(this.errors.values()).filter(error => 
      error.timestamp >= startTime
    );

    // This is a simplified calculation
    // In practice, you would track total requests/events
    return errorsInTimeframe.length;
  }

  // Generate error report
  generateErrorReport(): object {
    const errors = Array.from(this.errors.values());
    const patterns = Array.from(this.patterns.values());
    const alerts = Array.from(this.alerts.values());
    
    const report = {
      summary: {
        totalErrors: errors.length,
        unresolvedErrors: errors.filter(e => !e.resolved).length,
        criticalErrors: errors.filter(e => e.severity === 'critical').length,
        totalPatterns: patterns.length,
        activePatterns: patterns.filter(p => p.status === 'active').length,
        totalAlerts: alerts.length,
        unacknowledgedAlerts: alerts.filter(a => !a.acknowledged).length
      },
      errorsByType: {
        javascript: errors.filter(e => e.type === 'javascript').length,
        network: errors.filter(e => e.type === 'network').length,
        ui: errors.filter(e => e.type === 'ui').length,
        performance: errors.filter(e => e.type === 'performance').length,
        accessibility: errors.filter(e => e.type === 'accessibility').length,
        other: errors.filter(e => e.type === 'other').length
      },
      errorsBySeverity: {
        low: errors.filter(e => e.severity === 'low').length,
        medium: errors.filter(e => e.severity === 'medium').length,
        high: errors.filter(e => e.severity === 'high').length,
        critical: errors.filter(e => e.severity === 'critical').length
      },
      topPatterns: patterns
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 10)
        .map(pattern => ({
          id: pattern.id,
          description: pattern.description,
          frequency: pattern.frequency,
          severity: pattern.severity,
          affectedUsers: pattern.affectedUsers,
          affectedSessions: pattern.affectedSessions
        })),
      recentAlerts: alerts
        .sort((a, b) => b.triggeredAt.getTime() - a.triggeredAt.getTime())
        .slice(0, 10)
        .map(alert => ({
          id: alert.id,
          type: alert.type,
          message: alert.message,
          triggeredAt: alert.triggeredAt,
          acknowledged: alert.acknowledged
        })),
      errorRates: {
        hourly: this.calculateErrorRate('hour'),
        daily: this.calculateErrorRate('day'),
        weekly: this.calculateErrorRate('week')
      },
      recommendations: this.generateErrorRecommendations(errors, patterns, alerts)
    };

    return report;
  }

  // Generate error recommendations
  private generateErrorRecommendations(errors: ErrorEvent[], patterns: ErrorPattern[], alerts: ErrorAlert[]): string[] {
    const recommendations: string[] = [];
    
    const criticalErrors = errors.filter(e => e.severity === 'critical' && !e.resolved);
    if (criticalErrors.length > 0) {
      recommendations.push(`Address ${criticalErrors.length} critical errors immediately`);
    }

    const highFrequencyPatterns = patterns.filter(p => p.frequency > 50);
    if (highFrequencyPatterns.length > 0) {
      recommendations.push(`Investigate ${highFrequencyPatterns.length} high-frequency error patterns`);
    }

    const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged);
    if (unacknowledgedAlerts.length > 0) {
      recommendations.push(`Review ${unacknowledgedAlerts.length} unacknowledged alerts`);
    }

    const javascriptErrors = errors.filter(e => e.type === 'javascript' && !e.resolved);
    if (javascriptErrors.length > 0) {
      recommendations.push(`Fix ${javascriptErrors.length} JavaScript errors`);
    }

    const networkErrors = errors.filter(e => e.type === 'network' && !e.resolved);
    if (networkErrors.length > 0) {
      recommendations.push(`Investigate ${networkErrors.length} network errors`);
    }

    recommendations.push('Implement error monitoring and alerting');
    recommendations.push('Set up automated error resolution where possible');
    recommendations.push('Regular error pattern analysis and prevention');

    return recommendations;
  }

  // Get error monitoring recommendations
  getErrorMonitoringRecommendations(): string[] {
    const recommendations: string[] = [];
    const errors = Array.from(this.errors.values());
    const patterns = Array.from(this.patterns.values());
    const alerts = Array.from(this.alerts.values());

    // Check for critical errors
    const criticalErrors = errors.filter(e => e.severity === 'critical' && !e.resolved);
    if (criticalErrors.length > 0) {
      recommendations.push(`Fix ${criticalErrors.length} critical errors immediately`);
    }

    // Check for error patterns
    const activePatterns = patterns.filter(p => p.status === 'active' && p.frequency > 0);
    if (activePatterns.length > 0) {
      recommendations.push(`Investigate ${activePatterns.length} active error patterns`);
    }

    // Check for alerts
    const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged);
    if (unacknowledgedAlerts.length > 0) {
      recommendations.push(`Review ${unacknowledgedAlerts.length} unacknowledged alerts`);
    }

    // Check for error rates
    const dailyErrorRate = this.calculateErrorRate('day');
    if (dailyErrorRate > 100) {
      recommendations.push(`High error rate detected: ${dailyErrorRate} errors per day`);
    }

    return recommendations;
  }
}

// Export error monitoring manager
export const errorMonitoring = new ErrorMonitoringManager();
