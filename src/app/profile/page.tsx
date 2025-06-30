'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, User, Package, Rocket, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type { Request as RequestData } from '@/lib/mock-requests';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ProfileClientPage from './ProfileClientPage';
import type { Metadata } from 'next';
import { getUserRequests } from '@/app/actions';

const MOCK_USER = {
    uid: 'mock-user-id-12345',
    displayName: 'کاربر تستی',
    email: 'test.user@example.com',
    photoURL: 'https://placehold.co/128x128.png',
};

export const metadata: Metadata = {
  title: `پروفایل کاربری - ${MOCK_USER.displayName}`,
  description: `صفحه پروفایل و مدیریت آگهی‌های کاربر ${MOCK_USER.displayName} در نیازفایندر.`,
  robots: {
    index: false, // Don't index profile pages by default
    follow: true,
  }
};

export default async function ProfilePage() {
    // Fetch user requests on the server
    const requests = await getUserRequests(MOCK_USER.uid);

    return <ProfileClientPage initialRequests={requests} />;
}
