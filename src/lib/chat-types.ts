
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
}
