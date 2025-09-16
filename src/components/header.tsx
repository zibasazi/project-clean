
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Search, LogIn, MapPin } from 'lucide-react';
import { UserMenu, UserMenuCompact } from '@/components/ui/user-menu';
import { LocationSelector } from './location-selector';
import { Separator } from './ui/separator';
import { ThemeToggle } from './ui/theme-toggle';
import { SearchDialog } from './search-dialog';
import { Skeleton } from './ui/skeleton';

export function Header() {
  const { userProfile, loading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);

  // Keyboard shortcut to open search (Ctrl+K or Cmd+K)
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsSearchOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, []);


  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-md" dir="rtl">
        {/* Main Header */}
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex-shrink-0 text-xl font-bold tracking-tight">
              نیازفایندر
            </Link>
          </div>

          <div className="hidden flex-1 items-center justify-center px-8 sm:flex">
             <Button
                variant="outline"
                className="relative h-9 w-full max-w-md justify-start rounded-full text-sm text-muted-foreground"
                onClick={() => setIsSearchOpen(true)}
            >
                <Search className="h-4 w-4 ms-2 me-4" />
                <span className="inline-flex">جستجوی نیازمندی‌ها...</span>
                <kbd className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                <span className="text-xs">⌘</span>K
                </kbd>
            </Button>
          </div>

          <div className="flex items-center gap-1">
             {/* Search Icon on mobile */}
            <Button
                variant="ghost"
                size="icon"
                className="sm:hidden"
                onClick={() => setIsSearchOpen(true)}
                aria-label="جستجو"
            >
                <Search className="h-5 w-5" />
            </Button>

            {/* Location Selector */}
            <LocationSelector>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                aria-label="انتخاب مکان"
                title="انتخاب مکان"
              >
                <MapPin className="h-5 w-5" />
              </Button>
            </LocationSelector>
            
            <Separator orientation="vertical" className="h-6 hidden sm:block" />

            {loading ? (
              <Skeleton className="h-10 w-10 rounded-full" />
            ) : (
              <UserMenu showLabel={false} size="md" />
            )}
          </div>
        </div>

      </header>
      <SearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </>
  );
}
