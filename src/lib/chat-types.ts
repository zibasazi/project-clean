import type { UserProfile } from './mock-requests';

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  timestamp: Date;
  type: 'text' | 'image' | 'audio' | 'video';
  replyTo?: {
    messageId: string;
    text: string;
    senderName: string;
  };
  mediaUrl?: string;
  status?: 'uploading' | 'sending' | 'sent' | 'read';
  progress?: number;
}

export interface Conversation {
  id: string; // Firestore document ID
  participants: string[]; // Array of user UIDs
  participantsInfo: {
    [uid: string]: {
      displayName: string;
      photoURL: string | null;
      username: string;
    }
  };
  companion: Omit<UserProfile, 'email' | 'createdAt' | 'role' | 'phoneNumber' | 'bio'>; // Denormalized data for the OTHER user
  lastMessage: {
    text: string;
    senderId: string;
    timestamp: Date;
  } | null;
  updatedAt: Date;
  requestId?: string | null;
  requestTitle?: string | null;
}
