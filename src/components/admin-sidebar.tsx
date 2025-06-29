
'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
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

const NAV_ITEMS = [
  { href: '/admin', icon: LayoutDashboard, label: 'داشبورد' },
  { href: '/admin/requests', icon: FileText, label: 'مدیریت درخواست‌ها' },
  { href: '/admin/users', icon: Users, label: 'مدیریت کاربران' },
  { href: '/admin/settings', icon: Settings, label: 'تنظیمات' },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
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
              <Link href={item.href} passHref legacyBehavior>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      
      <Separator className="my-2" />
      
      <SidebarFooter className="p-2">
         <div className="flex items-center gap-3 p-2">
            <Avatar>
                <AvatarImage src="https://placehold.co/40x40.png" alt="Admin" data-ai-hint="person portrait"/>
                <AvatarFallback>اد</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
                <p className="text-sm font-medium text-sidebar-foreground">مدیر سیستم</p>
                <p className="text-xs text-sidebar-foreground/70">ادمین</p>
            </div>
        </div>
         <Link href="/" passHref legacyBehavior>
            <Button variant="outline" className="w-full">
                <LogOut className="mr-2 h-4 w-4" />
                خروج
            </Button>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
