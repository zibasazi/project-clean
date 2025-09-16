'use client';

import { ChatProvider } from '@/contexts/ChatContextNew';
import ChatInterfaceNew from '@/components/chat/chat-interface-new';

// Mock user data for testing
const mockUser = {
  id: 'admin-uid',
  name: 'مدیر سیستم',
  username: 'admin',
  displayName: 'مدیر سیستم',
  email: 'admin@example.com',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
  isOnline: true,
  lastSeen: Date.now(),
  role: 'admin' as const,
  status: 'available' as const,
  isVerified: true,
  followersCount: 0,
  followingCount: 0,
  postsCount: 0,
  joinedAt: Date.now(),
  socialLinks: {},
};

function ChatInterface() {
  return <ChatInterfaceNew />;
}

export default function ChatPage() {
  return (
    <ChatProvider>
      <ChatInterface />
    </ChatProvider>
  );
}