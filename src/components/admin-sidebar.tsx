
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
import { LayoutDashboard, FileText, Users, Settings, Shield, ShieldAlert, Briefcase } from 'lucide-react';
import { Separator } from './ui/separator';

const NAV_ITEMS = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'داشبورد' },
  { href: '/admin/requests', icon: FileText, label: 'مدیریت درخواست‌ها' },
  { href: '/admin/users', icon: Users, label: 'مدیریت کاربران' },
  { href: '/admin/businesses', icon: Briefcase, label: 'مدیریت کسب‌وکارها' },
  { href: '/admin/reports', icon: ShieldAlert, label: 'گزارش‌های تخلف' },
  { href: '/admin/settings', icon: Settings, label: 'تنظیمات' },
];

export function AdminSidebar() {
  const pathname = usePathname();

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
                isActive={pathname.startsWith(item.href)}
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
         {/* Footer can be used for other links later */}
         <div className="text-center text-xs text-sidebar-foreground/50">
           حالت توسعه
         </div>
      </SidebarFooter>
    </Sidebar>
  );
}
