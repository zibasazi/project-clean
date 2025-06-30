
import type { Timestamp } from 'firebase/firestore';

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'image' | 'audio' | 'video';
  replyTo?: {
    messageId: string;
    text: string;
    senderName: string;
  };
  mediaUrl?: string;
  status?: 'sending' | 'sent' | 'read';
}

export interface MockUser {
  uid: string;
  name: string;
  avatar: string;
  status?: string; // online, offline, etc.
}

// New type for the chat list sidebar
export interface Chat {
  id: string; // This will be the Firestore document ID for the chat
  companion: MockUser;
  lastMessage: {
    text: string;
    time: string; // e.g., "7:20 PM", "5/16/25"
    isPhoto?: boolean;
  };
  unreadCount?: number;
  isPinned?: boolean;
  isMuted?: boolean;
  sentByMe?: boolean;
  status?: 'sent' | 'read';
}
