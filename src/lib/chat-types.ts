
import type { UserProfile } from './mock-requests';

export interface Message {
  id: string;
  senderId: string;
  recipientId?: string; // Optional: used for offline queue and API reconstruction
  text?: string;
  timestamp: number; // RTDB uses number for timestamps
  editedAt?: number;
  type: 'text' | 'image' | 'audio' | 'video';
  replyTo?: {
    messageId: string;
    text: string;
    senderName: string;
  };
  mediaUrl?: string;
  status?: 'pending' | 'uploading' | 'sending' | 'sent' | 'read' | 'error';
  progress?: number;
  readBy: { [userId: string]: boolean }; // RTDB structure for read status
  conversationId?: string; // Only used for queueing
  // Request context for conversation creation
  requestId?: string | null;
  requestTitle?: string | null;
}

// Base conversation type, as stored in RTDB
export interface Conversation {
  id: string;
  participantIds: { [userId: string]: boolean }; // Use keys for presence
  lastMessage: {
    text: string;
    senderId: string;
    timestamp: number;
  } | null;
  updatedAt: number;
  requestId?: string | null;
  requestTitle?: string | null;
  unreadCount: { [userId: string]: number };
}

// Enriched conversation type for use in the UI
export interface PopulatedConversation extends Conversation {
    companion: UserProfile; // Denormalized data for the OTHER user, populated on the client
}


export interface Upload {
    id: string;
    file: File;
    progress: number;
    status: 'uploading' | 'completed' | 'error' | 'pending';
    downloadURL: string | null;
    error?: string;
}


export interface Call {
  id: string;
  callerId: string;
  calleeId: string;
  conversationId: string;
  status: 'ringing' | 'connected' | 'ended' | 'declined' | 'missed' | 'calling';
  offer?: any;
  answer?: any;
  createdAt?: any;
}
