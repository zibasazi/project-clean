// Advanced Keyboard Navigation System - Accessibility & Usability
export interface KeyboardShortcut {
  id: string;
  name: string;
  key: string;
  description: string;
  category: 'navigation' | 'action' | 'accessibility' | 'system';
  element: string;
  implementation: string;
  testing: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface KeyboardTest {
  id: string;
  name: string;
  description: string;
  steps: string[];
  expectedResult: string;
  tools: string[];
  frequency: 'continuous' | 'daily' | 'weekly' | 'monthly';
}

export interface KeyboardIssue {
  id: string;
  shortcutId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  element: string;
  page: string;
  issue: string;
  solution: string;
  status: 'open' | 'in-progress' | 'resolved' | 'false-positive';
  createdAt: Date;
  updatedAt: Date;
}

// Keyboard Shortcuts
export const KEYBOARD_SHORTCUTS: Record<string, KeyboardShortcut> = {
  'tab-navigation': {
    id: 'tab-navigation',
    name: 'Tab Navigation',
    key: 'Tab',
    description: 'Navigate to next focusable element',
    category: 'navigation',
    element: 'All focusable elements',
    implementation: 'Use tabindex and focus management',
    testing: [
      'Press Tab to navigate forward',
      'Verify focus indicators',
      'Check tab order'
    ],
    priority: 'critical'
  },
  'shift-tab-navigation': {
    id: 'shift-tab-navigation',
    name: 'Shift+Tab Navigation',
    key: 'Shift+Tab',
    description: 'Navigate to previous focusable element',
    category: 'navigation',
    element: 'All focusable elements',
    implementation: 'Use tabindex and focus management',
    testing: [
      'Press Shift+Tab to navigate backward',
      'Verify focus indicators',
      'Check reverse tab order'
    ],
    priority: 'critical'
  },
  'enter-activation': {
    id: 'enter-activation',
    name: 'Enter Activation',
    key: 'Enter',
    description: 'Activate focused element',
    category: 'action',
    element: 'Buttons, links, form controls',
    implementation: 'Handle keydown/keyup events for Enter key',
    testing: [
      'Press Enter on buttons',
      'Press Enter on links',
      'Press Enter on form controls'
    ],
    priority: 'critical'
  },
  'space-activation': {
    id: 'space-activation',
    name: 'Space Activation',
    key: 'Space',
    description: 'Activate focused element (buttons, checkboxes)',
    category: 'action',
    element: 'Buttons, checkboxes, radio buttons',
    implementation: 'Handle keydown/keyup events for Space key',
    testing: [
      'Press Space on buttons',
      'Press Space on checkboxes',
      'Press Space on radio buttons'
    ],
    priority: 'critical'
  },
  'escape-close': {
    id: 'escape-close',
    name: 'Escape Close',
    key: 'Escape',
    description: 'Close modals, menus, and overlays',
    category: 'action',
    element: 'Modals, dropdowns, tooltips',
    implementation: 'Handle keydown events for Escape key',
    testing: [
      'Press Escape to close modals',
      'Press Escape to close dropdowns',
      'Press Escape to close tooltips'
    ],
    priority: 'high'
  },
  'arrow-navigation': {
    id: 'arrow-navigation',
    name: 'Arrow Key Navigation',
    key: 'Arrow Keys',
    description: 'Navigate within components (menus, lists, grids)',
    category: 'navigation',
    element: 'Menus, lists, grids, carousels',
    implementation: 'Handle keydown events for arrow keys',
    testing: [
      'Use arrow keys in menus',
      'Use arrow keys in lists',
      'Use arrow keys in grids'
    ],
    priority: 'high'
  },
  'home-end-navigation': {
    id: 'home-end-navigation',
    name: 'Home/End Navigation',
    key: 'Home/End',
    description: 'Navigate to first/last element in a group',
    category: 'navigation',
    element: 'Lists, menus, grids',
    implementation: 'Handle keydown events for Home/End keys',
    testing: [
      'Press Home to go to first item',
      'Press End to go to last item',
      'Verify navigation works correctly'
    ],
    priority: 'medium'
  },
  'skip-links': {
    id: 'skip-links',
    name: 'Skip Links',
    key: 'Tab (first focus)',
    description: 'Skip to main content or navigation',
    category: 'accessibility',
    element: 'Skip links',
    implementation: 'Provide visible skip links at page start',
    testing: [
      'Tab to first element (skip link)',
      'Press Enter on skip link',
      'Verify skip functionality'
    ],
    priority: 'high'
  },
  'focus-trapping': {
    id: 'focus-trapping',
    name: 'Focus Trapping',
    key: 'Tab/Shift+Tab',
    description: 'Trap focus within modals and overlays',
    category: 'accessibility',
    element: 'Modals, overlays, dialogs',
    implementation: 'Manage focus within modal boundaries',
    testing: [
      'Open modal and test focus trapping',
      'Verify focus stays within modal',
      'Test focus restoration on close'
    ],
    priority: 'high'
  },
  'custom-shortcuts': {
    id: 'custom-shortcuts',
    name: 'Custom Shortcuts',
    key: 'Various',
    description: 'Application-specific keyboard shortcuts',
    category: 'system',
    element: 'Application features',
    implementation: 'Define and implement custom shortcuts',
    testing: [
      'Test all custom shortcuts',
      'Verify shortcut conflicts',
      'Check shortcut documentation'
    ],
    priority: 'medium'
  }
};

// Keyboard Tests
export const KEYBOARD_TESTS: Record<string, KeyboardTest> = {
  'basic-navigation-test': {
    id: 'basic-navigation-test',
    name: 'Basic Navigation Test',
    description: 'Test basic keyboard navigation functionality',
    steps: [
      'Navigate through all focusable elements using Tab',
      'Navigate backward using Shift+Tab',
      'Activate elements using Enter and Space',
      'Test focus indicators visibility'
    ],
    expectedResult: 'All elements are navigable and activatable via keyboard',
    tools: ['Keyboard', 'Screen reader'],
    frequency: 'continuous'
  },
  'modal-navigation-test': {
    id: 'modal-navigation-test',
    name: 'Modal Navigation Test',
    description: 'Test keyboard navigation within modals',
    steps: [
      'Open modal and test focus trapping',
      'Navigate within modal using Tab',
      'Test Escape key to close modal',
      'Verify focus restoration after close'
    ],
    expectedResult: 'Modal navigation works correctly with focus trapping',
    tools: ['Keyboard', 'Screen reader'],
    frequency: 'weekly'
  },
  'menu-navigation-test': {
    id: 'menu-navigation-test',
    name: 'Menu Navigation Test',
    description: 'Test keyboard navigation in menus',
    steps: [
      'Open menu and test arrow key navigation',
      'Test Enter/Space to activate items',
      'Test Escape to close menu',
      'Test Home/End navigation'
    ],
    expectedResult: 'Menu navigation works with all keyboard methods',
    tools: ['Keyboard', 'Screen reader'],
    frequency: 'weekly'
  },
  'form-navigation-test': {
    id: 'form-navigation-test',
    name: 'Form Navigation Test',
    description: 'Test keyboard navigation in forms',
    steps: [
      'Navigate through form fields using Tab',
      'Test form validation with keyboard',
      'Test form submission with Enter',
      'Test error handling with keyboard'
    ],
    expectedResult: 'Form navigation and interaction work correctly',
    tools: ['Keyboard', 'Screen reader'],
    frequency: 'weekly'
  }
};

// Keyboard Navigation Manager
export class KeyboardNavigationManager {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();
  private tests: Map<string, KeyboardTest> = new Map();
  private issues: Map<string, KeyboardIssue> = new Map();

  constructor() {
    this.initializeShortcuts();
    this.initializeTests();
  }

  private initializeShortcuts(): void {
    Object.entries(KEYBOARD_SHORTCUTS).forEach(([key, shortcut]) => {
      this.shortcuts.set(key, shortcut);
    });
  }

  private initializeTests(): void {
    Object.entries(KEYBOARD_TESTS).forEach(([key, test]) => {
      this.tests.set(key, test);
    });
  }

  // Get shortcut
  getShortcut(id: string): KeyboardShortcut | undefined {
    return this.shortcuts.get(id);
  }

  // Get all shortcuts
  getAllShortcuts(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  // Get shortcuts by category
  getShortcutsByCategory(category: string): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values()).filter(shortcut => 
      shortcut.category === category
    );
  }

  // Get shortcuts by priority
  getShortcutsByPriority(priority: string): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values()).filter(shortcut => 
      shortcut.priority === priority
    );
  }

  // Get test
  getTest(id: string): KeyboardTest | undefined {
    return this.tests.get(id);
  }

  // Get all tests
  getAllTests(): KeyboardTest[] {
    return Array.from(this.tests.values());
  }

  // Add issue
  addIssue(issue: KeyboardIssue): void {
    this.issues.set(issue.id, issue);
  }

  // Get issues by severity
  getIssuesBySeverity(severity: string): KeyboardIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.severity === severity
    );
  }

  // Get issues by status
  getIssuesByStatus(status: string): KeyboardIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.status === status
    );
  }

  // Calculate keyboard accessibility score
  calculateAccessibilityScore(): number {
    const shortcuts = Array.from(this.shortcuts.values());
    const totalShortcuts = shortcuts.length;
    
    if (totalShortcuts === 0) return 0;

    const workingShortcuts = shortcuts.filter(shortcut => {
      const shortcutIssues = Array.from(this.issues.values()).filter(issue => 
        issue.shortcutId === shortcut.id && issue.status !== 'resolved'
      );
      return shortcutIssues.length === 0;
    });

    return Math.round((workingShortcuts.length / totalShortcuts) * 100);
  }

  // Generate keyboard navigation report
  generateKeyboardReport(): object {
    const shortcuts = Array.from(this.shortcuts.values());
    const issues = Array.from(this.issues.values());
    
    const report = {
      accessibilityScore: this.calculateAccessibilityScore(),
      totalShortcuts: shortcuts.length,
      totalIssues: issues.length,
      shortcutsByCategory: {
        navigation: shortcuts.filter(s => s.category === 'navigation').length,
        action: shortcuts.filter(s => s.category === 'action').length,
        accessibility: shortcuts.filter(s => s.category === 'accessibility').length,
        system: shortcuts.filter(s => s.category === 'system').length
      },
      issuesBySeverity: {
        critical: issues.filter(i => i.severity === 'critical').length,
        high: issues.filter(i => i.severity === 'high').length,
        medium: issues.filter(i => i.severity === 'medium').length,
        low: issues.filter(i => i.severity === 'low').length
      },
      issuesByStatus: {
        open: issues.filter(i => i.status === 'open').length,
        inProgress: issues.filter(i => i.status === 'in-progress').length,
        resolved: issues.filter(i => i.status === 'resolved').length
      },
      recommendations: this.generateKeyboardRecommendations(issues)
    };

    return report;
  }

  // Generate keyboard recommendations
  private generateKeyboardRecommendations(issues: KeyboardIssue[]): string[] {
    const recommendations: string[] = [];
    
    const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved');
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical keyboard navigation issues`);
    }

    const highIssues = issues.filter(i => i.severity === 'high' && i.status !== 'resolved');
    if (highIssues.length > 0) {
      recommendations.push(`Prioritize ${highIssues.length} high-severity keyboard issues`);
    }

    const navigationIssues = issues.filter(i => 
      shortcuts.find(s => s.id === i.shortcutId)?.category === 'navigation' && i.status !== 'resolved'
    );
    if (navigationIssues.length > 0) {
      recommendations.push(`Improve keyboard navigation - ${navigationIssues.length} issues found`);
    }

    recommendations.push('Implement comprehensive keyboard testing');
    recommendations.push('Train development team on keyboard accessibility');
    recommendations.push('Document keyboard shortcuts for users');

    return recommendations;
  }

  // Get keyboard recommendations
  getKeyboardRecommendations(): string[] {
    const recommendations: string[] = [];
    const shortcuts = Array.from(this.shortcuts.values());
    const issues = Array.from(this.issues.values());

    // Check for critical shortcuts
    const criticalShortcuts = shortcuts.filter(s => s.priority === 'critical');
    const criticalIssues = issues.filter(i => 
      criticalShortcuts.some(s => s.id === i.shortcutId) && i.status !== 'resolved'
    );
    if (criticalIssues.length > 0) {
      recommendations.push(`Fix ${criticalIssues.length} critical keyboard shortcuts`);
    }

    // Check for navigation issues
    const navigationIssues = issues.filter(i => 
      shortcuts.find(s => s.id === i.shortcutId)?.category === 'navigation' && i.status !== 'resolved'
    );
    if (navigationIssues.length > 0) {
      recommendations.push(`Improve keyboard navigation - ${navigationIssues.length} issues found`);
    }

    // Check for accessibility issues
    const accessibilityIssues = issues.filter(i => 
      shortcuts.find(s => s.id === i.shortcutId)?.category === 'accessibility' && i.status !== 'resolved'
    );
    if (accessibilityIssues.length > 0) {
      recommendations.push(`Fix keyboard accessibility - ${accessibilityIssues.length} issues found`);
    }

    return recommendations;
  }
}

// Export keyboard navigation manager
export const keyboardNavigation = new KeyboardNavigationManager();
