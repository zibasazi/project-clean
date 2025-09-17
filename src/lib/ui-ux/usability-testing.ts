// Advanced Usability Testing System - User Experience Validation
export interface UsabilityTest {
  id: string;
  name: string;
  type: 'moderated' | 'unmoderated' | 'guerrilla' | 'remote' | 'lab';
  description: string;
  objectives: string[];
  participants: {
    count: number;
    criteria: string[];
    demographics: string[];
  };
  tasks: UsabilityTask[];
  metrics: UsabilityMetric[];
  duration: string;
  status: 'planned' | 'in-progress' | 'completed' | 'cancelled';
  results?: UsabilityResults;
}

export interface UsabilityTask {
  id: string;
  name: string;
  description: string;
  scenario: string;
  successCriteria: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit?: number; // in minutes
  order: number;
}

export interface UsabilityMetric {
  name: string;
  type: 'quantitative' | 'qualitative';
  description: string;
  measurement: string;
  target: number;
  unit: string;
}

export interface UsabilityResults {
  testId: string;
  completionRate: number;
  averageTime: number;
  errorRate: number;
  satisfactionScore: number;
  taskResults: TaskResult[];
  insights: string[];
  recommendations: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface TaskResult {
  taskId: string;
  completionRate: number;
  averageTime: number;
  errorCount: number;
  satisfactionScore: number;
  issues: string[];
  success: boolean;
}

// Usability Test Templates
export const USABILITY_TEST_TEMPLATES: Record<string, UsabilityTest> = {
  'e-commerce-checkout': {
    id: 'e-commerce-checkout',
    name: 'E-commerce Checkout Flow',
    type: 'moderated',
    description: 'Test the complete checkout process for an e-commerce website',
    objectives: [
      'Identify checkout abandonment points',
      'Evaluate form usability',
      'Test payment process',
      'Assess mobile checkout experience'
    ],
    participants: {
      count: 8,
      criteria: ['Online shoppers', 'Mobile users', 'Various experience levels'],
      demographics: ['Age 25-55', 'Mixed gender', 'Various technical skills']
    },
    tasks: [
      {
        id: 'browse-products',
        name: 'Browse Products',
        description: 'Find and select a product to purchase',
        scenario: 'You need to buy a gift for a friend. Browse the website and find something suitable.',
        successCriteria: ['Product found', 'Product selected', 'Added to cart'],
        difficulty: 'easy',
        timeLimit: 5,
        order: 1
      },
      {
        id: 'add-to-cart',
        name: 'Add to Cart',
        description: 'Add the selected product to shopping cart',
        scenario: 'Add the product to your cart and review your selection.',
        successCriteria: ['Product added', 'Cart updated', 'Quantity correct'],
        difficulty: 'easy',
        timeLimit: 3,
        order: 2
      },
      {
        id: 'proceed-checkout',
        name: 'Proceed to Checkout',
        description: 'Navigate to checkout process',
        scenario: 'You\'re ready to buy. Proceed to checkout.',
        successCriteria: ['Checkout page reached', 'Cart items visible', 'Total calculated'],
        difficulty: 'easy',
        timeLimit: 2,
        order: 3
      },
      {
        id: 'enter-shipping',
        name: 'Enter Shipping Information',
        description: 'Fill out shipping address and details',
        scenario: 'Enter your shipping information to receive the product.',
        successCriteria: ['Form completed', 'Address validated', 'Shipping method selected'],
        difficulty: 'medium',
        timeLimit: 5,
        order: 4
      },
      {
        id: 'enter-payment',
        name: 'Enter Payment Information',
        description: 'Enter payment details and complete purchase',
        scenario: 'Enter your payment information to complete the purchase.',
        successCriteria: ['Payment form completed', 'Payment processed', 'Order confirmed'],
        difficulty: 'hard',
        timeLimit: 8,
        order: 5
      }
    ],
    metrics: [
      {
        name: 'Task Completion Rate',
        type: 'quantitative',
        description: 'Percentage of tasks completed successfully',
        measurement: 'Completed tasks / Total tasks',
        target: 85,
        unit: 'percentage'
      },
      {
        name: 'Average Task Time',
        type: 'quantitative',
        description: 'Average time to complete tasks',
        measurement: 'Total time / Number of tasks',
        target: 5,
        unit: 'minutes'
      },
      {
        name: 'Error Rate',
        type: 'quantitative',
        description: 'Percentage of user interactions that result in errors',
        measurement: 'Errors / Total interactions',
        target: 5,
        unit: 'percentage'
      },
      {
        name: 'User Satisfaction',
        type: 'qualitative',
        description: 'User satisfaction with the checkout process',
        measurement: 'SUS (System Usability Scale)',
        target: 80,
        unit: 'score'
      }
    ],
    duration: '60 minutes',
    status: 'planned'
  },

  'mobile-app-onboarding': {
    id: 'mobile-app-onboarding',
    name: 'Mobile App Onboarding',
    type: 'unmoderated',
    description: 'Test the mobile app onboarding experience',
    objectives: [
      'Evaluate onboarding flow clarity',
      'Test feature discovery',
      'Assess tutorial effectiveness',
      'Measure user engagement'
    ],
    participants: {
      count: 12,
      criteria: ['Mobile app users', 'New to the app', 'Various age groups'],
      demographics: ['Age 18-65', 'Mixed gender', 'iOS and Android users']
    },
    tasks: [
      {
        id: 'download-app',
        name: 'Download App',
        description: 'Download and install the mobile app',
        scenario: 'You\'ve heard about this app and want to try it. Download and install it.',
        successCriteria: ['App downloaded', 'App installed', 'App launched'],
        difficulty: 'easy',
        timeLimit: 10,
        order: 1
      },
      {
        id: 'create-account',
        name: 'Create Account',
        description: 'Create a new user account',
        scenario: 'Set up your account to start using the app.',
        successCriteria: ['Account created', 'Email verified', 'Profile set up'],
        difficulty: 'medium',
        timeLimit: 8,
        order: 2
      },
      {
        id: 'complete-onboarding',
        name: 'Complete Onboarding',
        description: 'Go through the app onboarding tutorial',
        scenario: 'Learn how to use the app by following the onboarding tutorial.',
        successCriteria: ['Tutorial completed', 'Features understood', 'Ready to use app'],
        difficulty: 'medium',
        timeLimit: 15,
        order: 3
      },
      {
        id: 'explore-features',
        name: 'Explore Features',
        description: 'Discover and use key app features',
        scenario: 'Explore the app and try out its main features.',
        successCriteria: ['Features discovered', 'Features used', 'App navigation understood'],
        difficulty: 'hard',
        timeLimit: 20,
        order: 4
      }
    ],
    metrics: [
      {
        name: 'Onboarding Completion Rate',
        type: 'quantitative',
        description: 'Percentage of users who complete onboarding',
        measurement: 'Completed onboarding / Started onboarding',
        target: 75,
        unit: 'percentage'
      },
      {
        name: 'Time to First Value',
        type: 'quantitative',
        description: 'Time until user experiences app value',
        measurement: 'Time from install to first meaningful action',
        target: 5,
        unit: 'minutes'
      },
      {
        name: 'Feature Discovery Rate',
        type: 'quantitative',
        description: 'Percentage of users who discover key features',
        measurement: 'Users who found features / Total users',
        target: 60,
        unit: 'percentage'
      },
      {
        name: 'User Engagement',
        type: 'qualitative',
        description: 'User engagement with the app',
        measurement: 'Session duration and frequency',
        target: 7,
        unit: 'days'
      }
    ],
    duration: '45 minutes',
    status: 'planned'
  },

  'website-navigation': {
    id: 'website-navigation',
    name: 'Website Navigation',
    type: 'guerrilla',
    description: 'Test website navigation and information architecture',
    objectives: [
      'Evaluate navigation clarity',
      'Test information findability',
      'Assess menu structure',
      'Identify navigation pain points'
    ],
    participants: {
      count: 6,
      criteria: ['Website visitors', 'Various experience levels', 'Different goals'],
      demographics: ['Age 20-60', 'Mixed gender', 'Various technical skills']
    },
    tasks: [
      {
        id: 'find-about-page',
        name: 'Find About Page',
        description: 'Locate the company information page',
        scenario: 'You want to learn more about this company. Find the About page.',
        successCriteria: ['About page found', 'Page loaded', 'Information accessible'],
        difficulty: 'easy',
        timeLimit: 3,
        order: 1
      },
      {
        id: 'find-contact-info',
        name: 'Find Contact Information',
        description: 'Find how to contact the company',
        scenario: 'You need to get in touch with the company. Find their contact information.',
        successCriteria: ['Contact info found', 'Contact method clear', 'Info accessible'],
        difficulty: 'easy',
        timeLimit: 3,
        order: 2
      },
      {
        id: 'find-specific-product',
        name: 'Find Specific Product',
        description: 'Locate a specific product or service',
        scenario: 'You\'re looking for a specific product. Find it on the website.',
        successCriteria: ['Product found', 'Product details visible', 'Purchase option available'],
        difficulty: 'medium',
        timeLimit: 5,
        order: 3
      },
      {
        id: 'find-help-support',
        name: 'Find Help/Support',
        description: 'Locate help or support resources',
        scenario: 'You need help with something. Find the help or support section.',
        successCriteria: ['Help section found', 'Support options visible', 'Resources accessible'],
        difficulty: 'medium',
        timeLimit: 4,
        order: 4
      }
    ],
    metrics: [
      {
        name: 'Navigation Success Rate',
        type: 'quantitative',
        description: 'Percentage of navigation tasks completed successfully',
        measurement: 'Successful navigations / Total navigation attempts',
        target: 90,
        unit: 'percentage'
      },
      {
        name: 'Average Navigation Time',
        type: 'quantitative',
        description: 'Average time to complete navigation tasks',
        measurement: 'Total navigation time / Number of tasks',
        target: 3,
        unit: 'minutes'
      },
      {
        name: 'Click-through Rate',
        type: 'quantitative',
        description: 'Percentage of users who click on navigation elements',
        measurement: 'Clicks on nav elements / Total nav elements shown',
        target: 70,
        unit: 'percentage'
      },
      {
        name: 'User Confidence',
        type: 'qualitative',
        description: 'User confidence in finding information',
        measurement: 'Self-reported confidence scale',
        target: 4,
        unit: 'rating'
      }
    ],
    duration: '30 minutes',
    status: 'planned'
  }
};

// Usability Testing System Manager
export class UsabilityTestingManager {
  private tests: Map<string, UsabilityTest> = new Map();

  constructor() {
    this.initializeTests();
  }

  private initializeTests(): void {
    Object.entries(USABILITY_TEST_TEMPLATES).forEach(([key, test]) => {
      this.tests.set(key, test);
    });
  }

  // Get test
  getTest(id: string): UsabilityTest | undefined {
    return this.tests.get(id);
  }

  // Get all tests
  getAllTests(): UsabilityTest[] {
    return Array.from(this.tests.values());
  }

  // Get tests by type
  getTestsByType(type: string): UsabilityTest[] {
    return Array.from(this.tests.values()).filter(test => 
      test.type === type
    );
  }

  // Get tests by status
  getTestsByStatus(status: string): UsabilityTest[] {
    return Array.from(this.tests.values()).filter(test => 
      test.status === status
    );
  }

  // Create custom test
  createCustomTest(test: Omit<UsabilityTest, 'id'>): UsabilityTest {
    const id = `custom-${Date.now()}`;
    const customTest: UsabilityTest = {
      ...test,
      id
    };
    this.tests.set(id, customTest);
    return customTest;
  }

  // Calculate test metrics
  calculateTestMetrics(testId: string, results: UsabilityResults): object {
    const test = this.tests.get(testId);
    if (!test) return {};

    const metrics = {
      testId,
      testName: test.name,
      completionRate: results.completionRate,
      averageTime: results.averageTime,
      errorRate: results.errorRate,
      satisfactionScore: results.satisfactionScore,
      taskBreakdown: results.taskResults.map(taskResult => ({
        taskId: taskResult.taskId,
        taskName: test.tasks.find(t => t.id === taskResult.taskId)?.name,
        completionRate: taskResult.completionRate,
        averageTime: taskResult.averageTime,
        errorCount: taskResult.errorCount,
        satisfactionScore: taskResult.satisfactionScore,
        success: taskResult.success
      })),
      overallScore: this.calculateOverallScore(results),
      recommendations: this.generateTestRecommendations(test, results)
    };

    return metrics;
  }

  // Calculate overall test score
  private calculateOverallScore(results: UsabilityResults): number {
    const weights = {
      completionRate: 0.3,
      averageTime: 0.2,
      errorRate: 0.2,
      satisfactionScore: 0.3
    };

    const normalizedTime = Math.max(0, 1 - (results.averageTime / 10)); // Normalize time (0-10 minutes)
    const normalizedErrorRate = Math.max(0, 1 - (results.errorRate / 100)); // Normalize error rate (0-100%)
    const normalizedSatisfaction = results.satisfactionScore / 100; // Normalize satisfaction (0-100)

    const score = (
      (results.completionRate / 100) * weights.completionRate +
      normalizedTime * weights.averageTime +
      normalizedErrorRate * weights.errorRate +
      normalizedSatisfaction * weights.satisfactionScore
    ) * 100;

    return Math.round(score);
  }

  // Generate test recommendations
  private generateTestRecommendations(test: UsabilityTest, results: UsabilityResults): string[] {
    const recommendations: string[] = [];

    if (results.completionRate < 80) {
      recommendations.push('Improve task completion rate by simplifying complex tasks');
    }

    if (results.averageTime > 5) {
      recommendations.push('Reduce average task time by optimizing user flows');
    }

    if (results.errorRate > 10) {
      recommendations.push('Reduce error rate by improving interface clarity and validation');
    }

    if (results.satisfactionScore < 70) {
      recommendations.push('Improve user satisfaction by addressing pain points and improving experience');
    }

    // Task-specific recommendations
    const failedTasks = results.taskResults.filter(task => !task.success);
    if (failedTasks.length > 0) {
      recommendations.push(`Focus on improving ${failedTasks.length} failed tasks`);
    }

    const slowTasks = results.taskResults.filter(task => task.averageTime > 5);
    if (slowTasks.length > 0) {
      recommendations.push(`Optimize ${slowTasks.length} slow-performing tasks`);
    }

    return recommendations;
  }

  // Generate test report
  generateTestReport(testId: string, results: UsabilityResults): object {
    const test = this.tests.get(testId);
    if (!test) return {};

    const report = {
      test: {
        id: test.id,
        name: test.name,
        type: test.type,
        objectives: test.objectives,
        participants: test.participants
      },
      results: {
        completionRate: results.completionRate,
        averageTime: results.averageTime,
        errorRate: results.errorRate,
        satisfactionScore: results.satisfactionScore,
        severity: results.severity
      },
      insights: results.insights,
      recommendations: results.recommendations,
      overallScore: this.calculateOverallScore(results),
      nextSteps: this.generateNextSteps(test, results)
    };

    return report;
  }

  // Generate next steps
  private generateNextSteps(test: UsabilityTest, results: UsabilityResults): string[] {
    const nextSteps: string[] = [];

    if (results.severity === 'critical') {
      nextSteps.push('Address critical issues immediately');
      nextSteps.push('Conduct follow-up testing after fixes');
    } else if (results.severity === 'high') {
      nextSteps.push('Prioritize high-impact improvements');
      nextSteps.push('Plan iterative testing cycle');
    } else {
      nextSteps.push('Implement minor improvements');
      nextSteps.push('Schedule regular usability testing');
    }

    nextSteps.push('Share results with development team');
    nextSteps.push('Update design guidelines based on findings');
    nextSteps.push('Plan next round of testing');

    return nextSteps;
  }

  // Generate testing schedule
  generateTestingSchedule(): object {
    const tests = Array.from(this.tests.values());
    const schedule = {
      totalTests: tests.length,
      plannedTests: tests.filter(t => t.status === 'planned').length,
      inProgressTests: tests.filter(t => t.status === 'in-progress').length,
      completedTests: tests.filter(t => t.status === 'completed').length,
      recommendedSchedule: [] as string[]
    };

    // Generate recommended schedule
    const highPriorityTests = tests.filter(t => t.participants.count >= 8);
    if (highPriorityTests.length > 0) {
      schedule.recommendedSchedule.push('Start with high-participant tests for better statistical significance');
    }

    const quickTests = tests.filter(t => t.duration === '30 minutes' || t.duration === '45 minutes');
    if (quickTests.length > 0) {
      schedule.recommendedSchedule.push('Schedule quick tests for rapid iteration');
    }

    schedule.recommendedSchedule.push('Plan 2-3 weeks between test rounds for implementation');
    schedule.recommendedSchedule.push('Include both moderated and unmoderated tests');

    return schedule;
  }

  // Get testing recommendations
  getTestingRecommendations(): string[] {
    const recommendations: string[] = [];
    const tests = Array.from(this.tests.values());

    // Check for test coverage
    const testTypes = [...new Set(tests.map(t => t.type))];
    if (testTypes.length < 3) {
      recommendations.push('Diversify testing methods with different test types');
    }

    // Check for participant diversity
    const lowParticipantTests = tests.filter(t => t.participants.count < 6);
    if (lowParticipantTests.length > 0) {
      recommendations.push('Increase participant count for better statistical significance');
    }

    // Check for test frequency
    const completedTests = tests.filter(t => t.status === 'completed');
    if (completedTests.length === 0) {
      recommendations.push('Start usability testing to validate design decisions');
    }

    return recommendations;
  }
}

// Export usability testing manager
export const usabilityTesting = new UsabilityTestingManager();
