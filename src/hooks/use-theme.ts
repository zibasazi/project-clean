'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  systemTheme: 'light' | 'dark';
  resolvedTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const storageKey = 'theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('system');
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Get stored theme
    const storedTheme = localStorage.getItem(storageKey) as Theme;
    if (storedTheme && ['light', 'dark', 'system'].includes(storedTheme)) {
      setTheme(storedTheme);
    }

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');

    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    const resolvedTheme = theme === 'system' ? systemTheme : theme;
    root.classList.add(resolvedTheme);
  }, [theme, systemTheme]);

  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      localStorage.setItem(storageKey, newTheme);
      setTheme(newTheme);
    },
    systemTheme,
    resolvedTheme: theme === 'system' ? systemTheme : theme
  };

  return (
    <ThemeContext.Provider value={value}>
      <div data-theme={theme} data-resolved-theme={theme === 'system' ? systemTheme : theme}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Hook for theme-aware colors
export function useThemeColors() {
  const { resolvedTheme } = useTheme();

  const colors = {
    light: {
      background: 'bg-white',
      foreground: 'text-gray-900',
      muted: 'bg-gray-50',
      mutedForeground: 'text-gray-500',
      border: 'border-gray-200',
      input: 'bg-white',
      ring: 'ring-gray-950',
      primary: 'bg-blue-600',
      primaryForeground: 'text-white',
      secondary: 'bg-gray-100',
      secondaryForeground: 'text-gray-900',
      destructive: 'bg-red-500',
      destructiveForeground: 'text-white',
      accent: 'bg-gray-100',
      accentForeground: 'text-gray-900',
      popover: 'bg-white',
      popoverForeground: 'text-gray-950',
      card: 'bg-white',
      cardForeground: 'text-gray-950',
    },
    dark: {
      background: 'bg-gray-950',
      foreground: 'text-gray-50',
      muted: 'bg-gray-800',
      mutedForeground: 'text-gray-400',
      border: 'border-gray-800',
      input: 'bg-gray-950',
      ring: 'ring-gray-300',
      primary: 'bg-blue-600',
      primaryForeground: 'text-white',
      secondary: 'bg-gray-800',
      secondaryForeground: 'text-gray-50',
      destructive: 'bg-red-500',
      destructiveForeground: 'text-white',
      accent: 'bg-gray-800',
      accentForeground: 'text-gray-50',
      popover: 'bg-gray-950',
      popoverForeground: 'text-gray-50',
      card: 'bg-gray-950',
      cardForeground: 'text-gray-50',
    }
  };

  return colors[resolvedTheme];
}

// Hook for theme-aware CSS variables
export function useThemeCSS() {
  const { resolvedTheme } = useTheme();

  const cssVariables = {
    light: {
      '--background': '0 0% 100%',
      '--foreground': '222.2 84% 4.9%',
      '--card': '0 0% 100%',
      '--card-foreground': '222.2 84% 4.9%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '222.2 84% 4.9%',
      '--primary': '221.2 83.2% 53.3%',
      '--primary-foreground': '210 40% 98%',
      '--secondary': '210 40% 96%',
      '--secondary-foreground': '222.2 84% 4.9%',
      '--muted': '210 40% 96%',
      '--muted-foreground': '215.4 16.3% 46.9%',
      '--accent': '210 40% 96%',
      '--accent-foreground': '222.2 84% 4.9%',
      '--destructive': '0 84.2% 60.2%',
      '--destructive-foreground': '210 40% 98%',
      '--border': '214.3 31.8% 91.4%',
      '--input': '214.3 31.8% 91.4%',
      '--ring': '222.2 84% 4.9%',
    },
    dark: {
      '--background': '222.2 84% 4.9%',
      '--foreground': '210 40% 98%',
      '--card': '222.2 84% 4.9%',
      '--card-foreground': '210 40% 98%',
      '--popover': '222.2 84% 4.9%',
      '--popover-foreground': '210 40% 98%',
      '--primary': '217.2 91.2% 59.8%',
      '--primary-foreground': '222.2 84% 4.9%',
      '--secondary': '217.2 32.6% 17.5%',
      '--secondary-foreground': '210 40% 98%',
      '--muted': '217.2 32.6% 17.5%',
      '--muted-foreground': '215 20.2% 65.1%',
      '--accent': '217.2 32.6% 17.5%',
      '--accent-foreground': '210 40% 98%',
      '--destructive': '0 62.8% 30.6%',
      '--destructive-foreground': '210 40% 98%',
      '--border': '217.2 32.6% 17.5%',
      '--input': '217.2 32.6% 17.5%',
      '--ring': '224.3 76.3% 94.1%',
    }
  };

  return cssVariables[resolvedTheme];
}

// Utility function to toggle theme
export function toggleTheme() {
  const currentTheme = localStorage.getItem(storageKey) as Theme;
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  localStorage.setItem(storageKey, newTheme);
  return newTheme;
}

// Utility function to get theme from localStorage
export function getStoredTheme(): Theme {
  const stored = localStorage.getItem(storageKey);
  return (stored as Theme) || 'system';
}

// Utility function to set theme in localStorage
export function setStoredTheme(theme: Theme) {
  localStorage.setItem(storageKey, theme);
}