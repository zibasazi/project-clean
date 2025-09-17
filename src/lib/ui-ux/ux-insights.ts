// UX Insights System - Analytics and Recommendations
export interface UXInsight {
  id: string;
  title: string;
  description: string;
  category: 'performance' | 'usability' | 'engagement' | 'conversion' | 'accessibility';
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact: number; // 1-10 scale
  confidence: number; // 0-100 percentage
  evidence: string[];
  recommendations: string[];
  status: 'new' | 'investigating' | 'addressed' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}

export interface UXReport {
  id: string;
  name: string;
  type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'ad-hoc';
  period: {
    start: Date;
    end: Date;
  };
  summary: string;
  recommendations: string[];
  status: 'draft' | 'review' | 'published' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

// UX Insights Manager
export class UXInsightsManager {
  private insights: Map<string, UXInsight> = new Map();
  private reports: Map<string, UXReport> = new Map();

  constructor() {
    this.initializeInsights();
  }

  private initializeInsights(): void {
    // Initialize with sample insights
    this.addInsight({
      id: 'performance-issue-1',
      title: 'Page Load Time Critical',
      description: 'Page load time is significantly above target',
      category: 'performance',
      severity: 'critical',
      impact: 9,
      confidence: 95,
      evidence: ['Page load time: 2.3s (target: 1.5s)', 'User complaints about slow loading'],
      recommendations: [
        'Optimize images and assets',
        'Implement lazy loading',
        'Use CDN for static content'
      ],
      status: 'new',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  addInsight(insight: UXInsight): void {
    this.insights.set(insight.id, insight);
  }

  getInsight(id: string): UXInsight | undefined {
    return this.insights.get(id);
  }

  getAllInsights(): UXInsight[] {
    return Array.from(this.insights.values());
  }

  getInsightsBySeverity(severity: string): UXInsight[] {
    return Array.from(this.insights.values()).filter(insight => 
      insight.severity === severity
    );
  }

  generateReport(name: string, type: string, period: { start: Date; end: Date }): UXReport {
    const report: UXReport = {
      id: `report-${Date.now()}`,
      name,
      type: type as any,
      period,
      summary: this.generateSummary(),
      recommendations: this.generateRecommendations(),
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.reports.set(report.id, report);
    return report;
  }

  private generateSummary(): string {
    const insights = Array.from(this.insights.values());
    const critical = insights.filter(i => i.severity === 'critical').length;
    const high = insights.filter(i => i.severity === 'high').length;
    
    return `Found ${insights.length} insights: ${critical} critical, ${high} high priority issues`;
  }

  private generateRecommendations(): string[] {
    return [
      'Address critical performance issues',
      'Improve user experience based on insights',
      'Monitor metrics for continuous improvement'
    ];
  }
}

export const uxInsights = new UXInsightsManager();
