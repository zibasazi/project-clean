'use client';

export type Theme = 'light' | 'dark' | 'auto';

export interface ThemeConfig {
  theme: Theme;
  systemTheme: 'light' | 'dark';
  isDark: boolean;
}

export class ThemeService {
  private static instance: ThemeService;
  private listeners: Set<(config: ThemeConfig) => void> = new Set();
  private config: ThemeConfig = {
    theme: 'auto',
    systemTheme: 'light',
    isDark: false,
  };

  static getInstance(): ThemeService {
    if (!ThemeService.instance) {
      ThemeService.instance = new ThemeService();
    }
    return ThemeService.instance;
  }

  constructor() {
    this.initialize();
  }

  // Initialize theme service
  private initialize(): void {
    if (typeof window === 'undefined') return;

    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('chat_theme') as Theme;
    if (savedTheme) {
      this.config.theme = savedTheme;
    }

    // Listen for system theme changes
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.config.systemTheme = mediaQuery.matches ? 'dark' : 'light';
      
      mediaQuery.addEventListener('change', (e) => {
        this.config.systemTheme = e.matches ? 'dark' : 'light';
        this.updateTheme();
      });
    }

    this.updateTheme();
  }

  // Subscribe to theme changes
  subscribe(listener: (config: ThemeConfig) => void): () => void {
    this.listeners.add(listener);
    listener(this.config);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Set theme
  setTheme(theme: Theme): void {
    this.config.theme = theme;
    localStorage.setItem('chat_theme', theme);
    this.updateTheme();
  }

  // Get current theme
  getTheme(): Theme {
    return this.config.theme;
  }

  // Get current config
  getConfig(): ThemeConfig {
    return { ...this.config };
  }

  // Toggle theme
  toggleTheme(): void {
    const newTheme = this.config.isDark ? 'light' : 'dark';
    this.setTheme(newTheme);
  }

  // Update theme
  private updateTheme(): void {
    const { theme, systemTheme } = this.config;
    
    let isDark = false;
    if (theme === 'dark') {
      isDark = true;
    } else if (theme === 'light') {
      isDark = false;
    } else { // auto
      isDark = systemTheme === 'dark';
    }

    this.config.isDark = isDark;

    // Apply theme to document
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }

    // Notify listeners
    this.notifyListeners();
  }

  // Notify listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener({ ...this.config });
      } catch (error) {
        console.error('Error notifying theme listener:', error);
      }
    });
  }
}

export const themeService = ThemeService.getInstance();
