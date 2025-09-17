// Advanced A/B Testing System - Experiment Management & Analytics
export interface ABTest {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  hypothesis: string;
  goal: string;
  metric: string;
  variants: ABTestVariant[];
  trafficAllocation: number; // 0-100
  startDate: Date;
  endDate: Date;
  minSampleSize: number;
  confidenceLevel: number; // 0-1
  significanceThreshold: number; // 0-1
  createdAt: Date;
  updatedAt: Date;
}

export interface ABTestVariant {
  id: string;
  name: string;
  description: string;
  type: 'control' | 'treatment';
  trafficAllocation: number; // 0-100
  configuration: Record<string, any>;
  isControl: boolean;
}

export interface ABTestResult {
  id: string;
  testId: string;
  variantId: string;
  metric: string;
  value: number;
  sampleSize: number;
  conversionRate: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  pValue: number;
  isSignificant: boolean;
  lift: number;
  createdAt: Date;
}

export interface ABTestParticipant {
  id: string;
  testId: string;
  variantId: string;
  userId: string;
  sessionId: string;
  joinedAt: Date;
  converted: boolean;
  conversionValue: number;
  metadata: Record<string, any>;
}

// A/B Test Manager
export class ABTestingManager {
  private tests: Map<string, ABTest> = new Map();
  private results: Map<string, ABTestResult> = new Map();
  private participants: Map<string, ABTestParticipant> = new Map();

  constructor() {
    this.initializeDefaultTests();
  }

  private initializeDefaultTests(): void {
    // Initialize with some default tests
    const defaultTests: ABTest[] = [
      {
        id: 'button-color-test',
        name: 'Button Color Test',
        description: 'Test different button colors for conversion rate',
        status: 'draft',
        hypothesis: 'Red buttons will increase conversion rate by 10%',
        goal: 'Increase conversion rate',
        metric: 'conversion_rate',
        variants: [
          {
            id: 'control-blue',
            name: 'Control (Blue)',
            description: 'Original blue button',
            type: 'control',
            trafficAllocation: 50,
            configuration: { color: '#007bff' },
            isControl: true
          },
          {
            id: 'treatment-red',
            name: 'Treatment (Red)',
            description: 'Red button variant',
            type: 'treatment',
            trafficAllocation: 50,
            configuration: { color: '#dc3545' },
            isControl: false
          }
        ],
        trafficAllocation: 100,
        startDate: new Date(),
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        minSampleSize: 1000,
        confidenceLevel: 0.95,
        significanceThreshold: 0.05,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'headline-test',
        name: 'Headline Test',
        description: 'Test different headlines for engagement',
        status: 'draft',
        hypothesis: 'Shorter headlines will increase engagement by 15%',
        goal: 'Increase engagement',
        metric: 'engagement_rate',
        variants: [
          {
            id: 'control-long',
            name: 'Control (Long)',
            description: 'Original long headline',
            type: 'control',
            trafficAllocation: 50,
            configuration: { text: 'Welcome to our amazing platform that will revolutionize your business' },
            isControl: true
          },
          {
            id: 'treatment-short',
            name: 'Treatment (Short)',
            description: 'Short headline variant',
            type: 'treatment',
            trafficAllocation: 50,
            configuration: { text: 'Revolutionize your business' },
            isControl: false
          }
        ],
        trafficAllocation: 100,
        startDate: new Date(),
        endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days
        minSampleSize: 2000,
        confidenceLevel: 0.95,
        significanceThreshold: 0.05,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    defaultTests.forEach(test => {
      this.tests.set(test.id, test);
    });
  }

  // Create new A/B test
  createTest(test: Omit<ABTest, 'id' | 'createdAt' | 'updatedAt'>): ABTest {
    const newTest: ABTest = {
      ...test,
      id: `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.tests.set(newTest.id, newTest);
    return newTest;
  }

  // Get test
  getTest(id: string): ABTest | undefined {
    return this.tests.get(id);
  }

  // Get all tests
  getAllTests(): ABTest[] {
    return Array.from(this.tests.values());
  }

  // Get tests by status
  getTestsByStatus(status: string): ABTest[] {
    return Array.from(this.tests.values()).filter(test => 
      test.status === status
    );
  }

  // Update test
  updateTest(id: string, updates: Partial<ABTest>): ABTest | null {
    const test = this.tests.get(id);
    if (!test) return null;

    const updatedTest: ABTest = {
      ...test,
      ...updates,
      updatedAt: new Date()
    };

    this.tests.set(id, updatedTest);
    return updatedTest;
  }

  // Start test
  startTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test || test.status !== 'draft') return false;

    test.status = 'running';
    test.startDate = new Date();
    test.updatedAt = new Date();

    this.tests.set(id, test);
    return true;
  }

  // Pause test
  pauseTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test || test.status !== 'running') return false;

    test.status = 'paused';
    test.updatedAt = new Date();

    this.tests.set(id, test);
    return true;
  }

  // Complete test
  completeTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test || test.status !== 'running') return false;

    test.status = 'completed';
    test.endDate = new Date();
    test.updatedAt = new Date();

    this.tests.set(id, test);
    return true;
  }

  // Add participant
  addParticipant(participant: Omit<ABTestParticipant, 'id'>): ABTestParticipant {
    const newParticipant: ABTestParticipant = {
      ...participant,
      id: `participant-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    this.participants.set(newParticipant.id, newParticipant);
    return newParticipant;
  }

  // Get participants by test
  getParticipantsByTest(testId: string): ABTestParticipant[] {
    return Array.from(this.participants.values()).filter(participant => 
      participant.testId === testId
    );
  }

  // Get participants by variant
  getParticipantsByVariant(testId: string, variantId: string): ABTestParticipant[] {
    return Array.from(this.participants.values()).filter(participant => 
      participant.testId === testId && participant.variantId === variantId
    );
  }

  // Calculate test results
  calculateTestResults(testId: string): ABTestResult[] {
    const test = this.tests.get(testId);
    if (!test) return [];

    const results: ABTestResult[] = [];

    test.variants.forEach(variant => {
      const participants = this.getParticipantsByVariant(testId, variant.id);
      const conversions = participants.filter(p => p.converted);
      const conversionRate = participants.length > 0 ? conversions.length / participants.length : 0;
      
      // Calculate confidence interval (simplified)
      const standardError = Math.sqrt((conversionRate * (1 - conversionRate)) / participants.length);
      const marginOfError = 1.96 * standardError; // 95% confidence
      const confidenceInterval = {
        lower: Math.max(0, conversionRate - marginOfError),
        upper: Math.min(1, conversionRate + marginOfError)
      };

      // Calculate p-value (simplified)
      const pValue = this.calculatePValue(test, variant, participants, conversions);

      // Calculate lift
      const controlVariant = test.variants.find(v => v.isControl);
      const controlParticipants = controlVariant ? 
        this.getParticipantsByVariant(testId, controlVariant.id) : [];
      const controlConversions = controlParticipants.filter(p => p.converted);
      const controlConversionRate = controlParticipants.length > 0 ? 
        controlConversions.length / controlParticipants.length : 0;
      
      const lift = controlConversionRate > 0 ? 
        ((conversionRate - controlConversionRate) / controlConversionRate) * 100 : 0;

      const result: ABTestResult = {
        id: `result-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        testId,
        variantId: variant.id,
        metric: test.metric,
        value: conversionRate,
        sampleSize: participants.length,
        conversionRate,
        confidenceInterval,
        pValue,
        isSignificant: pValue < test.significanceThreshold,
        lift,
        createdAt: new Date()
      };

      results.push(result);
      this.results.set(result.id, result);
    });

    return results;
  }

  // Calculate p-value (simplified)
  private calculatePValue(test: ABTest, variant: ABTestVariant, participants: ABTestParticipant[], conversions: ABTestParticipant[]): number {
    // This is a simplified p-value calculation
    // In practice, you would use proper statistical methods
    const conversionRate = participants.length > 0 ? conversions.length / participants.length : 0;
    const expectedRate = 0.5; // Assume 50% baseline
    const difference = Math.abs(conversionRate - expectedRate);
    
    // Simplified p-value based on difference and sample size
    const pValue = Math.max(0.001, Math.min(0.5, difference * participants.length / 1000));
    return pValue;
  }

  // Get test results
  getTestResults(testId: string): ABTestResult[] {
    return Array.from(this.results.values()).filter(result => 
      result.testId === testId
    );
  }

  // Get winning variant
  getWinningVariant(testId: string): ABTestResult | null {
    const results = this.getTestResults(testId);
    if (results.length === 0) return null;

    // Find the variant with highest conversion rate
    const winningResult = results.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    );

    return winningResult.isSignificant ? winningResult : null;
  }

  // Generate test report
  generateTestReport(testId: string): object {
    const test = this.tests.get(testId);
    if (!test) return { error: 'Test not found' };

    const results = this.getTestResults(testId);
    const participants = this.getParticipantsByTest(testId);
    const winningVariant = this.getWinningVariant(testId);

    return {
      test: {
        id: test.id,
        name: test.name,
        description: test.description,
        status: test.status,
        hypothesis: test.hypothesis,
        goal: test.goal,
        metric: test.metric,
        startDate: test.startDate,
        endDate: test.endDate,
        minSampleSize: test.minSampleSize,
        confidenceLevel: test.confidenceLevel,
        significanceThreshold: test.significanceThreshold
      },
      results: results.map(result => ({
        variantId: result.variantId,
        conversionRate: result.conversionRate,
        sampleSize: result.sampleSize,
        confidenceInterval: result.confidenceInterval,
        pValue: result.pValue,
        isSignificant: result.isSignificant,
        lift: result.lift
      })),
      summary: {
        totalParticipants: participants.length,
        totalConversions: participants.filter(p => p.converted).length,
        overallConversionRate: participants.length > 0 ? 
          participants.filter(p => p.converted).length / participants.length : 0,
        winningVariant: winningVariant ? {
          variantId: winningVariant.variantId,
          conversionRate: winningVariant.conversionRate,
          lift: winningVariant.lift
        } : null,
        isComplete: test.status === 'completed',
        isSignificant: results.some(r => r.isSignificant)
      },
      recommendations: this.generateTestRecommendations(test, results, winningVariant)
    };
  }

  // Generate test recommendations
  private generateTestRecommendations(test: ABTest, results: ABTestResult[], winningVariant: ABTestResult | null): string[] {
    const recommendations: string[] = [];

    if (winningVariant) {
      recommendations.push(`Implement winning variant: ${winningVariant.variantId} with ${winningVariant.lift.toFixed(2)}% lift`);
    } else if (results.length > 0) {
      const hasSignificantResults = results.some(r => r.isSignificant);
      if (hasSignificantResults) {
        recommendations.push('Results are significant but no clear winner. Consider running test longer or with different variants');
      } else {
        recommendations.push('Results are not significant. Consider increasing sample size or running test longer');
      }
    }

    if (test.status === 'running') {
      const totalParticipants = results.reduce((sum, r) => sum + r.sampleSize, 0);
      if (totalParticipants < test.minSampleSize) {
        recommendations.push(`Continue test - need ${test.minSampleSize - totalParticipants} more participants`);
      }
    }

    if (test.status === 'completed' && !winningVariant) {
      recommendations.push('Consider running follow-up tests with different variants');
    }

    recommendations.push('Monitor implementation impact after test completion');
    recommendations.push('Document learnings for future tests');

    return recommendations;
  }

  // Get A/B testing recommendations
  getABTestingRecommendations(): string[] {
    const recommendations: string[] = [];
    const tests = Array.from(this.tests.values());

    // Check for running tests
    const runningTests = tests.filter(t => t.status === 'running');
    if (runningTests.length === 0) {
      recommendations.push('Start new A/B tests to optimize user experience');
    }

    // Check for completed tests
    const completedTests = tests.filter(t => t.status === 'completed');
    if (completedTests.length > 0) {
      recommendations.push(`Review ${completedTests.length} completed tests for implementation opportunities`);
    }

    // Check for draft tests
    const draftTests = tests.filter(t => t.status === 'draft');
    if (draftTests.length > 0) {
      recommendations.push(`Launch ${draftTests.length} draft tests to start optimization`);
    }

    recommendations.push('Implement continuous A/B testing culture');
    recommendations.push('Use data-driven decisions for UI/UX improvements');
    recommendations.push('Regular test review and optimization cycles');

    return recommendations;
  }
}

// Export A/B testing manager
export const abTesting = new ABTestingManager();
