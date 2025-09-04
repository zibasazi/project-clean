'use client';

import { ChatPanel } from '@/components/chat/chat-panel';
import { useState } from 'react';

const testConversation = {
  id: 'conv1',
  companion: {
    uid: 'user2',
    displayName: 'کاربر تست 2',
    email: 'test2@example.com',
  },
  requestId: 'req1',
  requestTitle: 'فروش آپارتمان 100 متری',
  lastMessage: null,
  lastMessageTime: null,
  unreadCount: 0,
};

const testCurrentUser = {
  uid: 'user1',
  displayName: 'کاربر تست 1',
  email: 'test1@example.com',
  photoURL: '',
  bio: '',
  createdAt: new Date(),
};

export default function TestChatPage() {
  return (
    <div className="h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto h-full">
        <div className="bg-white h-full">
          <div className="p-4 border-b bg-blue-600 text-white">
            <h1 className="text-xl font-bold">تست چت - Backend مستقل</h1>
            <p className="text-sm opacity-90">
              چت بین user1 و user2 از طریق backend لوکال (پورت 8080)
            </p>
          </div>
          
          <ChatPanel 
            conversation={testConversation} 
            currentUser={testCurrentUser}
            onBack={() => window.history.back()}
          />
        </div>
      </div>
    </div>
  );
}
