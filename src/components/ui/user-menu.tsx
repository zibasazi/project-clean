'use client';

import * as React from 'react';
import { ButtonColorful as Button } from '@/components/ui/button-colorful';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCircle, User as UserIcon, Settings, LogOut, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  Bell,
  Star,
  HelpCircle,
  Shield,
  Crown,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Bookmark,
  History,
  MessageSquare,
  PlusCircle,
  Search,
  Filter
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useResponsive } from '@/hooks/use-responsive';

interface UserMenuProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'ghost' | 'outline';
}

export function UserMenu({ 
  className, 
  showLabel = true, 
  size = 'md',
  variant = 'default'
}: UserMenuProps) {
  const { userProfile, logout } = useAuth();
  const { openAuthModal } = useAuthModal();
  const router = useRouter();
  const { isMobile } = useResponsive();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
      setIsOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleNavigation = (href: string) => {
    router.push(href);
    setIsOpen(false);
  };

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super-admin':
        return Crown;
      case 'admin':
        return Shield;
      default:
        return User;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super-admin':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'admin':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-muted-foreground';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super-admin':
        return 'سوپر ادمین';
      case 'admin':
        return 'ادمین';
      default:
        return 'کاربر';
    }
  };

  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  if (!userProfile) {
    return (
        <Button
          onClick={openAuthModal}
          className={cn('gap-2', className)}
          aria-label="ورود یا ثبت‌نام"
        >
          <UserCircle className={iconSizes[size]} />
        </Button>
    );
  }

  const RoleIcon = getRoleIcon(userProfile.role);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          className={cn(
            'gap-2 p-0 h-auto bg-transparent hover:bg-muted/50',
            className
          )}
        >
          <div className="flex items-center gap-2">
            <Avatar className={cn(sizeClasses[size])}>
              {userProfile.photoURL ? (
                <AvatarImage src={userProfile.photoURL} alt={userProfile.displayName || userProfile.username} />
              ) : (
                <AvatarFallback className="bg-primary/10 text-primary">
                  <UserCircle className={iconSizes[size]} />
                </AvatarFallback>
              )}
            </Avatar>
            {showLabel && !isMobile && (
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium">{userProfile.displayName || userProfile.username}</span>
                <div className="flex items-center gap-1">
                  <RoleIcon className={cn('h-3 w-3', getRoleColor(userProfile.role))} />
                  <span className={cn('text-xs', getRoleColor(userProfile.role))}>
                    {getRoleLabel(userProfile.role)}
                  </span>
                </div>
              </div>
            )}
            <ChevronDown className={cn('h-3 w-3 text-muted-foreground', iconSizes[size])} />
          </div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        className="w-80 p-2" 
        align="end"
        side={isMobile ? 'top' : 'bottom'}
      >
        {/* User Info Header */}
        <DropdownMenuLabel className="p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              {userProfile.photoURL ? (
                <AvatarImage src={userProfile.photoURL} alt={userProfile.displayName || userProfile.username} />
              ) : (
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  <UserCircle className="h-6 w-6" />
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold truncate">{userProfile.displayName || userProfile.username}</h4>
                <Badge variant="secondary" className="text-xs">
                  <RoleIcon className="h-3 w-3 me-1" />
                  {getRoleLabel(userProfile.role)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {userProfile.email}
              </p>
              {userProfile.phoneNumber && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {userProfile.phoneNumber}
                </p>
              )}
            </div>
          </div>
        </DropdownMenuLabel>

            {showLabel && !isMobile && (
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium">{userProfile.displayName || userProfile.username}</span>
                <div className="flex items-center gap-1">
                  <RoleIcon className={cn('h-3 w-3', getRoleColor(userProfile.role))} />
                  <span className={cn('text-xs', getRoleColor(userProfile.role))}>
                    {getRoleLabel(userProfile.role)}
                  </span>
                </div>
              </div>
            )}
        <DropdownMenuSeparator />

        {/* Quick Actions */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs font-medium text-muted-foreground px-2 py-1">
            دسترسی سریع
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={() => handleAction(() => window.dispatchEvent(new Event('openAddRequest')))}>
            <PlusCircle className="me-2 h-4 w-4" />
            افزودن درخواست
            <DropdownMenuShortcut>+</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction(() => {
            const searchButton = document.querySelector('[aria-label="جستجو"]') as HTMLButtonElement;
            searchButton?.click();
          })}>
            <Search className="me-2 h-4 w-4" />
            جستجو
            <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction(() => console.log('Open filters'))}>
            <Filter className="me-2 h-4 w-4" />
            فیلترها
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* User Menu Items */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs font-medium text-muted-foreground px-2 py-1">
            حساب کاربری
          </DropdownMenuLabel>
           <DropdownMenuItem onClick={() => handleNavigation('/profile')}>
             <UserIcon className="me-2 h-4 w-4" />
             پروفایل
             <DropdownMenuShortcut>P</DropdownMenuShortcut>
           </DropdownMenuItem>
           <DropdownMenuItem onClick={() => handleNavigation('/admin/dashboard')}>
             <LayoutDashboard className="me-2 h-4 w-4" />
             پنل مدیریت
             <DropdownMenuShortcut>A</DropdownMenuShortcut>
           </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleNavigation('/favorites')}>
            <Star className="me-2 h-4 w-4" />
            علاقه‌مندی‌ها
            <Badge variant="secondary" className="mr-auto text-xs">جدید</Badge>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleNavigation('/bookmarks')}>
            <Bookmark className="me-2 h-4 w-4" />
            ذخیره‌ها
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleNavigation('/history')}>
            <History className="me-2 h-4 w-4" />
            تاریخچه
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs font-medium text-muted-foreground px-2 py-1">
            ارتباطات
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={() => handleNavigation('/notifications')}>
            <Bell className="me-2 h-4 w-4" />
            اعلان‌ها
            <Badge variant="destructive" className="mr-auto text-xs">3</Badge>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleNavigation('/messages')}>
            <MessageSquare className="me-2 h-4 w-4" />
            پیام‌ها
            <Badge variant="secondary" className="mr-auto text-xs">5</Badge>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* Settings & Admin */}
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => handleNavigation('/settings')}>
            <Settings className="me-2 h-4 w-4" />
            تنظیمات
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleNavigation('/help')}>
            <HelpCircle className="me-2 h-4 w-4" />
            راهنما
          </DropdownMenuItem>
          
          {(userProfile.role === 'admin' || userProfile.role === 'super-admin') && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleNavigation('/admin/dashboard')}>
                <Shield className="me-2 h-4 w-4" />
                پنل مدیریت
                <DropdownMenuShortcut>A</DropdownMenuShortcut>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem 
          onClick={handleLogout}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="me-2 h-4 w-4" />
          خروج
          <DropdownMenuShortcut>⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Compact version for mobile
export function UserMenuCompact({ className }: { className?: string }) {
  const { userProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { isMobile } = useResponsive();

  if (!userProfile) {
    return (
       <Button
         onClick={openAuthModal}
         className={cn('h-8 w-8 p-0', className)}
       >
         <UserIcon className="h-4 w-4" />
         <span className="sr-only">ورود</span>
       </Button>
    );
  }

  return (
     <UserMenu 
       showLabel={false}
       size="sm"
       className={cn('h-8 w-8 p-0', className)}
     />
  );
}
