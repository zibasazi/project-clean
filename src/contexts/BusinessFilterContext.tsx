
'use client';

import * as React from 'react';

interface BusinessFilters {
  location: string[];
  category: string;
}

interface BusinessFilterContextType {
  filters: BusinessFilters;
  setFilters: React.Dispatch<React.SetStateAction<BusinessFilters>>;
}

const BusinessFilterContext = React.createContext<BusinessFilterContextType | undefined>(undefined);

export const BusinessFilterProvider = ({ children }: { children: React.ReactNode }) => {
  const [filters, setFilters] = React.useState<BusinessFilters>({
    location: [],
    category: 'all',
  });

  return (
    <BusinessFilterContext.Provider value={{ filters, setFilters }}>
      {children}
    </BusinessFilterContext.Provider>
  );
};

export const useBusinessFilters = () => {
  const context = React.useContext(BusinessFilterContext);
  if (context === undefined) {
    throw new Error('useBusinessFilters must be used within a BusinessFilterProvider');
  }
  return context;
};
