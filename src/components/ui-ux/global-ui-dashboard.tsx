'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Accessibility, 
  Performance, 
  Palette, 
  MousePointer, 
  BarChart3, 
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

// Import our UI/UX systems
import { assessmentEngine, GLOBAL_UI_STANDARDS } from '@/lib/ui-ux/assessment-system';
import { tokenGenerator, DESIGN_TOKENS } from '@/lib/ui-ux/design-tokens';
import { accessibilityAuditor, ACCESSIBILITY_FEATURES } from '@/lib/ui-ux/accessibility-system';
import { motionSystem, ANIMATION_PRESETS } from '@/lib/ui-ux/motion-system';
import { responsiveSystem } from '@/lib/ui-ux/responsive-system';
import { performanceSystem } from '@/lib/ui-ux/performance-system';
import { uxAnalytics } from '@/lib/ui-ux/ux-analytics';

interface DashboardProps {
  className?: string;
}

export function GlobalUIDashboard({ className }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [assessmentData, setAssessmentData] = useState<any>(null);
  const [accessibilityData, setAccessibilityData] = useState<any>(null);
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [uxData, setUxData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Load assessment data
      const assessment = await assessmentEngine.runFullAudit();
      setAssessmentData(assessment);

      // Load accessibility data
      const accessibility = await accessibilityAuditor.runFullAudit();
      setAccessibilityData(accessibility);

      // Load performance data
      performanceSystem.startMonitoring();
      const performance = performanceSystem.generateReport();
      setPerformanceData(performance);

      // Load UX data
      uxAnalytics.startTracking();
      const ux = uxAnalytics.generateReport({
        start: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        end: new Date()
      });
      setUxData(ux);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>;
    if (score >= 70) return <Badge className="bg-yellow-100 text-yellow-800">Good</Badge>;
    if (score >= 50) return <Badge className="bg-orange-100 text-orange-800">Fair</Badge>;
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>;
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Global UI/UX Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive analysis of user interface, user experience, and accessibility
          </p>
        </div>
        <Button onClick={loadDashboardData} variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {assessmentData ? Math.round(assessmentEngine.getOverallScore()) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Based on all metrics
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accessibility</CardTitle>
            <Accessibility className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {accessibilityData ? Math.round(accessibilityAuditor.getAccessibilityScore()) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              WCAG {accessibilityData ? accessibilityAuditor.getWCAGComplianceLevel() : 'N/A'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <Performance className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performanceData ? Math.round(performanceSystem.getOverallScore()) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Core Web Vitals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Experience</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {uxData ? Math.round(uxData.score) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              UX Analytics Score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="design">Design System</TabsTrigger>
          <TabsTrigger value="motion">Motion</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
                <CardDescription>Key metrics at a glance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Design Tokens</span>
                  <Badge variant="outline">{Object.keys(DESIGN_TOKENS).length} Categories</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Animation Presets</span>
                  <Badge variant="outline">{Object.keys(ANIMATION_PRESETS).length} Presets</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">WCAG Criteria</span>
                  <Badge variant="outline">{Object.keys(ACCESSIBILITY_FEATURES).length} Features</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Current Breakpoint</span>
                  <Badge variant="outline">{responsiveSystem.getCurrentBreakpoint()}</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>Top Recommendations</CardTitle>
                <CardDescription>Priority improvements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assessmentData && assessmentEngine.getRecommendations().slice(0, 3).map((rec, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                      <span className="text-sm">{rec}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Accessibility Tab */}
        <TabsContent value="accessibility" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>WCAG Compliance</CardTitle>
                <CardDescription>Accessibility standards compliance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Overall Score</span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-lg font-bold ${getScoreColor(accessibilityData ? accessibilityAuditor.getAccessibilityScore() : 0)}`}>
                        {accessibilityData ? Math.round(accessibilityAuditor.getAccessibilityScore()) : 0}
                      </span>
                      {getScoreBadge(accessibilityData ? accessibilityAuditor.getAccessibilityScore() : 0)}
                    </div>
                  </div>
                  <Progress 
                    value={accessibilityData ? accessibilityAuditor.getAccessibilityScore() : 0} 
                    className="w-full" 
                  />
                  <div className="text-sm text-muted-foreground">
                    WCAG Level: {accessibilityData ? accessibilityAuditor.getWCAGComplianceLevel() : 'N/A'}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Accessibility Features</CardTitle>
                <CardDescription>Implemented accessibility features</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(ACCESSIBILITY_FEATURES).slice(0, 5).map(([key, feature]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm">{feature.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {feature.level}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Core Web Vitals</CardTitle>
                <CardDescription>Key performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceData && performanceData.metrics.slice(0, 4).map((metric: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{metric.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{metric.value}{metric.unit}</span>
                        {getScoreBadge(metric.score)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
                <CardDescription>Performance analysis and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceData && performanceSystem.getInsights().slice(0, 3).map((insight, index) => (
                    <Alert key={index}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription className="text-sm">{insight}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Design System Tab */}
        <TabsContent value="design" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Design Tokens</CardTitle>
                <CardDescription>Consistent design system tokens</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(DESIGN_TOKENS).map(([category, tokens]) => (
                    <div key={category} className="space-y-2">
                      <h4 className="font-medium capitalize">{category}</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.keys(tokens).slice(0, 5).map((token) => (
                          <Badge key={token} variant="outline" className="text-xs">
                            {token}
                          </Badge>
                        ))}
                        {Object.keys(tokens).length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{Object.keys(tokens).length - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Color System</CardTitle>
                <CardDescription>Semantic color palette</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(DESIGN_TOKENS.colors).slice(0, 6).map(([key, token]) => (
                    <div key={key} className="flex items-center space-x-3">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: token.value as string }}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{token.name}</div>
                        <div className="text-xs text-muted-foreground">{token.value}</div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {token.wcagCompliant ? 'WCAG' : 'Custom'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Motion Tab */}
        <TabsContent value="motion" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Animation Presets</CardTitle>
                <CardDescription>Predefined motion configurations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(ANIMATION_PRESETS).slice(0, 8).map(([key, preset]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">{preset.name}</div>
                        <div className="text-xs text-muted-foreground">{preset.description}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {preset.config.duration}ms
                        </Badge>
                        {preset.accessibility.respectsReducedMotion && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Motion Settings</CardTitle>
                <CardDescription>Animation preferences and accessibility</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Reduced Motion</span>
                    <Badge variant={motionSystem.prefersReducedMotion() ? 'default' : 'outline'}>
                      {motionSystem.prefersReducedMotion() ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Animation Count</span>
                    <Badge variant="outline">{Object.keys(ANIMATION_PRESETS).length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Accessibility Compliant</span>
                    <Badge variant="outline">
                      {Object.values(ANIMATION_PRESETS).filter(p => p.accessibility.respectsReducedMotion).length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>UX Metrics</CardTitle>
                <CardDescription>User experience analytics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {uxData && uxData.metrics.slice(0, 4).map((metric: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{metric.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{metric.value}{metric.unit}</span>
                        {getTrendIcon(metric.trend)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Insights</CardTitle>
                <CardDescription>Key user behavior insights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {uxData && uxData.insights.slice(0, 3).map((insight: string, index: number) => (
                    <div key={index} className="flex items-start space-x-2">
                      <BarChart3 className="h-4 w-4 text-blue-600 mt-0.5" />
                      <span className="text-sm">{insight}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
