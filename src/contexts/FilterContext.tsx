
'use client';

import * as React from 'react';
import { cookieManager, useCookieManager, UserPreferences } from '@/lib/cookie-manager';
import { City } from '@/lib/location-system';

interface Filters {
  location: string[];
  category: string;
  sort: 'newest' | 'oldest';
  specificFilters: Record<string, string>;
  neighborhood: string | null;
}

interface FilterContextType {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  updateLocationFromCookies: () => void;
  saveFiltersToCookies: (filters: Filters) => void;
  clearAllFilters: () => void;
}

const FilterContext = React.createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: React.ReactNode }) => {
  const [filters, setFilters] = React.useState<Filters>(() => {
    // Initialize from cookies on first load
    const prefs = cookieManager.getPreferences();
    return {
      location: prefs.location.selectedCities.map(city => city.name),
      category: prefs.filters.category,
      sort: prefs.filters.sort,
      specificFilters: prefs.filters.specificFilters,
      neighborhood: prefs.filters.neighborhood,
    };
  });

  const { preferences } = useCookieManager();

  // Update filters when cookies change
  React.useEffect(() => {
    if (preferences) {
      setFilters(prev => ({
        ...prev,
        location: preferences.location.selectedCities.map(city => city.name),
        category: preferences.filters.category,
        sort: preferences.filters.sort,
        specificFilters: preferences.filters.specificFilters,
        neighborhood: preferences.filters.neighborhood,
      }));
    }
  }, [preferences]);

  // Update location from cookies
  const updateLocationFromCookies = React.useCallback(() => {
    const prefs = cookieManager.getPreferences();
    setFilters(prev => ({
      ...prev,
      location: prefs.location.selectedCities.map(city => city.name),
    }));
  }, []);

  // Save filters to cookies
  const saveFiltersToCookies = React.useCallback((newFilters: Filters) => {
    const prefs = cookieManager.getPreferences();
    const selectedCities = prefs.location.selectedCities.filter(city => 
      newFilters.location.includes(city.name)
    );
    
    cookieManager.updateLocation(selectedCities);
    cookieManager.updateFilters({
      category: newFilters.category,
      sort: newFilters.sort,
      neighborhood: newFilters.neighborhood,
      specificFilters: newFilters.specificFilters,
    });
  }, []);

  // Clear all filters
  const clearAllFilters = React.useCallback(() => {
    setFilters({
      location: [],
      category: 'all',
      sort: 'newest',
      specificFilters: {},
      neighborhood: null,
    });
    cookieManager.clearPreferences();
  }, []);

  // Enhanced setFilters that also saves to cookies
  const enhancedSetFilters = React.useCallback((newFilters: Filters | ((prev: Filters) => Filters)) => {
    setFilters(prev => {
      const updated = typeof newFilters === 'function' ? newFilters(prev) : newFilters;
      
      // Save to cookies
      const prefs = cookieManager.getPreferences();
      const selectedCities = prefs.location.selectedCities.filter(city => 
        updated.location.includes(city.name)
      );
      
      cookieManager.updateLocation(selectedCities);
      cookieManager.updateFilters({
        category: updated.category,
        sort: updated.sort,
        neighborhood: updated.neighborhood,
        specificFilters: updated.specificFilters,
      });
      
      return updated;
    });
  }, []);

  return (
    <FilterContext.Provider value={{ 
      filters, 
      setFilters: enhancedSetFilters,
      updateLocationFromCookies,
      saveFiltersToCookies,
      clearAllFilters,
    }}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = React.useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};
