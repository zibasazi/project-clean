
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AuthModal } from './auth-modal';
import { auth } from '@/lib/firebase';
import { LayoutDashboard, LogOut, User } from 'lucide-react';
import { LocationSelector } from './location-selector';
import { Separator } from './ui/separator';


export function Header() {
  const { userProfile, loading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);

  const handleLogout = async () => {
    await auth.signOut();
  };

  const getDashboardLink = () => {
    if (!userProfile) return '/';
    switch (userProfile.role) {
      case 'admin':
      case 'super-admin':
        return '/admin/dashboard';
      case 'business':
        return '/business-panel';
      default:
        return '/dashboard';
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md" dir="rtl">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xl font-bold tracking-tight">
              نیازفایندر
            </Link>
             <Separator orientation="vertical" className="h-6" />
             <LocationSelector />
          </div>

          <div className="flex items-center gap-4">
            {loading ? (
              <div className="h-10 w-24 animate-pulse rounded-md bg-muted" />
            ) : userProfile ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={userProfile.photoURL || undefined} alt={userProfile.displayName || ''} />
                      <AvatarFallback>{userProfile.displayName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{userProfile.displayName}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {userProfile.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={getDashboardLink()}>
                      <LayoutDashboard className="me-2 h-4 w-4" />
                      <span>داشبورد</span>
                    </Link>
                  </DropdownMenuItem>
                   <DropdownMenuItem asChild>
                    <Link href="/profile">
                        <User className="me-2 h-4 w-4" />
                        <span>پروفایل من</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="me-2 h-4 w-4" />
                    <span>خروج</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => setIsAuthModalOpen(true)}>
                ورود / ثبت‌نام
              </Button>
            )}
          </div>
        </div>
      </header>
      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
    </>
  );
}
