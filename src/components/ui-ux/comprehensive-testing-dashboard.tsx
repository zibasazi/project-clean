'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  TrendingUp, 
  TrendingDown,
  Monitor,
  Smartphone,
  Globe,
  Shield,
  Zap,
  Eye,
  Keyboard,
  Palette,
  Users,
  BarChart3,
  Settings,
  RefreshCw
} from 'lucide-react';

// Import all testing systems
import { performanceTesting } from '@/lib/ui-ux/performance-testing';
import { crossBrowserTesting } from '@/lib/ui-ux/cross-browser-testing';
import { mobileTesting } from '@/lib/ui-ux/mobile-testing';
import { qualityAssurance } from '@/lib/ui-ux/quality-assurance';
import { accessibilityCompliance } from '@/lib/ui-ux/accessibility-compliance';
import { screenReaderSupport } from '@/lib/ui-ux/screen-reader-support';
import { keyboardNavigation } from '@/lib/ui-ux/keyboard-navigation';
import { colorContrast } from '@/lib/ui-ux/color-contrast';

interface TestingDashboardProps {
  className?: string;
}

export function ComprehensiveTestingDashboard({ className }: TestingDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // State for all testing data
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [crossBrowserData, setCrossBrowserData] = useState<any>(null);
  const [mobileData, setMobileData] = useState<any>(null);
  const [qualityData, setQualityData] = useState<any>(null);
  const [accessibilityData, setAccessibilityData] = useState<any>(null);
  const [screenReaderData, setScreenReaderData] = useState<any>(null);
  const [keyboardData, setKeyboardData] = useState<any>(null);
  const [colorContrastData, setColorContrastData] = useState<any>(null);

  // Load all testing data
  useEffect(() => {
    const loadTestingData = async () => {
      setIsLoading(true);
      try {
        // Load all testing reports
        const [
          perfReport,
          browserReport,
          mobileReport,
          qualityReport,
          accessibilityReport,
          screenReaderReport,
          keyboardReport,
          contrastReport
        ] = await Promise.all([
          performanceTesting.generatePerformanceReport(),
          crossBrowserTesting.generateCrossBrowserReport(),
          mobileTesting.generateMobileReport(),
          qualityAssurance.generateQualityReport(),
          accessibilityCompliance.generateComplianceReport(),
          screenReaderSupport.generateScreenReaderReport(),
          keyboardNavigation.generateKeyboardReport(),
          colorContrast.generateContrastReport()
        ]);

        setPerformanceData(perfReport);
        setCrossBrowserData(browserReport);
        setMobileData(mobileReport);
        setQualityData(qualityReport);
        setAccessibilityData(accessibilityReport);
        setScreenReaderData(screenReaderReport);
        setKeyboardData(keyboardReport);
        setColorContrastData(contrastReport);
      } catch (error) {
        console.error('Error loading testing data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTestingData();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-yellow-600';
    if (score >= 70) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 80) return 'bg-yellow-100 text-yellow-800';
    if (score >= 70) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'high': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'medium': return <Info className="h-4 w-4 text-yellow-500" />;
      case 'low': return <CheckCircle className="h-4 w-4 text-green-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading testing data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Comprehensive Testing Dashboard</h1>
          <p className="text-muted-foreground">
            Complete UI/UX testing and quality assurance overview
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Quality</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {qualityData?.overallScore || 0}%
            </div>
            <Progress 
              value={qualityData?.overallScore || 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performanceData?.overallScore || 0}%
            </div>
            <Progress 
              value={performanceData?.overallScore || 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accessibility</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {accessibilityData?.overallScore || 0}%
            </div>
            <Progress 
              value={accessibilityData?.overallScore || 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compatibility</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {crossBrowserData?.overallCompatibility || 0}%
            </div>
            <Progress 
              value={crossBrowserData?.overallCompatibility || 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
          <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quality Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Quality Metrics</CardTitle>
                <CardDescription>Overall quality assessment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {qualityData?.categoryScores && Object.entries(qualityData.categoryScores).map(([category, score]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="capitalize">{category}</span>
                    <div className="flex items-center space-x-2">
                      <Progress value={score as number} className="w-24" />
                      <Badge className={getScoreBadge(score as number)}>
                        {score}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Issues Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Issues Summary</CardTitle>
                <CardDescription>Current issues by severity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {qualityData?.issuesBySeverity && Object.entries(qualityData.issuesBySeverity).map(([severity, count]) => (
                  <div key={severity} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getSeverityIcon(severity)}
                      <span className="capitalize">{severity}</span>
                    </div>
                    <Badge variant="outline">{count as number}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Priority actions to improve quality</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {qualityData?.recommendations?.slice(0, 5).map((recommendation: string, index: number) => (
                  <Alert key={index}>
                    <Info className="h-4 w-4" />
                    <AlertDescription>{recommendation}</AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Core Web Vitals and performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Overall Score</span>
                    <Badge className={getScoreBadge(performanceData?.overallScore || 0)}>
                      {performanceData?.overallScore || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Core Web Vitals</span>
                    <Badge className={getScoreBadge(performanceData?.coreWebVitalsScore || 0)}>
                      {performanceData?.coreWebVitalsScore || 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Issues */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Issues</CardTitle>
                <CardDescription>Current performance problems</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {performanceData?.issuesBySeverity && Object.entries(performanceData.issuesBySeverity).map(([severity, count]) => (
                    <div key={severity} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getSeverityIcon(severity)}
                        <span className="capitalize">{severity}</span>
                      </div>
                      <Badge variant="outline">{count as number}</Badge>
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
            {/* Accessibility Compliance */}
            <Card>
              <CardHeader>
                <CardTitle>Accessibility Compliance</CardTitle>
                <CardDescription>WCAG compliance levels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Overall Score</span>
                    <Badge className={getScoreBadge(accessibilityData?.overallScore || 0)}>
                      {accessibilityData?.overallScore || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>WCAG AA</span>
                    <Badge className={getScoreBadge(accessibilityData?.levelAAScore || 0)}>
                      {accessibilityData?.levelAAScore || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>WCAG AAA</span>
                    <Badge className={getScoreBadge(accessibilityData?.levelAAAScore || 0)}>
                      {accessibilityData?.levelAAAScore || 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Screen Reader Support */}
            <Card>
              <CardHeader>
                <CardTitle>Screen Reader Support</CardTitle>
                <CardDescription>Assistive technology compatibility</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Compatibility Score</span>
                    <Badge className={getScoreBadge(screenReaderData?.compatibilityScore || 0)}>
                      {screenReaderData?.compatibilityScore || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Keyboard Navigation</span>
                    <Badge className={getScoreBadge(keyboardData?.accessibilityScore || 0)}>
                      {keyboardData?.accessibilityScore || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Color Contrast</span>
                    <Badge className={getScoreBadge(colorContrastData?.overallScore || 0)}>
                      {colorContrastData?.overallScore || 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Compatibility Tab */}
        <TabsContent value="compatibility" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Browser Compatibility */}
            <Card>
              <CardHeader>
                <CardTitle>Browser Compatibility</CardTitle>
                <CardDescription>Cross-browser support</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Overall Compatibility</span>
                    <Badge className={getScoreBadge(crossBrowserData?.overallCompatibility || 0)}>
                      {crossBrowserData?.overallCompatibility || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Desktop</span>
                    <Badge className={getScoreBadge(crossBrowserData?.desktopCompatibility || 0)}>
                      {crossBrowserData?.desktopCompatibility || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Mobile</span>
                    <Badge className={getScoreBadge(crossBrowserData?.mobileCompatibility || 0)}>
                      {crossBrowserData?.mobileCompatibility || 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Mobile Compatibility */}
            <Card>
              <CardHeader>
                <CardTitle>Mobile Compatibility</CardTitle>
                <CardDescription>Mobile device support</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Overall Mobile</span>
                    <Badge className={getScoreBadge(mobileData?.overallCompatibility || 0)}>
                      {mobileData?.overallCompatibility || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>iOS</span>
                    <Badge className={getScoreBadge(mobileData?.iosCompatibility || 0)}>
                      {mobileData?.iosCompatibility || 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Android</span>
                    <Badge className={getScoreBadge(mobileData?.androidCompatibility || 0)}>
                      {mobileData?.androidCompatibility || 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
