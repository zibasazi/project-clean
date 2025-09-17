// UX Heuristics System - Usability Evaluation
export interface Heuristic {
  id: string;
  name: string;
  description: string;
  category: 'visibility' | 'match' | 'control' | 'consistency' | 'error' | 'recognition' | 'flexibility' | 'aesthetic' | 'help' | 'accessibility';
  principle: string;
  examples: string[];
  violations: string[];
  score: number; // 1-5 scale
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface HeuristicEvaluation {
  id: string;
  heuristicId: string;
  page: string;
  score: number;
  comments: string;
  evidence: string[];
  recommendations: string[];
  evaluator: string;
  date: Date;
}

// Nielsen's 10 Usability Heuristics
export const UX_HEURISTICS: Record<string, Heuristic> = {
  'visibility-system-status': {
    id: 'visibility-system-status',
    name: 'Visibility of System Status',
    description: 'The system should always keep users informed about what is going on',
    category: 'visibility',
    principle: 'Keep users informed about system status through appropriate feedback',
    examples: [
      'Loading indicators during data processing',
      'Progress bars for multi-step processes',
      'Clear error messages with next steps'
    ],
    violations: [
      'No feedback during long operations',
      'Unclear error states',
      'Missing loading indicators'
    ],
    score: 3,
    priority: 'high'
  },
  'match-system-real-world': {
    id: 'match-system-real-world',
    name: 'Match Between System and Real World',
    description: 'The system should speak the users\' language',
    category: 'match',
    principle: 'Use words, phrases, and concepts familiar to the user',
    examples: [
      'Using familiar icons and terminology',
      'Following real-world conventions',
      'Logical information architecture'
    ],
    violations: [
      'Technical jargon without explanation',
      'Unfamiliar icons without labels',
      'Non-standard navigation patterns'
    ],
    score: 4,
    priority: 'medium'
  },
  'user-control-freedom': {
    id: 'user-control-freedom',
    name: 'User Control and Freedom',
    description: 'Users should be able to easily exit unwanted states',
    category: 'control',
    principle: 'Provide undo and redo functionality and clear exit options',
    examples: [
      'Undo/redo buttons',
      'Clear cancel options',
      'Breadcrumb navigation'
    ],
    violations: [
      'No way to cancel operations',
      'Missing undo functionality',
      'Dead-end pages without back button'
    ],
    score: 2,
    priority: 'high'
  },
  'consistency-standards': {
    id: 'consistency-standards',
    name: 'Consistency and Standards',
    description: 'Users should not have to wonder whether different words mean the same thing',
    category: 'consistency',
    principle: 'Follow platform conventions and maintain consistency',
    examples: [
      'Consistent button styles',
      'Standard navigation patterns',
      'Uniform color coding'
    ],
    violations: [
      'Inconsistent button styles',
      'Different navigation patterns on same site',
      'Inconsistent terminology'
    ],
    score: 3,
    priority: 'medium'
  },
  'error-prevention': {
    id: 'error-prevention',
    name: 'Error Prevention',
    description: 'Good error messages are important, but the best designs prevent problems',
    category: 'error',
    principle: 'Prevent errors before they occur through good design',
    examples: [
      'Form validation before submission',
      'Confirmation dialogs for destructive actions',
      'Input constraints and formatting'
    ],
    violations: [
      'No form validation',
      'Destructive actions without confirmation',
      'Unclear input requirements'
    ],
    score: 2,
    priority: 'critical'
  },
  'recognition-over-recall': {
    id: 'recognition-over-recall',
    name: 'Recognition Rather Than Recall',
    description: 'Minimize the user\'s memory load',
    category: 'recognition',
    principle: 'Make objects, actions, and options visible',
    examples: [
      'Clear labels and instructions',
      'Recently viewed items',
      'Search history and suggestions'
    ],
    violations: [
      'Hidden functionality',
      'No search history',
      'Unclear navigation options'
    ],
    score: 3,
    priority: 'medium'
  },
  'flexibility-efficiency': {
    id: 'flexibility-efficiency',
    name: 'Flexibility and Efficiency of Use',
    description: 'Accelerators may speed up interaction for expert users',
    category: 'flexibility',
    principle: 'Provide shortcuts and customization options',
    examples: [
      'Keyboard shortcuts',
      'Customizable dashboards',
      'Quick actions and bulk operations'
    ],
    violations: [
      'No keyboard shortcuts',
      'No customization options',
      'Repetitive tasks without shortcuts'
    ],
    score: 2,
    priority: 'low'
  },
  'aesthetic-minimalist': {
    id: 'aesthetic-minimalist',
    name: 'Aesthetic and Minimalist Design',
    description: 'Interfaces should not contain irrelevant information',
    category: 'aesthetic',
    principle: 'Keep the interface clean and focused',
    examples: [
      'Clean, uncluttered layouts',
      'Focused content hierarchy',
      'Minimal distractions'
    ],
    violations: [
      'Cluttered interfaces',
      'Too many competing elements',
      'Unnecessary information'
    ],
    score: 4,
    priority: 'medium'
  },
  'help-users-errors': {
    id: 'help-users-errors',
    name: 'Help Users Recognize, Diagnose, and Recover from Errors',
    description: 'Error messages should be expressed in plain language',
    category: 'help',
    principle: 'Provide clear error messages and recovery options',
    examples: [
      'Clear error descriptions',
      'Specific recovery instructions',
      'Helpful error messages'
    ],
    violations: [
      'Cryptic error messages',
      'No recovery instructions',
      'Unhelpful error codes'
    ],
    score: 2,
    priority: 'high'
  },
  'help-documentation': {
    id: 'help-documentation',
    name: 'Help and Documentation',
    description: 'Help should be easy to find and focused on user tasks',
    category: 'help',
    principle: 'Provide helpful documentation and support',
    examples: [
      'Contextual help',
      'Searchable documentation',
      'Video tutorials'
    ],
    violations: [
      'No help documentation',
      'Hard to find help',
      'Outdated information'
    ],
    score: 3,
    priority: 'medium'
  }
};

// UX Heuristics Manager
export class UXHeuristicsManager {
  private heuristics: Map<string, Heuristic> = new Map();
  private evaluations: Map<string, HeuristicEvaluation> = new Map();

  constructor() {
    this.initializeHeuristics();
  }

  private initializeHeuristics(): void {
    Object.entries(UX_HEURISTICS).forEach(([key, heuristic]) => {
      this.heuristics.set(key, heuristic);
    });
  }

  getHeuristic(id: string): Heuristic | undefined {
    return this.heuristics.get(id);
  }

  getAllHeuristics(): Heuristic[] {
    return Array.from(this.heuristics.values());
  }

  getHeuristicsByCategory(category: string): Heuristic[] {
    return Array.from(this.heuristics.values()).filter(heuristic => 
      heuristic.category === category
    );
  }

  getHeuristicsByPriority(priority: string): Heuristic[] {
    return Array.from(this.heuristics.values()).filter(heuristic => 
      heuristic.priority === priority
    );
  }

  addEvaluation(evaluation: HeuristicEvaluation): void {
    this.evaluations.set(evaluation.id, evaluation);
  }

  getEvaluationsByHeuristic(heuristicId: string): HeuristicEvaluation[] {
    return Array.from(this.evaluations.values()).filter(evaluation => 
      evaluation.heuristicId === heuristicId
    );
  }

  calculateOverallScore(): number {
    const heuristics = Array.from(this.heuristics.values());
    const totalScore = heuristics.reduce((sum, heuristic) => sum + heuristic.score, 0);
    return Math.round((totalScore / heuristics.length) * 20); // Convert to percentage
  }

  generateHeuristicReport(): object {
    const heuristics = Array.from(this.heuristics.values());
    const evaluations = Array.from(this.evaluations.values());
    
    const report = {
      overallScore: this.calculateOverallScore(),
      totalHeuristics: heuristics.length,
      totalEvaluations: evaluations.length,
      categoryScores: this.calculateCategoryScores(heuristics),
      criticalIssues: heuristics.filter(h => h.priority === 'critical' && h.score < 3),
      recommendations: this.generateHeuristicRecommendations(heuristics)
    };

    return report;
  }

  private calculateCategoryScores(heuristics: Heuristic[]): Record<string, number> {
    const categories = [...new Set(heuristics.map(h => h.category))];
    const categoryScores: Record<string, number> = {};

    categories.forEach(category => {
      const categoryHeuristics = heuristics.filter(h => h.category === category);
      const totalScore = categoryHeuristics.reduce((sum, h) => sum + h.score, 0);
      categoryScores[category] = Math.round((totalScore / categoryHeuristics.length) * 20);
    });

    return categoryScores;
  }

  private generateHeuristicRecommendations(heuristics: Heuristic[]): string[] {
    const recommendations: string[] = [];
    
    const lowScoreHeuristics = heuristics.filter(h => h.score < 3);
    if (lowScoreHeuristics.length > 0) {
      recommendations.push(`Focus on improving ${lowScoreHeuristics.length} heuristics with low scores`);
    }

    const criticalIssues = heuristics.filter(h => h.priority === 'critical' && h.score < 3);
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical usability issues`);
    }

    const highPriorityIssues = heuristics.filter(h => h.priority === 'high' && h.score < 3);
    if (highPriorityIssues.length > 0) {
      recommendations.push(`Prioritize ${highPriorityIssues.length} high-priority improvements`);
    }

    return recommendations;
  }
}

export const uxHeuristics = new UXHeuristicsManager();
