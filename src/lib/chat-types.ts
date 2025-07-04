
import type { UserProfile } from './mock-requests';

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

export interface Chat {
  id: string; // Firestore document ID
  companion: UserProfile; // The other user in the chat
  lastMessage: {
    text: string;
    senderId: string;
    timestamp: Date;
  } | null;
  unreadCount?: number;
  isPinned?: boolean;
  isMuted?: boolean;
  requestId?: string;
  requestTitle?: string;
}
