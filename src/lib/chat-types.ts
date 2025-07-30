
import type { UserProfile } from './mock-requests';

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  timestamp: Date;
  editedAt?: Date;
  type: 'text' | 'image' | 'audio' | 'video';
  replyTo?: {
    messageId: string;
    text: string;
    senderName: string;
  };
  mediaUrl?: string;
  status?: 'pending' | 'uploading' | 'sending' | 'sent' | 'read' | 'error';
  progress?: number;
  readBy: string[]; // List of user UIDs who have read the message
  conversationId?: string; // Only used for queueing
}

// Base conversation type, as stored in Firestore
export interface Conversation {
  id: string; // Firestore document ID
  participantIds: string[]; // Array of user UIDs
  lastMessage: {
    text: string;
    senderId: string;
    timestamp: Date;
  } | null;
  updatedAt: Date;
  requestId?: string | null;
  requestTitle?: string | null;
  unreadCount: { [userId: string]: number }; // e.g., { uid1: 0, uid2: 5 }
  typing?: { [key: string]: boolean };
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
  createdAt?: any; // Should be a Timestamp
}
