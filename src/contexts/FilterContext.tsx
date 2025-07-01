
'use client';

import * as React from 'react';

interface Filters {
  location: string;
  category: string;
  sort: 'newest' | 'oldest';
  q: string; // Search query
  specificFilters: Record<string, string>;
}

interface FilterContextType {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
}

const FilterContext = React.createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: React.ReactNode }) => {
  const [filters, setFilters] = React.useState<Filters>({
    location: 'کل ایران',
    category: 'all',
    sort: 'newest',
    q: '',
    specificFilters: {},
  });

  return (
    <FilterContext.Provider value={{ filters, setFilters }}>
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
