'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface NavigationState {
  currentPage: string;
  previousPage: string | null;
  breadcrumbs: BreadcrumbItem[];
  activeDockItem: string | null;
  isNavigating: boolean;
  navigationHistory: string[];
}

interface BreadcrumbItem {
  label: string;
  href: string;
  isActive: boolean;
}

interface NavigationContextType extends NavigationState {
  setCurrentPage: (page: string) => void;
  setBreadcrumbs: (breadcrumbs: BreadcrumbItem[]) => void;
  setActiveDockItem: (item: string | null) => void;
  setIsNavigating: (navigating: boolean) => void;
  goBack: () => void;
  canGoBack: boolean;
  clearHistory: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [navigationState, setNavigationState] = useState<NavigationState>({
    currentPage: pathname,
    previousPage: null,
    breadcrumbs: [],
    activeDockItem: null,
    isNavigating: false,
    navigationHistory: [pathname]
  });

  // Update current page when pathname changes
  useEffect(() => {
    if (pathname !== navigationState.currentPage) {
      setNavigationState(prev => ({
        ...prev,
        previousPage: prev.currentPage,
        currentPage: pathname,
        isNavigating: false,
        navigationHistory: [...prev.navigationHistory, pathname].slice(-10) // Keep last 10 pages
      }));
    }
  }, [pathname, navigationState.currentPage]);

  // Auto-generate breadcrumbs based on current page
  useEffect(() => {
    const generateBreadcrumbs = (path: string): BreadcrumbItem[] => {
      const segments = path.split('/').filter(Boolean);
      const breadcrumbs: BreadcrumbItem[] = [
        { label: 'خانه', href: '/', isActive: path === '/' }
      ];

      if (segments.length === 0) return breadcrumbs;

      let currentPath = '';
      segments.forEach((segment, index) => {
        currentPath += `/${segment}`;
        const isLast = index === segments.length - 1;
        
        let label = segment;
        
        // Map segments to readable labels
        switch (segment) {
          case 'admin':
            label = 'مدیریت';
            break;
          case 'dashboard':
            label = 'داشبورد';
            break;
          case 'profile':
            label = 'پروفایل';
            break;
          case 'chat':
            label = 'چت';
            break;
          case 'businesses':
            label = 'کسب‌وکارها';
            break;
          case 'requests':
            label = 'درخواست‌ها';
            break;
          case 'users':
            label = 'کاربران';
            break;
          case 'settings':
            label = 'تنظیمات';
            break;
          case 'reports':
            label = 'گزارش‌ها';
            break;
          case 'category':
            label = 'دسته‌بندی';
            break;
          default:
            // For dynamic segments like [id], [slug], etc.
            if (segment.match(/^[a-f0-9]{24}$/)) {
              label = 'جزئیات';
            } else if (segment.match(/^[a-z-]+$/)) {
              label = segment.replace(/-/g, ' ');
            }
        }

        breadcrumbs.push({
          label,
          href: currentPath,
          isActive: isLast
        });
      });

      return breadcrumbs;
    };

    const breadcrumbs = generateBreadcrumbs(pathname);
    setNavigationState(prev => ({ ...prev, breadcrumbs }));
  }, [pathname]);

  // Auto-detect active dock item
  useEffect(() => {
    const getActiveDockItem = (path: string): string | null => {
      if (path === '/') return 'خانه';
      if (path.startsWith('/admin')) return 'مدیریت';
      if (path.startsWith('/chat')) return 'چت';
      if (path.startsWith('/businesses')) return 'کسب‌وکارها';
      if (path.startsWith('/profile')) return 'پروفایل';
      if (path.startsWith('/category')) return 'خانه'; // Category pages show home as active
      return null;
    };

    const activeItem = getActiveDockItem(pathname);
    setNavigationState(prev => ({ ...prev, activeDockItem: activeItem }));
  }, [pathname]);

  const setCurrentPage = (page: string) => {
    setNavigationState(prev => ({
      ...prev,
      currentPage: page,
      isNavigating: true
    }));
  };

  const setBreadcrumbs = (breadcrumbs: BreadcrumbItem[]) => {
    setNavigationState(prev => ({ ...prev, breadcrumbs }));
  };

  const setActiveDockItem = (item: string | null) => {
    setNavigationState(prev => ({ ...prev, activeDockItem: item }));
  };

  const setIsNavigating = (navigating: boolean) => {
    setNavigationState(prev => ({ ...prev, isNavigating: navigating }));
  };

  const goBack = () => {
    if (navigationState.navigationHistory.length > 1) {
      const previousPage = navigationState.navigationHistory[navigationState.navigationHistory.length - 2];
      window.history.back();
    }
  };

  const canGoBack = navigationState.navigationHistory.length > 1;

  const clearHistory = () => {
    setNavigationState(prev => ({
      ...prev,
      navigationHistory: [pathname]
    }));
  };

  const value: NavigationContextType = {
    ...navigationState,
    setCurrentPage,
    setBreadcrumbs,
    setActiveDockItem,
    setIsNavigating,
    goBack,
    canGoBack,
    clearHistory
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}

// Hook for breadcrumb management
export function useBreadcrumbs() {
  const { breadcrumbs, setBreadcrumbs } = useNavigation();
  
  const addBreadcrumb = (item: BreadcrumbItem) => {
    setBreadcrumbs([...breadcrumbs, item]);
  };

  const removeBreadcrumb = (index: number) => {
    const newBreadcrumbs = breadcrumbs.filter((_, i) => i !== index);
    setBreadcrumbs(newBreadcrumbs);
  };

  const updateBreadcrumb = (index: number, item: BreadcrumbItem) => {
    const newBreadcrumbs = breadcrumbs.map((b, i) => i === index ? item : b);
    setBreadcrumbs(newBreadcrumbs);
  };

  return {
    breadcrumbs,
    addBreadcrumb,
    removeBreadcrumb,
    updateBreadcrumb,
    setBreadcrumbs
  };
}

// Hook for navigation state
export function useNavigationState() {
  const { 
    currentPage, 
    previousPage, 
    isNavigating, 
    navigationHistory,
    goBack,
    canGoBack,
    clearHistory
  } = useNavigation();

  return {
    currentPage,
    previousPage,
    isNavigating,
    navigationHistory,
    goBack,
    canGoBack,
    clearHistory
  };
}
