'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigation } from '@/contexts/NavigationContext';
import { Header } from '@/components/header';
import { DockMenu } from '@/components/ui/dock-menu';
import { LoadingWrapper } from '@/components/loading-wrapper';
import { ErrorBoundary } from '@/components/error-boundary';
import { Breadcrumb, CompactBreadcrumb } from '@/components/ui/breadcrumb';
import { MobileHeader } from '@/components/ui/mobile-header';
import { NotificationBell } from '@/components/ui/notification-badge';
import { 
  Home, 
  MessageSquare,
  User,
  PlusCircle,
  Briefcase,
  Search,
  Bell,
  Settings
} from 'lucide-react';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useResponsive } from '@/hooks/use-responsive';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: React.ReactNode;
  showDockMenu?: boolean;
  className?: string;
}

export function MainLayout({ 
  children, 
  showDockMenu = true, 
  className = ''
}: MainLayoutProps) {
  const pathname = usePathname();
  const { userProfile, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { activeDockItem, isNavigating } = useNavigation();
  const { isMobile, isTablet, isDesktop, currentBreakpoint } = useResponsive();

  // Determine if current page should show dock menu
  const shouldShowDockMenu = React.useMemo(() => {
    if (!showDockMenu) return false;
    
    // Don't show dock menu on admin pages
    if (pathname.startsWith('/admin')) return false;
    
    // Don't show dock menu on login page
    if (pathname === '/login') return false;
    
    return true;
  }, [pathname, showDockMenu]);


  // Dock menu items
  const dockMenuItems = React.useMemo(() => {
    const baseItems = [
      { 
        label: 'خانه', 
        icon: Home, 
        href: '/' 
      },
      { 
        label: 'افزودن', 
        icon: PlusCircle, 
        href: '#',
        onClick: () => {
          if (userProfile) {
            // Open add request dialog
            window.dispatchEvent(new CustomEvent('openAddRequest'));
          } else {
            openAuthModal();
          }
        }
      },
      { 
        label: 'کسب‌وکارها', 
        icon: Briefcase, 
        href: '/businesses' 
      },
      { 
        label: 'چت', 
        icon: MessageSquare, 
        href: '/chat' 
      },
      { 
        label: 'پروفایل', 
        icon: User, 
        href: '/profile' 
      }
    ];

    return baseItems;
  }, [userProfile, openAuthModal]);


  return (
    <ErrorBoundary>
      <div className={`min-h-screen flex flex-col bg-background ${className}`} dir="rtl">
        {/* Mobile Header - Only on mobile */}
        {isMobile && (
          <MobileHeader 
            onSearchClick={() => {
              const searchButton = document.querySelector('[aria-label="جستجو"]') as HTMLButtonElement;
              searchButton?.click();
            }}
            onAddRequestClick={() => {
              window.dispatchEvent(new Event('openAddRequest'));
            }}
          />
        )}

        {/* Desktop Header - Only on desktop/tablet */}
        {!isMobile && <Header />}

        {/* Breadcrumb Section - Only on desktop/tablet */}
        {!isMobile && (
          <div className="border-b bg-background/50 backdrop-blur-sm">
            <div className="container mx-auto max-w-7xl px-4 py-2">
              <Breadcrumb maxItems={4} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className={cn(
          "flex-1 relative",
          shouldShowDockMenu && "pb-24" // Add bottom padding to account for dock menu
        )}>
          <LoadingWrapper isLoading={authLoading || isNavigating}>
            {children}
          </LoadingWrapper>
        </main>

        {/* Dock Menu - Bottom navigation */}
        {shouldShowDockMenu && (
          <div className={cn(
            "fixed bottom-4 left-1/2 -translate-x-1/2 z-50",
            isMobile ? "max-w-sm" : "max-w-md"
          )}>
            <DockMenu
              items={dockMenuItems}
              className="w-full"
            />
          </div>
        )}


      </div>
    </ErrorBoundary>
  );
}

// Hook for easy access to layout context
export function useMainLayout() {
  const pathname = usePathname();
  const { userProfile } = useAuth();
  
  return {
    pathname,
    userProfile,
    isAdminPage: pathname.startsWith('/admin'),
    isChatPage: pathname === '/chat',
    isLoginPage: pathname === '/login'
  };
}
