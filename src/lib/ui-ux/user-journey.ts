// Advanced User Journey Mapping System - User Experience Design
export interface UserPersona {
  id: string;
  name: string;
  type: 'primary' | 'secondary' | 'negative';
  demographics: {
    age: string;
    gender: string;
    location: string;
    occupation: string;
    income: string;
  };
  psychographics: {
    goals: string[];
    motivations: string[];
    painPoints: string[];
    behaviors: string[];
    preferences: string[];
  };
  technicalProfile: {
    device: string[];
    browser: string[];
    experience: 'beginner' | 'intermediate' | 'advanced';
    accessibility: string[];
  };
  description: string;
  quote: string;
}

export interface JourneyStage {
  id: string;
  name: string;
  description: string;
  actions: string[];
  touchpoints: string[];
  emotions: {
    current: number; // -5 to 5 scale
    target: number;
    description: string;
  };
  painPoints: string[];
  opportunities: string[];
  metrics: string[];
}

export interface UserJourney {
  id: string;
  name: string;
  persona: string;
  scenario: string;
  goal: string;
  stages: JourneyStage[];
  duration: string;
  successRate: number;
  priority: 'high' | 'medium' | 'low';
  status: 'current' | 'future' | 'ideal';
}

// User Personas
export const USER_PERSONAS: Record<string, UserPersona> = {
  'tech-savvy-millennial': {
    id: 'tech-savvy-millennial',
    name: 'Alex Chen',
    type: 'primary',
    demographics: {
      age: '28-35',
      gender: 'Non-binary',
      location: 'Urban',
      occupation: 'Software Developer',
      income: '$70k-100k'
    },
    psychographics: {
      goals: ['Efficiency', 'Quality', 'Innovation'],
      motivations: ['Career growth', 'Work-life balance', 'Learning'],
      painPoints: ['Time constraints', 'Information overload', 'Complex interfaces'],
      behaviors: ['Research-heavy', 'Mobile-first', 'Social validation'],
      preferences: ['Clean design', 'Fast loading', 'Intuitive navigation']
    },
    technicalProfile: {
      device: ['Smartphone', 'Laptop', 'Tablet'],
      browser: ['Chrome', 'Safari', 'Firefox'],
      experience: 'advanced',
      accessibility: ['Keyboard navigation', 'Screen reader support']
    },
    description: 'Tech-savvy professional who values efficiency and quality. Uses multiple devices and expects seamless experiences.',
    quote: 'I want technology that works for me, not against me.'
  },
  'busy-parent': {
    id: 'busy-parent',
    name: 'Sarah Johnson',
    type: 'primary',
    demographics: {
      age: '35-45',
      gender: 'Female',
      location: 'Suburban',
      occupation: 'Marketing Manager',
      income: '$50k-80k'
    },
    psychographics: {
      goals: ['Convenience', 'Family time', 'Efficiency'],
      motivations: ['Time saving', 'Family needs', 'Reliability'],
      painPoints: ['Limited time', 'Complex processes', 'Unreliable systems'],
      behaviors: ['Quick decisions', 'Mobile usage', 'Word-of-mouth'],
      preferences: ['Simple interfaces', 'Clear instructions', 'Trust indicators']
    },
    technicalProfile: {
      device: ['Smartphone', 'Tablet'],
      browser: ['Safari', 'Chrome'],
      experience: 'intermediate',
      accessibility: ['Large text', 'Voice commands', 'Touch-friendly']
    },
    description: 'Busy parent juggling work and family responsibilities. Needs quick, reliable solutions.',
    quote: 'I need things to work quickly and reliably when I have time.'
  },
  'senior-citizen': {
    id: 'senior-citizen',
    name: 'Robert Williams',
    type: 'secondary',
    demographics: {
      age: '65+',
      gender: 'Male',
      location: 'Rural',
      occupation: 'Retired',
      income: '$30k-50k'
    },
    psychographics: {
      goals: ['Simplicity', 'Reliability', 'Security'],
      motivations: ['Independence', 'Staying connected', 'Learning'],
      painPoints: ['Technology complexity', 'Small text', 'Fast changes'],
      behaviors: ['Cautious', 'Help-seeking', 'Traditional methods'],
      preferences: ['Large text', 'Simple navigation', 'Human support']
    },
    technicalProfile: {
      device: ['Desktop', 'Tablet'],
      browser: ['Chrome', 'Edge'],
      experience: 'beginner',
      accessibility: ['High contrast', 'Large text', 'Voice assistance']
    },
    description: 'Senior citizen who values simplicity and reliability. Prefers traditional methods but open to technology.',
    quote: 'I want technology that respects my pace and needs.'
  },
  'accessibility-user': {
    id: 'accessibility-user',
    name: 'Maria Rodriguez',
    type: 'primary',
    demographics: {
      age: '25-40',
      gender: 'Female',
      location: 'Urban',
      occupation: 'Content Creator',
      income: '$40k-70k'
    },
    psychographics: {
      goals: ['Independence', 'Inclusion', 'Efficiency'],
      motivations: ['Equal access', 'Productivity', 'Community'],
      painPoints: ['Inaccessible interfaces', 'Poor screen reader support', 'Keyboard navigation issues'],
      behaviors: ['Screen reader user', 'Keyboard navigation', 'Voice commands'],
      preferences: ['WCAG compliance', 'Clear structure', 'Alternative formats']
    },
    technicalProfile: {
      device: ['Desktop', 'Smartphone'],
      browser: ['Chrome', 'Firefox'],
      experience: 'advanced',
      accessibility: ['Screen reader', 'Keyboard navigation', 'Voice control']
    },
    description: 'User with visual impairment who relies on assistive technologies for digital access.',
    quote: 'Accessibility isn\'t a feature, it\'s a fundamental right.'
  }
};

// User Journeys
export const USER_JOURNEYS: Record<string, UserJourney> = {
  'first-time-visitor': {
    id: 'first-time-visitor',
    name: 'First Time Visitor Journey',
    persona: 'tech-savvy-millennial',
    scenario: 'Alex discovers the website through a search result and wants to learn about the product',
    goal: 'Understand the product value and determine if it meets their needs',
    duration: '5-10 minutes',
    successRate: 65,
    priority: 'high',
    status: 'current',
    stages: [
      {
        id: 'discovery',
        name: 'Discovery',
        description: 'User finds the website through search or referral',
        actions: ['Click search result', 'Land on homepage', 'Scan page content'],
        touchpoints: ['Search engine', 'Homepage', 'Navigation menu'],
        emotions: {
          current: 2,
          target: 4,
          description: 'Curious but cautious about new website'
        },
        painPoints: ['Unclear value proposition', 'Information overload', 'Slow loading'],
        opportunities: ['Clear headline', 'Quick value explanation', 'Fast loading'],
        metrics: ['Bounce rate', 'Time on page', 'Scroll depth']
      },
      {
        id: 'exploration',
        name: 'Exploration',
        description: 'User explores the website to understand the product',
        actions: ['Read about features', 'Check pricing', 'Look at examples'],
        touchpoints: ['Product pages', 'Pricing page', 'Case studies'],
        emotions: {
          current: 1,
          target: 4,
          description: 'Frustrated by unclear information'
        },
        painPoints: ['Confusing navigation', 'Missing information', 'Poor mobile experience'],
        opportunities: ['Clear navigation', 'Comprehensive information', 'Mobile optimization'],
        metrics: ['Page views', 'Time on site', 'Exit rate']
      },
      {
        id: 'evaluation',
        name: 'Evaluation',
        description: 'User evaluates if the product meets their needs',
        actions: ['Compare features', 'Read reviews', 'Check requirements'],
        touchpoints: ['Feature comparison', 'Testimonials', 'Documentation'],
        emotions: {
          current: 0,
          target: 3,
          description: 'Neutral, needs more convincing'
        },
        painPoints: ['Lack of social proof', 'Unclear requirements', 'No trial option'],
        opportunities: ['Customer testimonials', 'Clear requirements', 'Free trial'],
        metrics: ['Engagement rate', 'Conversion rate', 'Support requests']
      },
      {
        id: 'decision',
        name: 'Decision',
        description: 'User decides whether to proceed or leave',
        actions: ['Weigh pros and cons', 'Check alternatives', 'Make decision'],
        touchpoints: ['Comparison tools', 'Competitor sites', 'Decision point'],
        emotions: {
          current: -1,
          target: 4,
          description: 'Unsure and considering alternatives'
        },
        painPoints: ['Decision paralysis', 'Lack of trust', 'Unclear next steps'],
        opportunities: ['Clear CTAs', 'Trust indicators', 'Guided process'],
        metrics: ['Conversion rate', 'Abandonment rate', 'Return visits']
      }
    ]
  },
  'returning-customer': {
    id: 'returning-customer',
    name: 'Returning Customer Journey',
    persona: 'busy-parent',
    scenario: 'Sarah returns to complete a purchase she started earlier',
    goal: 'Complete the purchase quickly and efficiently',
    duration: '2-5 minutes',
    successRate: 85,
    priority: 'high',
    status: 'current',
    stages: [
      {
        id: 'return',
        name: 'Return',
        description: 'User returns to complete their task',
        actions: ['Visit website', 'Login/authenticate', 'Resume task'],
        touchpoints: ['Homepage', 'Login page', 'Saved items'],
        emotions: {
          current: 3,
          target: 4,
          description: 'Focused and ready to complete task'
        },
        painPoints: ['Forgotten login', 'Lost progress', 'Changed interface'],
        opportunities: ['Remember user', 'Save progress', 'Consistent experience'],
        metrics: ['Login success rate', 'Task completion', 'Time to complete']
      },
      {
        id: 'resume',
        name: 'Resume',
        description: 'User resumes their previous task',
        actions: ['Find saved items', 'Review selections', 'Continue process'],
        touchpoints: ['Saved items', 'Cart', 'Previous selections'],
        emotions: {
          current: 2,
          target: 4,
          description: 'Slightly frustrated by having to redo work'
        },
        painPoints: ['Lost selections', 'Changed prices', 'Out of stock items'],
        opportunities: ['Persistent cart', 'Price alerts', 'Stock notifications'],
        metrics: ['Cart recovery rate', 'Price change impact', 'Stock availability']
      },
      {
        id: 'complete',
        name: 'Complete',
        description: 'User completes their purchase',
        actions: ['Review order', 'Enter payment', 'Confirm purchase'],
        touchpoints: ['Checkout', 'Payment form', 'Confirmation'],
        emotions: {
          current: 4,
          target: 5,
          description: 'Satisfied with quick completion'
        },
        painPoints: ['Payment issues', 'Form errors', 'Confirmation delays'],
        opportunities: ['Multiple payment options', 'Error prevention', 'Instant confirmation'],
        metrics: ['Checkout completion', 'Payment success', 'Customer satisfaction']
      }
    ]
  },
  'support-seeker': {
    id: 'support-seeker',
    name: 'Support Seeker Journey',
    persona: 'senior-citizen',
    scenario: 'Robert needs help with a product he purchased',
    goal: 'Get help and resolve their issue quickly',
    duration: '10-20 minutes',
    successRate: 70,
    priority: 'medium',
    status: 'current',
    stages: [
      {
        id: 'problem',
        name: 'Problem Identification',
        description: 'User identifies they have a problem',
        actions: ['Notice issue', 'Try to solve', 'Seek help'],
        touchpoints: ['Product usage', 'Help documentation', 'Support page'],
        emotions: {
          current: -2,
          target: 2,
          description: 'Frustrated and confused'
        },
        painPoints: ['Unclear error messages', 'Hard to find help', 'Complex instructions'],
        opportunities: ['Clear error messages', 'Easy help access', 'Simple instructions'],
        metrics: ['Error rate', 'Help page visits', 'Support requests']
      },
      {
        id: 'search',
        name: 'Search for Help',
        description: 'User searches for solutions',
        actions: ['Search help center', 'Browse articles', 'Try solutions'],
        touchpoints: ['Help center', 'Search results', 'Knowledge base'],
        emotions: {
          current: -1,
          target: 3,
          description: 'Hopeful but still confused'
        },
        painPoints: ['Poor search results', 'Outdated information', 'Complex solutions'],
        opportunities: ['Better search', 'Updated content', 'Step-by-step guides'],
        metrics: ['Search success rate', 'Article views', 'Solution effectiveness']
      },
      {
        id: 'contact',
        name: 'Contact Support',
        description: 'User contacts support for help',
        actions: ['Fill contact form', 'Wait for response', 'Communicate with support'],
        touchpoints: ['Contact form', 'Email', 'Phone support'],
        emotions: {
          current: 0,
          target: 4,
          description: 'Relieved to get human help'
        },
        painPoints: ['Long wait times', 'Unclear responses', 'Multiple contacts needed'],
        opportunities: ['Quick response', 'Clear communication', 'First-call resolution'],
        metrics: ['Response time', 'Resolution rate', 'Customer satisfaction']
      },
      {
        id: 'resolution',
        name: 'Resolution',
        description: 'User gets their issue resolved',
        actions: ['Receive solution', 'Test solution', 'Confirm resolution'],
        touchpoints: ['Solution delivery', 'Product testing', 'Confirmation'],
        emotions: {
          current: 4,
          target: 5,
          description: 'Satisfied and relieved'
        },
        painPoints: ['Incomplete solution', 'Recurring issues', 'Poor follow-up'],
        opportunities: ['Complete solution', 'Prevention tips', 'Follow-up support'],
        metrics: ['Resolution rate', 'Recurrence rate', 'Customer satisfaction']
      }
    ]
  }
};

// User Journey System Manager
export class UserJourneyManager {
  private personas: Map<string, UserPersona> = new Map();
  private journeys: Map<string, UserJourney> = new Map();

  constructor() {
    this.initializePersonas();
    this.initializeJourneys();
  }

  private initializePersonas(): void {
    Object.entries(USER_PERSONAS).forEach(([key, persona]) => {
      this.personas.set(key, persona);
    });
  }

  private initializeJourneys(): void {
    Object.entries(USER_JOURNEYS).forEach(([key, journey]) => {
      this.journeys.set(key, journey);
    });
  }

  // Get persona
  getPersona(id: string): UserPersona | undefined {
    return this.personas.get(id);
  }

  // Get all personas
  getAllPersonas(): UserPersona[] {
    return Array.from(this.personas.values());
  }

  // Get personas by type
  getPersonasByType(type: string): UserPersona[] {
    return Array.from(this.personas.values()).filter(persona => 
      persona.type === type
    );
  }

  // Get journey
  getJourney(id: string): UserJourney | undefined {
    return this.journeys.get(id);
  }

  // Get all journeys
  getAllJourneys(): UserJourney[] {
    return Array.from(this.journeys.values());
  }

  // Get journeys by persona
  getJourneysByPersona(personaId: string): UserJourney[] {
    return Array.from(this.journeys.values()).filter(journey => 
      journey.persona === personaId
    );
  }

  // Get journeys by priority
  getJourneysByPriority(priority: string): UserJourney[] {
    return Array.from(this.journeys.values()).filter(journey => 
      journey.priority === priority
    );
  }

  // Calculate journey health score
  calculateJourneyHealthScore(journeyId: string): number {
    const journey = this.journeys.get(journeyId);
    if (!journey) return 0;

    const stages = journey.stages;
    const totalStages = stages.length;
    const positiveEmotions = stages.filter(stage => stage.emotions.current > 0).length;
    const targetEmotions = stages.filter(stage => stage.emotions.current >= stage.emotions.target).length;
    
    const emotionScore = (positiveEmotions / totalStages) * 50;
    const targetScore = (targetEmotions / totalStages) * 50;
    
    return Math.round(emotionScore + targetScore);
  }

  // Generate journey insights
  generateJourneyInsights(journeyId: string): object {
    const journey = this.journeys.get(journeyId);
    if (!journey) return {};

    const insights = {
      journey,
      healthScore: this.calculateJourneyHealthScore(journeyId),
      criticalStages: [] as string[],
      opportunities: [] as string[],
      painPoints: [] as string[],
      recommendations: [] as string[]
    };

    journey.stages.forEach(stage => {
      if (stage.emotions.current < 0) {
        insights.criticalStages.push(stage.name);
      }
      if (stage.opportunities.length > 0) {
        insights.opportunities.push(...stage.opportunities);
      }
      if (stage.painPoints.length > 0) {
        insights.painPoints.push(...stage.painPoints);
      }
    });

    // Generate recommendations
    if (insights.criticalStages.length > 0) {
      insights.recommendations.push(`Focus on improving ${insights.criticalStages.join(', ')} stages`);
    }
    if (insights.painPoints.length > 0) {
      insights.recommendations.push(`Address pain points: ${insights.painPoints.slice(0, 3).join(', ')}`);
    }
    if (insights.opportunities.length > 0) {
      insights.recommendations.push(`Leverage opportunities: ${insights.opportunities.slice(0, 3).join(', ')}`);
    }

    return insights;
  }

  // Generate persona insights
  generatePersonaInsights(personaId: string): object {
    const persona = this.personas.get(personaId);
    if (!persona) return {};

    const journeys = this.getJourneysByPersona(personaId);
    const avgSuccessRate = journeys.reduce((sum, journey) => sum + journey.successRate, 0) / journeys.length;

    return {
      persona,
      totalJourneys: journeys.length,
      averageSuccessRate: Math.round(avgSuccessRate),
      primaryGoals: persona.psychographics.goals,
      mainPainPoints: persona.psychographics.painPoints,
      technicalRequirements: persona.technicalProfile.accessibility,
      recommendations: [
        `Design for ${persona.technicalProfile.experience} users`,
        `Focus on ${persona.psychographics.goals.join(', ')}`,
        `Address ${persona.psychographics.painPoints.join(', ')}`,
        `Ensure ${persona.technicalProfile.accessibility.join(', ')} support`
      ]
    };
  }

  // Generate journey comparison
  generateJourneyComparison(journeyIds: string[]): object {
    const journeys = journeyIds.map(id => this.journeys.get(id)).filter(Boolean) as UserJourney[];
    
    const comparison = {
      journeys: journeys.map(journey => ({
        id: journey.id,
        name: journey.name,
        successRate: journey.successRate,
        healthScore: this.calculateJourneyHealthScore(journey.id),
        duration: journey.duration,
        priority: journey.priority
      })),
      averageSuccessRate: Math.round(journeys.reduce((sum, journey) => sum + journey.successRate, 0) / journeys.length),
      averageHealthScore: Math.round(journeys.reduce((sum, journey) => sum + this.calculateJourneyHealthScore(journey.id), 0) / journeys.length),
      recommendations: [] as string[]
    };

    // Generate recommendations based on comparison
    const lowSuccessJourneys = journeys.filter(journey => journey.successRate < 70);
    if (lowSuccessJourneys.length > 0) {
      comparison.recommendations.push(`Improve success rate for: ${lowSuccessJourneys.map(j => j.name).join(', ')}`);
    }

    const lowHealthJourneys = journeys.filter(journey => this.calculateJourneyHealthScore(journey.id) < 60);
    if (lowHealthJourneys.length > 0) {
      comparison.recommendations.push(`Improve health score for: ${lowHealthJourneys.map(j => j.name).join(', ')}`);
    }

    return comparison;
  }

  // Generate journey recommendations
  getJourneyRecommendations(): string[] {
    const recommendations: string[] = [];
    const journeys = Array.from(this.journeys.values());

    // Check for low success rates
    const lowSuccessJourneys = journeys.filter(journey => journey.successRate < 70);
    if (lowSuccessJourneys.length > 0) {
      recommendations.push(`Improve success rate for ${lowSuccessJourneys.length} journeys`);
    }

    // Check for critical stages
    const criticalJourneys = journeys.filter(journey => 
      journey.stages.some(stage => stage.emotions.current < -2)
    );
    if (criticalJourneys.length > 0) {
      recommendations.push(`Address critical stages in ${criticalJourneys.length} journeys`);
    }

    // Check for missing personas
    const personaTypes = ['primary', 'secondary', 'negative'];
    const existingTypes = [...new Set(journeys.map(j => this.personas.get(j.persona)?.type).filter(Boolean))];
    const missingTypes = personaTypes.filter(type => !existingTypes.includes(type));
    if (missingTypes.length > 0) {
      recommendations.push(`Create journeys for ${missingTypes.join(', ')} personas`);
    }

    return recommendations;
  }
}

// Export user journey manager
export const userJourney = new UserJourneyManager();
