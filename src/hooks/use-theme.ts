'use client';

import { useState, useEffect, useCallback } from 'react';

export type Theme = 'light' | 'dark' | 'system';

export interface ThemeConfig {
  theme: Theme;
  systemTheme: 'light' | 'dark';
  resolvedTheme: 'light' | 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('system');
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  // Get system theme
  const getSystemTheme = useCallback(() => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }, []);

  // Resolve theme based on current setting
  const resolveTheme = useCallback((currentTheme: Theme, currentSystemTheme: 'light' | 'dark') => {
    if (currentTheme === 'system') {
      return currentSystemTheme;
    }
    return currentTheme;
  }, []);

  // Apply theme to document
  const applyTheme = useCallback((newTheme: 'light' | 'dark') => {
    if (typeof window === 'undefined') return;

    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(newTheme);
    
    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', newTheme === 'dark' ? '#1f2937' : '#ffffff');
    }
  }, []);

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    const currentSystemTheme = getSystemTheme();
    
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      setTheme(savedTheme);
    }
    
    setSystemTheme(currentSystemTheme);
  }, [getSystemTheme]);

  // Update resolved theme when theme or system theme changes
  useEffect(() => {
    const newResolvedTheme = resolveTheme(theme, systemTheme);
    setResolvedTheme(newResolvedTheme);
    applyTheme(newResolvedTheme);
  }, [theme, systemTheme, resolveTheme, applyTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      const newSystemTheme = e.matches ? 'dark' : 'light';
      setSystemTheme(newSystemTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Set theme function
  const setThemeValue = useCallback((newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  }, []);

  // Toggle between light and dark
  const toggleTheme = useCallback(() => {
    if (theme === 'light') {
      setThemeValue('dark');
    } else if (theme === 'dark') {
      setThemeValue('system');
    } else {
      setThemeValue('light');
    }
  }, [theme, setThemeValue]);

  // Cycle through themes
  const cycleTheme = useCallback(() => {
    const themes: Theme[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setThemeValue(themes[nextIndex]);
  }, [theme, setThemeValue]);

  return {
    theme,
    systemTheme,
    resolvedTheme,
    setTheme: setThemeValue,
    toggleTheme,
    cycleTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
    isSystem: theme === 'system'
  };
}

// Theme provider component
export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
  attribute?: string;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'theme',
  attribute = 'class',
  enableSystem = true,
  disableTransitionOnChange = false
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem(storageKey) as Theme;
    if (stored && ['light', 'dark', 'system'].includes(stored)) {
      setTheme(stored);
    }
  }, [storageKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const getSystemTheme = () => {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };

    setSystemTheme(getSystemTheme());

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setSystemTheme(getSystemTheme());
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = window.document.documentElement;
    const resolvedTheme = theme === 'system' ? systemTheme : theme;

    if (disableTransitionOnChange) {
      const css = document.createElement('style');
      css.appendChild(
        document.createTextNode(
          `*{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}`
        )
      );
      document.head.appendChild(css);

      root.classList.remove('light', 'dark');
      root.classList.add(resolvedTheme);

      const _ = window.getComputedStyle(css).opacity;
      document.head.removeChild(css);
    } else {
      root.classList.remove('light', 'dark');
      root.classList.add(resolvedTheme);
    }
  }, [theme, systemTheme, disableTransitionOnChange]);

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
    <div data-theme={theme} data-resolved-theme={theme === 'system' ? systemTheme : theme}>
      {children}
    </div>
  );
}

// Hook for theme-aware colors
export function useThemeColors() {
  const { resolvedTheme } = useTheme();

  const colors = {
    light: {
      background: 'bg-white',
      foreground: 'text-gray-900',
      muted: 'bg-gray-100',
      mutedForeground: 'text-gray-500',
      border: 'border-gray-200',
      input: 'bg-white border-gray-300',
      primary: 'bg-blue-600',
      primaryForeground: 'text-white',
      secondary: 'bg-gray-100',
      secondaryForeground: 'text-gray-900',
      accent: 'bg-gray-100',
      accentForeground: 'text-gray-900',
      destructive: 'bg-red-600',
      destructiveForeground: 'text-white',
      ring: 'ring-blue-600'
    },
    dark: {
      background: 'bg-gray-900',
      foreground: 'text-white',
      muted: 'bg-gray-800',
      mutedForeground: 'text-gray-400',
      border: 'border-gray-700',
      input: 'bg-gray-800 border-gray-600',
      primary: 'bg-blue-600',
      primaryForeground: 'text-white',
      secondary: 'bg-gray-800',
      secondaryForeground: 'text-gray-100',
      accent: 'bg-gray-800',
      accentForeground: 'text-gray-100',
      destructive: 'bg-red-600',
      destructiveForeground: 'text-white',
      ring: 'ring-blue-600'
    }
  };

  return colors[resolvedTheme];
}

// Hook for theme-aware CSS variables
export function useThemeVariables() {
  const { resolvedTheme } = useTheme();

  const variables = {
    light: {
      '--background': '0 0% 100%',
      '--foreground': '222.2 84% 4.9%',
      '--muted': '210 40% 98%',
      '--muted-foreground': '215.4 16.3% 46.9%',
      '--border': '214.3 31.8% 91.4%',
      '--input': '214.3 31.8% 91.4%',
      '--primary': '221.2 83.2% 53.3%',
      '--primary-foreground': '210 40% 98%',
      '--secondary': '210 40% 98%',
      '--secondary-foreground': '222.2 84% 4.9%',
      '--accent': '210 40% 98%',
      '--accent-foreground': '222.2 84% 4.9%',
      '--destructive': '0 84.2% 60.2%',
      '--destructive-foreground': '210 40% 98%',
      '--ring': '221.2 83.2% 53.3%'
    },
    dark: {
      '--background': '222.2 84% 4.9%',
      '--foreground': '210 40% 98%',
      '--muted': '217.2 32.6% 17.5%',
      '--muted-foreground': '215 20.2% 65.1%',
      '--border': '217.2 32.6% 17.5%',
      '--input': '217.2 32.6% 17.5%',
      '--primary': '217.2 91.2% 59.8%',
      '--primary-foreground': '222.2 84% 4.9%',
      '--secondary': '217.2 32.6% 17.5%',
      '--secondary-foreground': '210 40% 98%',
      '--accent': '217.2 32.6% 17.5%',
      '--accent-foreground': '210 40% 98%',
      '--destructive': '0 62.8% 30.6%',
      '--destructive-foreground': '210 40% 98%',
      '--ring': '217.2 91.2% 59.8%'
    }
  };

  return variables[resolvedTheme];
}
