import { City } from './location-system';

// User preferences interface
export interface UserPreferences {
  location: {
    selectedCities: City[];
    lastUpdated: number;
  };
  filters: {
    category: string;
    sort: 'newest' | 'oldest';
    neighborhood: string | null;
    specificFilters: Record<string, any>;
    lastUpdated: number;
  };
  ui: {
    theme: 'light' | 'dark' | 'system';
    language: 'fa' | 'en';
    lastUpdated: number;
  };
  lastVisit: number;
}

// Default preferences
export const DEFAULT_PREFERENCES: UserPreferences = {
  location: {
    selectedCities: [],
    lastUpdated: 0,
  },
  filters: {
    category: 'all',
    sort: 'newest',
    neighborhood: null,
    specificFilters: {},
    lastUpdated: 0,
  },
  ui: {
    theme: 'system',
    language: 'fa',
    lastUpdated: 0,
  },
  lastVisit: Date.now(),
};

// Cookie configuration
const COOKIE_CONFIG = {
  name: 'user_preferences',
  maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

// Cookie utility functions
export class CookieManager {
  private static instance: CookieManager;
  private preferences: UserPreferences | null = null;
  private listeners: Set<(preferences: UserPreferences) => void> = new Set();

  private constructor() {
    this.loadPreferences();
  }

  public static getInstance(): CookieManager {
    if (!CookieManager.instance) {
      CookieManager.instance = new CookieManager();
    }
    return CookieManager.instance;
  }

  // Load preferences from cookie
  private loadPreferences(): void {
    if (typeof window === 'undefined') return;

    try {
      const cookieValue = this.getCookie(COOKIE_CONFIG.name);
      if (cookieValue) {
        const parsed = JSON.parse(decodeURIComponent(cookieValue));
        this.preferences = { ...DEFAULT_PREFERENCES, ...parsed };
      } else {
        this.preferences = { ...DEFAULT_PREFERENCES };
      }
    } catch (error) {
      console.warn('Failed to load user preferences from cookie:', error);
      this.preferences = { ...DEFAULT_PREFERENCES };
    }
  }

  // Save preferences to cookie
  private savePreferences(): void {
    if (typeof window === 'undefined' || !this.preferences) return;

    try {
      const cookieValue = encodeURIComponent(JSON.stringify(this.preferences));
      this.setCookie(COOKIE_CONFIG.name, cookieValue, COOKIE_CONFIG);
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to save user preferences to cookie:', error);
    }
  }

  // Get cookie value
  private getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
    
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  }

  // Set cookie
  private setCookie(name: string, value: string, options: any): void {
    if (typeof document === 'undefined') return;

    let cookieString = `${name}=${value}`;
    
    if (options.maxAge) {
      cookieString += `; max-age=${Math.floor(options.maxAge / 1000)}`;
    }
    
    if (options.path) {
      cookieString += `; path=${options.path}`;
    }
    
    if (options.secure) {
      cookieString += `; secure`;
    }
    
    if (options.sameSite) {
      cookieString += `; samesite=${options.sameSite}`;
    }

    document.cookie = cookieString;
  }

  // Get current preferences
  public getPreferences(): UserPreferences {
    if (!this.preferences) {
      this.loadPreferences();
    }
    return this.preferences || { ...DEFAULT_PREFERENCES };
  }

  // Update location preferences
  public updateLocation(selectedCities: City[]): void {
    if (!this.preferences) {
      this.preferences = { ...DEFAULT_PREFERENCES };
    }

    this.preferences.location = {
      selectedCities,
      lastUpdated: Date.now(),
    };

    this.savePreferences();
  }

  // Update filter preferences
  public updateFilters(filters: Partial<UserPreferences['filters']>): void {
    if (!this.preferences) {
      this.preferences = { ...DEFAULT_PREFERENCES };
    }

    this.preferences.filters = {
      ...this.preferences.filters,
      ...filters,
      lastUpdated: Date.now(),
    };

    this.savePreferences();
  }

  // Update UI preferences
  public updateUI(ui: Partial<UserPreferences['ui']>): void {
    if (!this.preferences) {
      this.preferences = { ...DEFAULT_PREFERENCES };
    }

    this.preferences.ui = {
      ...this.preferences.ui,
      ...ui,
      lastUpdated: Date.now(),
    };

    this.savePreferences();
  }

  // Update last visit
  public updateLastVisit(): void {
    if (!this.preferences) {
      this.preferences = { ...DEFAULT_PREFERENCES };
    }

    this.preferences.lastVisit = Date.now();
    this.savePreferences();
  }

  // Clear all preferences
  public clearPreferences(): void {
    this.preferences = { ...DEFAULT_PREFERENCES };
    this.savePreferences();
  }

  // Subscribe to preferences changes
  public subscribe(listener: (preferences: UserPreferences) => void): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Notify listeners
  private notifyListeners(): void {
    if (this.preferences) {
      this.listeners.forEach(listener => listener(this.preferences!));
    }
  }

  // Check if preferences are recent (within 24 hours)
  public isRecent(): boolean {
    if (!this.preferences) return false;
    const now = Date.now();
    const lastUpdate = Math.max(
      this.preferences.location.lastUpdated,
      this.preferences.filters.lastUpdated,
      this.preferences.ui.lastUpdated
    );
    return (now - lastUpdate) < (24 * 60 * 60 * 1000); // 24 hours
  }

  // Get location display text
  public getLocationDisplayText(): string {
    const prefs = this.getPreferences();
    const cities = prefs.location.selectedCities;
    
    if (cities.length === 0) return 'انتخاب مکان';
    if (cities.length === 1) return cities[0].name;
    return `${cities.length} شهر انتخاب شده`;
  }

  // Export preferences (for backup)
  public exportPreferences(): string {
    return JSON.stringify(this.getPreferences(), null, 2);
  }

  // Import preferences (for restore)
  public importPreferences(jsonString: string): boolean {
    try {
      const imported = JSON.parse(jsonString);
      this.preferences = { ...DEFAULT_PREFERENCES, ...imported };
      this.savePreferences();
      return true;
    } catch (error) {
      console.error('Failed to import preferences:', error);
      return false;
    }
  }
}

// Singleton instance
export const cookieManager = CookieManager.getInstance();

// React hook for using cookie manager
export function useCookieManager() {
  const [preferences, setPreferences] = React.useState<UserPreferences>(() => 
    cookieManager.getPreferences()
  );

  React.useEffect(() => {
    const unsubscribe = cookieManager.subscribe(setPreferences);
    return unsubscribe;
  }, []);

  return {
    preferences,
    updateLocation: (cities: City[]) => cookieManager.updateLocation(cities),
    updateFilters: (filters: Partial<UserPreferences['filters']>) => 
      cookieManager.updateFilters(filters),
    updateUI: (ui: Partial<UserPreferences['ui']>) => 
      cookieManager.updateUI(ui),
    clearPreferences: () => cookieManager.clearPreferences(),
    isRecent: () => cookieManager.isRecent(),
    getLocationDisplayText: () => cookieManager.getLocationDisplayText(),
  };
}

// Import React for the hook
import * as React from 'react';
