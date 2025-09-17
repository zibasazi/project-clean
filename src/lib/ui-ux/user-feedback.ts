// Advanced User Feedback System - User Experience Insights
export interface FeedbackChannel {
  id: string;
  name: string;
  type: 'survey' | 'interview' | 'observation' | 'analytics' | 'support' | 'social';
  description: string;
  frequency: 'real-time' | 'daily' | 'weekly' | 'monthly' | 'quarterly';
  responseRate: number;
  cost: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  value: 'low' | 'medium' | 'high';
  implementation: string;
}

export interface FeedbackQuestion {
  id: string;
  text: string;
  type: 'multiple-choice' | 'rating' | 'text' | 'yes-no' | 'ranking' | 'nps';
  category: 'satisfaction' | 'usability' | 'functionality' | 'design' | 'performance';
  required: boolean;
  options?: string[];
  scale?: {
    min: number;
    max: number;
    labels: string[];
  };
  followUp?: string;
}

export interface FeedbackSurvey {
  id: string;
  name: string;
  description: string;
  purpose: string;
  targetAudience: string;
  questions: FeedbackQuestion[];
  channels: string[];
  duration: string;
  incentives: string;
  expectedResponses: number;
  status: 'draft' | 'active' | 'paused' | 'completed';
}

export interface FeedbackResponse {
  id: string;
  surveyId: string;
  userId?: string;
  timestamp: Date;
  responses: {
    questionId: string;
    answer: string | number;
    text?: string;
  }[];
  metadata: {
    device: string;
    browser: string;
    location: string;
    referrer: string;
  };
  sentiment: 'positive' | 'neutral' | 'negative';
  priority: 'low' | 'medium' | 'high' | 'critical';
}

// Feedback Channels
export const FEEDBACK_CHANNELS: Record<string, FeedbackChannel> = {
  'in-app-survey': {
    id: 'in-app-survey',
    name: 'In-App Survey',
    type: 'survey',
    description: 'Surveys displayed within the application',
    frequency: 'weekly',
    responseRate: 15,
    cost: 'low',
    effort: 'low',
    value: 'high',
    implementation: 'Embedded survey widgets, popup modals, sidebar forms'
  },
  'email-survey': {
    id: 'email-survey',
    name: 'Email Survey',
    type: 'survey',
    description: 'Surveys sent via email to users',
    frequency: 'monthly',
    responseRate: 25,
    cost: 'low',
    effort: 'medium',
    value: 'high',
    implementation: 'Email marketing platform, survey tools, automated triggers'
  },
  'user-interview': {
    id: 'user-interview',
    name: 'User Interview',
    type: 'interview',
    description: 'One-on-one interviews with users',
    frequency: 'quarterly',
    responseRate: 80,
    cost: 'high',
    effort: 'high',
    value: 'high',
    implementation: 'Video calls, in-person meetings, structured interviews'
  },
  'usability-testing': {
    id: 'usability-testing',
    name: 'Usability Testing',
    type: 'observation',
    description: 'Observing users interact with the product',
    frequency: 'monthly',
    responseRate: 70,
    cost: 'medium',
    effort: 'high',
    value: 'high',
    implementation: 'Screen recording, task-based testing, think-aloud protocol'
  },
  'analytics-data': {
    id: 'analytics-data',
    name: 'Analytics Data',
    type: 'analytics',
    description: 'Behavioral data from analytics tools',
    frequency: 'real-time',
    responseRate: 100,
    cost: 'low',
    effort: 'low',
    value: 'medium',
    implementation: 'Google Analytics, Hotjar, Mixpanel, custom tracking'
  },
  'support-tickets': {
    id: 'support-tickets',
    name: 'Support Tickets',
    type: 'support',
    description: 'User feedback through support channels',
    frequency: 'real-time',
    responseRate: 90,
    cost: 'medium',
    effort: 'medium',
    value: 'high',
    implementation: 'Help desk software, chat support, ticket system'
  },
  'social-media': {
    id: 'social-media',
    name: 'Social Media',
    type: 'social',
    description: 'Feedback from social media platforms',
    frequency: 'daily',
    responseRate: 5,
    cost: 'low',
    effort: 'medium',
    value: 'medium',
    implementation: 'Social media monitoring, sentiment analysis, engagement tracking'
  }
};

// Feedback Questions
export const FEEDBACK_QUESTIONS: Record<string, FeedbackQuestion> = {
  'nps-score': {
    id: 'nps-score',
    text: 'How likely are you to recommend our product to a friend or colleague?',
    type: 'nps',
    category: 'satisfaction',
    required: true,
    scale: {
      min: 0,
      max: 10,
      labels: ['Not at all likely', 'Extremely likely']
    },
    followUp: 'What is the primary reason for your score?'
  },
  'satisfaction-rating': {
    id: 'satisfaction-rating',
    text: 'How satisfied are you with our product?',
    type: 'rating',
    category: 'satisfaction',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very dissatisfied', 'Very satisfied']
    }
  },
  'ease-of-use': {
    id: 'ease-of-use',
    text: 'How easy is it to use our product?',
    type: 'rating',
    category: 'usability',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very difficult', 'Very easy']
    }
  },
  'feature-completeness': {
    id: 'feature-completeness',
    text: 'How would you rate the completeness of our features?',
    type: 'rating',
    category: 'functionality',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very incomplete', 'Very complete']
    }
  },
  'design-rating': {
    id: 'design-rating',
    text: 'How would you rate the visual design of our product?',
    type: 'rating',
    category: 'design',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very poor', 'Excellent']
    }
  },
  'performance-rating': {
    id: 'performance-rating',
    text: 'How would you rate the performance of our product?',
    type: 'rating',
    category: 'performance',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very slow', 'Very fast']
    }
  },
  'main-problem': {
    id: 'main-problem',
    text: 'What is the main problem you\'re trying to solve with our product?',
    type: 'text',
    category: 'functionality',
    required: false
  },
  'biggest-challenge': {
    id: 'biggest-challenge',
    text: 'What is your biggest challenge when using our product?',
    type: 'text',
    category: 'usability',
    required: false
  },
  'missing-features': {
    id: 'missing-features',
    text: 'What features are missing that would make our product more valuable?',
    type: 'text',
    category: 'functionality',
    required: false
  },
  'improvement-suggestions': {
    id: 'improvement-suggestions',
    text: 'What would you improve about our product?',
    type: 'text',
    category: 'satisfaction',
    required: false
  },
  'likelihood-to-continue': {
    id: 'likelihood-to-continue',
    text: 'How likely are you to continue using our product?',
    type: 'rating',
    category: 'satisfaction',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very unlikely', 'Very likely']
    }
  },
  'recommendation-likelihood': {
    id: 'recommendation-likelihood',
    text: 'How likely are you to recommend our product to others?',
    type: 'rating',
    category: 'satisfaction',
    required: true,
    scale: {
      min: 1,
      max: 5,
      labels: ['Very unlikely', 'Very likely']
    }
  }
};

// Feedback Surveys
export const FEEDBACK_SURVEYS: Record<string, FeedbackSurvey> = {
  'post-signup-survey': {
    id: 'post-signup-survey',
    name: 'Post-Signup Survey',
    description: 'Survey sent to new users after signup',
    purpose: 'Understand user expectations and initial experience',
    targetAudience: 'New users (0-7 days)',
    questions: [
      FEEDBACK_QUESTIONS['main-problem'],
      FEEDBACK_QUESTIONS['ease-of-use'],
      FEEDBACK_QUESTIONS['satisfaction-rating'],
      FEEDBACK_QUESTIONS['improvement-suggestions']
    ],
    channels: ['email-survey', 'in-app-survey'],
    duration: '5 minutes',
    incentives: 'Early access to new features',
    expectedResponses: 200,
    status: 'active'
  },
  'monthly-satisfaction': {
    id: 'monthly-satisfaction',
    name: 'Monthly Satisfaction Survey',
    description: 'Regular satisfaction survey for active users',
    purpose: 'Track user satisfaction over time',
    targetAudience: 'Active users (30+ days)',
    questions: [
      FEEDBACK_QUESTIONS['nps-score'],
      FEEDBACK_QUESTIONS['satisfaction-rating'],
      FEEDBACK_QUESTIONS['ease-of-use'],
      FEEDBACK_QUESTIONS['performance-rating'],
      FEEDBACK_QUESTIONS['design-rating'],
      FEEDBACK_QUESTIONS['biggest-challenge']
    ],
    channels: ['email-survey', 'in-app-survey'],
    duration: '3 minutes',
    incentives: 'Product credits',
    expectedResponses: 500,
    status: 'active'
  },
  'feature-feedback': {
    id: 'feature-feedback',
    name: 'Feature Feedback Survey',
    description: 'Survey about specific features or updates',
    purpose: 'Gather feedback on new features or updates',
    targetAudience: 'Users who have used specific features',
    questions: [
      FEEDBACK_QUESTIONS['feature-completeness'],
      FEEDBACK_QUESTIONS['ease-of-use'],
      FEEDBACK_QUESTIONS['missing-features'],
      FEEDBACK_QUESTIONS['improvement-suggestions']
    ],
    channels: ['in-app-survey'],
    duration: '4 minutes',
    incentives: 'Beta access to new features',
    expectedResponses: 150,
    status: 'active'
  },
  'exit-survey': {
    id: 'exit-survey',
    name: 'Exit Survey',
    description: 'Survey for users who are canceling or churning',
    purpose: 'Understand reasons for churn and improvement opportunities',
    targetAudience: 'Users canceling or churning',
    questions: [
      FEEDBACK_QUESTIONS['satisfaction-rating'],
      FEEDBACK_QUESTIONS['biggest-challenge'],
      FEEDBACK_QUESTIONS['missing-features'],
      FEEDBACK_QUESTIONS['improvement-suggestions']
    ],
    channels: ['email-survey'],
    duration: '5 minutes',
    incentives: 'Discount on future subscription',
    expectedResponses: 50,
    status: 'active'
  }
};

// User Feedback System Manager
export class UserFeedbackManager {
  private channels: Map<string, FeedbackChannel> = new Map();
  private questions: Map<string, FeedbackQuestion> = new Map();
  private surveys: Map<string, FeedbackSurvey> = new Map();
  private responses: Map<string, FeedbackResponse> = new Map();

  constructor() {
    this.initializeChannels();
    this.initializeQuestions();
    this.initializeSurveys();
  }

  private initializeChannels(): void {
    Object.entries(FEEDBACK_CHANNELS).forEach(([key, channel]) => {
      this.channels.set(key, channel);
    });
  }

  private initializeQuestions(): void {
    Object.entries(FEEDBACK_QUESTIONS).forEach(([key, question]) => {
      this.questions.set(key, question);
    });
  }

  private initializeSurveys(): void {
    Object.entries(FEEDBACK_SURVEYS).forEach(([key, survey]) => {
      this.surveys.set(key, survey);
    });
  }

  // Get channel
  getChannel(id: string): FeedbackChannel | undefined {
    return this.channels.get(id);
  }

  // Get all channels
  getAllChannels(): FeedbackChannel[] {
    return Array.from(this.channels.values());
  }

  // Get channels by value
  getChannelsByValue(value: string): FeedbackChannel[] {
    return Array.from(this.channels.values()).filter(channel => 
      channel.value === value
    );
  }

  // Get question
  getQuestion(id: string): FeedbackQuestion | undefined {
    return this.questions.get(id);
  }

  // Get all questions
  getAllQuestions(): FeedbackQuestion[] {
    return Array.from(this.questions.values());
  }

  // Get questions by category
  getQuestionsByCategory(category: string): FeedbackQuestion[] {
    return Array.from(this.questions.values()).filter(question => 
      question.category === category
    );
  }

  // Get survey
  getSurvey(id: string): FeedbackSurvey | undefined {
    return this.surveys.get(id);
  }

  // Get all surveys
  getAllSurveys(): FeedbackSurvey[] {
    return Array.from(this.surveys.values());
  }

  // Get surveys by status
  getSurveysByStatus(status: string): FeedbackSurvey[] {
    return Array.from(this.surveys.values()).filter(survey => 
      survey.status === status
    );
  }

  // Add response
  addResponse(response: FeedbackResponse): void {
    this.responses.set(response.id, response);
  }

  // Get responses by survey
  getResponsesBySurvey(surveyId: string): FeedbackResponse[] {
    return Array.from(this.responses.values()).filter(response => 
      response.surveyId === surveyId
    );
  }

  // Calculate survey metrics
  calculateSurveyMetrics(surveyId: string): object {
    const survey = this.surveys.get(surveyId);
    if (!survey) return {};

    const responses = this.getResponsesBySurvey(surveyId);
    const totalResponses = responses.length;
    
    if (totalResponses === 0) {
      return {
        surveyId,
        totalResponses: 0,
        responseRate: 0,
        completionRate: 0,
        averageSatisfaction: 0,
        npsScore: 0,
        sentiment: { positive: 0, neutral: 0, negative: 0 },
        topIssues: [],
        recommendations: []
      };
    }

    const completedResponses = responses.filter(r => r.responses.length === survey.questions.length);
    const completionRate = (completedResponses.length / totalResponses) * 100;

    // Calculate satisfaction metrics
    const satisfactionQuestions = survey.questions.filter(q => q.category === 'satisfaction');
    const satisfactionScores = responses.map(response => {
      const satisfactionResponse = response.responses.find(r => 
        satisfactionQuestions.some(q => q.id === r.questionId)
      );
      return satisfactionResponse ? Number(satisfactionResponse.answer) : 0;
    }).filter(score => score > 0);
    
    const averageSatisfaction = satisfactionScores.length > 0 
      ? satisfactionScores.reduce((sum, score) => sum + score, 0) / satisfactionScores.length 
      : 0;

    // Calculate NPS score
    const npsQuestion = survey.questions.find(q => q.type === 'nps');
    const npsResponses = responses.map(response => {
      const npsResponse = response.responses.find(r => r.questionId === npsQuestion?.id);
      return npsResponse ? Number(npsResponse.answer) : 0;
    }).filter(score => score > 0);

    const promoters = npsResponses.filter(score => score >= 9).length;
    const detractors = npsResponses.filter(score => score <= 6).length;
    const npsScore = npsResponses.length > 0 
      ? ((promoters - detractors) / npsResponses.length) * 100 
      : 0;

    // Calculate sentiment
    const sentiment = {
      positive: responses.filter(r => r.sentiment === 'positive').length,
      neutral: responses.filter(r => r.sentiment === 'neutral').length,
      negative: responses.filter(r => r.sentiment === 'negative').length
    };

    // Extract top issues from text responses
    const textResponses = responses.flatMap(response => 
      response.responses.filter(r => r.text).map(r => r.text!)
    );
    
    const topIssues = this.extractTopIssues(textResponses);

    return {
      surveyId,
      surveyName: survey.name,
      totalResponses,
      responseRate: (totalResponses / survey.expectedResponses) * 100,
      completionRate,
      averageSatisfaction: Math.round(averageSatisfaction * 10) / 10,
      npsScore: Math.round(npsScore),
      sentiment,
      topIssues,
      recommendations: this.generateFeedbackRecommendations(survey, responses)
    };
  }

  // Extract top issues from text responses
  private extractTopIssues(textResponses: string[]): string[] {
    // Simple keyword extraction - in real implementation, use NLP
    const commonIssues = [
      'slow', 'difficult', 'confusing', 'bug', 'error', 'broken',
      'hard to use', 'not working', 'complicated', 'frustrating'
    ];
    
    const issueCounts: Record<string, number> = {};
    
    textResponses.forEach(text => {
      commonIssues.forEach(issue => {
        if (text.toLowerCase().includes(issue)) {
          issueCounts[issue] = (issueCounts[issue] || 0) + 1;
        }
      });
    });
    
    return Object.entries(issueCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([issue]) => issue);
  }

  // Generate feedback recommendations
  private generateFeedbackRecommendations(survey: FeedbackSurvey, responses: FeedbackResponse[]): string[] {
    const recommendations: string[] = [];
    const metrics = this.calculateSurveyMetrics(survey.id);
    
    if (metrics.averageSatisfaction < 3) {
      recommendations.push('Improve overall user satisfaction - current score is below target');
    }
    
    if (metrics.npsScore < 0) {
      recommendations.push('Address negative NPS score - focus on user experience improvements');
    }
    
    if (metrics.completionRate < 80) {
      recommendations.push('Improve survey completion rate - consider shortening survey or adding incentives');
    }
    
    if (metrics.sentiment.negative > metrics.sentiment.positive) {
      recommendations.push('Address negative sentiment - prioritize user pain points');
    }
    
    if (metrics.topIssues.length > 0) {
      recommendations.push(`Focus on top issues: ${metrics.topIssues.join(', ')}`);
    }
    
    return recommendations;
  }

  // Generate feedback report
  generateFeedbackReport(surveyId: string): object {
    const survey = this.surveys.get(surveyId);
    if (!survey) return {};

    const metrics = this.calculateSurveyMetrics(surveyId);
    const responses = this.getResponsesBySurvey(surveyId);
    
    const report = {
      survey: {
        id: survey.id,
        name: survey.name,
        description: survey.description,
        purpose: survey.purpose,
        targetAudience: survey.targetAudience
      },
      metrics,
      insights: this.generateFeedbackInsights(survey, responses),
      actionItems: this.generateActionItems(survey, responses),
      nextSteps: this.generateNextSteps(survey, metrics)
    };

    return report;
  }

  // Generate feedback insights
  private generateFeedbackInsights(survey: FeedbackSurvey, responses: FeedbackResponse[]): string[] {
    const insights: string[] = [];
    const metrics = this.calculateSurveyMetrics(survey.id);
    
    if (metrics.averageSatisfaction >= 4) {
      insights.push('Users are highly satisfied with the product');
    } else if (metrics.averageSatisfaction >= 3) {
      insights.push('Users are moderately satisfied with the product');
    } else {
      insights.push('Users are dissatisfied with the product');
    }
    
    if (metrics.npsScore >= 50) {
      insights.push('Strong promoter base - users are likely to recommend the product');
    } else if (metrics.npsScore >= 0) {
      insights.push('Neutral promoter base - room for improvement');
    } else {
      insights.push('Negative promoter base - significant improvement needed');
    }
    
    if (metrics.completionRate >= 90) {
      insights.push('High survey completion rate indicates good user engagement');
    } else if (metrics.completionRate >= 70) {
      insights.push('Moderate survey completion rate - consider survey optimization');
    } else {
      insights.push('Low survey completion rate - survey may be too long or complex');
    }
    
    return insights;
  }

  // Generate action items
  private generateActionItems(survey: FeedbackSurvey, responses: FeedbackResponse[]): string[] {
    const actionItems: string[] = [];
    const metrics = this.calculateSurveyMetrics(survey.id);
    
    if (metrics.averageSatisfaction < 3) {
      actionItems.push('Conduct user interviews to understand satisfaction issues');
      actionItems.push('Implement user experience improvements based on feedback');
    }
    
    if (metrics.npsScore < 0) {
      actionItems.push('Focus on addressing detractor concerns');
      actionItems.push('Implement quick wins to improve user experience');
    }
    
    if (metrics.topIssues.length > 0) {
      actionItems.push(`Address top issues: ${metrics.topIssues.join(', ')}`);
    }
    
    if (metrics.completionRate < 80) {
      actionItems.push('Optimize survey length and design');
      actionItems.push('Increase incentives for survey completion');
    }
    
    return actionItems;
  }

  // Generate next steps
  private generateNextSteps(survey: FeedbackSurvey, metrics: any): string[] {
    const nextSteps: string[] = [];
    
    nextSteps.push('Share results with product and design teams');
    nextSteps.push('Prioritize improvements based on feedback insights');
    nextSteps.push('Plan follow-up surveys to measure improvement');
    nextSteps.push('Implement user experience improvements');
    nextSteps.push('Monitor metrics for improvement validation');
    
    return nextSteps;
  }

  // Get feedback recommendations
  getFeedbackRecommendations(): string[] {
    const recommendations: string[] = [];
    const surveys = Array.from(this.surveys.values());
    
    // Check for survey diversity
    const activeSurveys = surveys.filter(s => s.status === 'active');
    if (activeSurveys.length < 3) {
      recommendations.push('Increase survey diversity for comprehensive feedback collection');
    }
    
    // Check for response rates
    const lowResponseSurveys = activeSurveys.filter(s => s.expectedResponses > 100);
    if (lowResponseSurveys.length > 0) {
      recommendations.push('Improve response rates for surveys with high expected responses');
    }
    
    // Check for channel diversity
    const channels = Array.from(this.channels.values());
    const highValueChannels = channels.filter(c => c.value === 'high');
    if (highValueChannels.length < 3) {
      recommendations.push('Implement more high-value feedback channels');
    }
    
    return recommendations;
  }
}

// Export user feedback manager
export const userFeedback = new UserFeedbackManager();
