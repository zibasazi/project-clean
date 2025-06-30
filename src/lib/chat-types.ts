import type { Timestamp } from 'firebase/firestore';

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date; // Use Date object on client
  type: 'text' | 'image' | 'audio' | 'video';
  replyTo?: {
    messageId: string;
    text: string;
    senderName: string;
  };
  mediaUrl?: string;
  status?: 'sending' | 'sent' | 'read'; // For UI feedback
}

export interface MockUser {
  uid: string;
  name: string;
  avatar: string;
  status?: string; 
}

export interface Chat {
  id: string; // Firestore document ID
  companion: MockUser; // The other user in the chat
  lastMessage: {
    text: string;
    time: string;
    isPhoto?: boolean;
  };
  unreadCount?: number;
  isPinned?: boolean;
  isMuted?: boolean;
  sentByMe?: boolean;
  status?: 'sent' | 'read';
}
