
import type { Metadata } from 'next';
import { getUserRequests } from '@/app/actions';
import ProfileClientPage from './ProfileClientPage';

// MOCK_USER is a placeholder. In a real app, user data should be fetched from a server session.
const MOCK_USER = {
    uid: 'mock-user-id-12345',
    displayName: 'کاربر تستی',
    email: 'test.user@example.com',
    photoURL: 'https://placehold.co/128x128.png',
};

// Metadata must be exported from a Server Component. 
// By removing 'use client', this file becomes a valid place for this export.
export const metadata: Metadata = {
  title: `پروفایل کاربری - ${MOCK_USER.displayName}`,
  description: `صفحه پروفایل و مدیریت آگهی‌های کاربر ${MOCK_USER.displayName} در نیازفایندر.`,
  robots: {
    index: false,
    follow: true,
  }
};

// This is now a pure Server Component.
export default async function ProfilePage() {
    // Fetch user requests on the server using the mock user's ID.
    const requests = await getUserRequests(MOCK_USER.uid);

    // Pass the server-fetched data to the client component for rendering.
    return <ProfileClientPage initialRequests={requests} />;
}
