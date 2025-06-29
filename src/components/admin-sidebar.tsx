
'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useUserRole } from '@/hooks/useUserRole';
import { auth } from '@/lib/firebase';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, FileText, Users, Settings, LogOut, Shield } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from './ui/separator';
import { Skeleton } from './ui/skeleton';

const NAV_ITEMS = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'داشبورد' },
  { href: '/admin/requests', icon: FileText, label: 'مدیریت درخواست‌ها' },
  { href: '/admin/users', icon: Users, label: 'مدیریت کاربران' },
  { href: '/admin/settings', icon: Settings, label: 'تنظیمات' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, loading } = useUserRole();

  const handleSignOut = () => {
    auth.signOut();
  };

  return (
    <Sidebar side="right">
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2">
            <Shield className="w-8 h-8 text-primary" />
            <div className="flex flex-col">
                <h2 className="text-lg font-semibold text-sidebar-foreground">پنل مدیریت</h2>
                <p className="text-xs text-sidebar-foreground/70">نیازفایندر</p>
            </div>
        </div>
        <SidebarTrigger className="absolute top-4 right-2" />
      </SidebarHeader>
      
      <SidebarContent className="flex-1 p-2">
        <SidebarMenu>
          {NAV_ITEMS.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      
      <Separator className="my-2" />
      
      <SidebarFooter className="p-2 space-y-2">
        {loading ? (
            <div className="flex items-center gap-3 p-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
        ) : user ? (
            <div className="flex items-center gap-3 p-2">
              <Avatar>
                  <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'Admin'} data-ai-hint="person portrait"/>
                  <AvatarFallback>{user.displayName?.charAt(0) || 'A'}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                  <p className="text-sm font-medium text-sidebar-foreground">{user.displayName}</p>
                  <p className="text-xs text-sidebar-foreground/70">ادمین</p>
              </div>
            </div>
        ) : (
             <div className="flex items-center gap-3 p-2">
                <Avatar>
                    <AvatarFallback>?</AvatarFallback>
                </Avatar>
                <p className="text-sm font-medium text-sidebar-foreground">کاربر مهمان</p>
            </div>
        )}
         <Button onClick={handleSignOut} variant="outline" className="w-full">
            <LogOut className="ms-2 h-4 w-4" />
            خروج
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
