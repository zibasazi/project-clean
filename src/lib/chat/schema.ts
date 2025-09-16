// Firebase Realtime Database Schema for Chat System
// This file defines the database structure and rules for the chat system

import { ref, push, set, get, update, remove, query, orderByChild, equalTo, limitToLast, onValue, off } from 'firebase/database';
import { rtdb } from '@/lib/firebase/client';
import type { Message, Conversation, ChatUser, TypingIndicator, Call } from './types';

// Database paths
export const DB_PATHS = {
  // Users
  USERS: 'users',
  USER_PRESENCE: 'presence',
  USER_TYPING: 'typing',
  
  // Conversations
  CONVERSATIONS: 'conversations',
  CONVERSATION_MESSAGES: 'conversation_messages',
  CONVERSATION_TYPING: 'conversation_typing',
  
  // Messages
  MESSAGES: 'messages',
  MESSAGE_REACTIONS: 'message_reactions',
  MESSAGE_READS: 'message_reads',
  
  // Calls
  CALLS: 'calls',
  CALL_OFFERS: 'call_offers',
  CALL_ANSWERS: 'call_answers',
  CALL_ICE_CANDIDATES: 'call_ice_candidates',
  
  // Notifications
  NOTIFICATIONS: 'notifications',
  USER_NOTIFICATIONS: 'user_notifications',
  
  // Analytics
  ANALYTICS: 'analytics',
  MESSAGE_ANALYTICS: 'message_analytics',
  USER_ANALYTICS: 'user_analytics',
} as const;

// Database structure interface
export interface DB_STRUCTURE {
  // Users structure
  users: {
    [userId: string]: {
      id: string;
      name: string;
      username: string;
      avatar?: string;
      role: 'requester' | 'supplier' | 'admin' | 'moderator';
      status: 'available' | 'busy' | 'away' | 'invisible';
      lastSeen: number;
      createdAt: number;
      updatedAt: number;
    }
  };
  
  // User presence
  presence: {
    [userId: string]: {
      isOnline: boolean;
      lastSeen: number;
      status: 'available' | 'busy' | 'away' | 'invisible';
    }
  };
  
  // Conversations structure
  conversations: {
    [conversationId: string]: {
      id: string;
      type: 'direct' | 'group' | 'request' | 'support';
      participants: { [userId: string]: boolean };
      lastMessage?: {
        id: string;
        content: string;
        senderId: string;
        timestamp: number;
        type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
      };
      lastActivity: number;
      createdAt: number;
      updatedAt: number;
      isActive: boolean;
      isArchived: boolean;
      isMuted: { [userId: string]: boolean };
      unreadCount: { [userId: string]: number };
      requestId?: string;
      requestTitle?: string;
      requestCategory?: string;
      requestLocation?: string;
      name?: string;
      description?: string;
      avatar?: string;
      admins?: string[];
      createdBy?: string;
    }
  };
  
  // Messages structure
  messages: {
    [messageId: string]: {
      id: string;
      conversationId: string;
      senderId: string;
      content: string;
      type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
      timestamp: number;
      status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
      replyTo?: string;
      metadata?: {
        fileName?: string;
        fileSize?: number;
        mimeType?: string;
        fileUrl?: string;
        thumbnailUrl?: string;
        duration?: number;
        dimensions?: { width: number; height: number };
        location?: { latitude: number; longitude: number; address?: string };
        contact?: { name: string; phone?: string; email?: string };
        replyToMessage?: {
          id: string;
          content: string;
          senderName: string;
          type: string;
        };
        encrypted?: boolean;
        encryptionKey?: string;
      };
      createdAt: number;
      updatedAt: number;
      readBy: { [userId: string]: number };
      editedAt?: number;
      deletedAt?: number;
      reactions?: { [emoji: string]: string[] };
    }
  };
  
  // Typing indicators
  typing: {
    [conversationId: string]: {
      [userId: string]: {
        isTyping: boolean;
        timestamp: number;
      }
    }
  };
  
  // Calls structure
  calls: {
    [callId: string]: {
      id: string;
      conversationId: string;
      callerId: string;
      calleeId: string;
      type: 'audio' | 'video';
      status: 'ringing' | 'connecting' | 'connected' | 'ended' | 'declined' | 'missed';
      startedAt?: number;
      endedAt?: number;
      duration?: number;
      createdAt: number;
    }
  };
  
  // Notifications structure
  notifications: {
    [notificationId: string]: {
      id: string;
      userId: string;
      type: 'message' | 'typing' | 'call' | 'system';
      conversationId: string;
      messageId?: string;
      title: string;
      body: string;
      data?: any;
      timestamp: number;
      read: boolean;
    }
  };
}

// Database helper functions
export class ChatDatabase {
  private db = rtdb;
  
  // User operations
  async createUser(user: ChatUser): Promise<void> {
    const userRef = ref(this.db, `${DB_PATHS.USERS}/${user.id}`);
    await set(userRef, {
      ...user,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }
  
  async updateUser(userId: string, updates: Partial<ChatUser>): Promise<void> {
    const userRef = ref(this.db, `${DB_PATHS.USERS}/${userId}`);
    await update(userRef, {
      ...updates,
      updatedAt: Date.now(),
    });
  }
  
  async getUser(userId: string): Promise<ChatUser | null> {
    const userRef = ref(this.db, `${DB_PATHS.USERS}/${userId}`);
    const snapshot = await get(userRef);
    return snapshot.exists() ? snapshot.val() : null;
  }
  
  async setUserPresence(userId: string, isOnline: boolean, status: string = 'available'): Promise<void> {
    const presenceRef = ref(this.db, `${DB_PATHS.USER_PRESENCE}/${userId}`);
    await set(presenceRef, {
      isOnline,
      lastSeen: Date.now(),
      status,
    });
  }
  
  // Conversation operations
  async createConversation(conversation: Conversation): Promise<string> {
    const conversationRef = ref(this.db, DB_PATHS.CONVERSATIONS);
    const newConversationRef = push(conversationRef);
    const conversationId = newConversationRef.key!;
    
    await set(newConversationRef, {
      ...conversation,
      id: conversationId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    
    return conversationId;
  }
  
  async updateConversation(conversationId: string, updates: Partial<Conversation>): Promise<void> {
    const conversationRef = ref(this.db, `${DB_PATHS.CONVERSATIONS}/${conversationId}`);
    await update(conversationRef, {
      ...updates,
      updatedAt: Date.now(),
    });
  }
  
  async getConversation(conversationId: string): Promise<Conversation | null> {
    const conversationRef = ref(this.db, `${DB_PATHS.CONVERSATIONS}/${conversationId}`);
    const snapshot = await get(conversationRef);
    return snapshot.exists() ? snapshot.val() : null;
  }
  
  async getUserConversations(userId: string): Promise<Conversation[]> {
    const conversationsRef = ref(this.db, DB_PATHS.CONVERSATIONS);
    const userConversationsQuery = query(
      conversationsRef,
      orderByChild(`participants/${userId}`),
      equalTo(true)
    );
    
    const snapshot = await get(userConversationsQuery);
    if (!snapshot.exists()) return [];
    
    const conversations: Conversation[] = [];
    snapshot.forEach((childSnapshot) => {
      conversations.push(childSnapshot.val());
    });
    
    return conversations.sort((a, b) => b.lastActivity - a.lastActivity);
  }
  
  // Message operations
  async sendMessage(message: Message): Promise<string> {
    const messageRef = ref(this.db, DB_PATHS.MESSAGES);
    const newMessageRef = push(messageRef);
    const messageId = newMessageRef.key!;
    
    const messageData = {
      ...message,
      id: messageId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    await set(newMessageRef, messageData);
    
    // Update conversation last message
    await this.updateConversation(message.conversationId, {
      lastMessage: {
        id: messageId,
        content: message.content,
        senderId: message.senderId,
        timestamp: message.timestamp,
        type: message.type,
      },
      lastActivity: message.timestamp,
    });
    
    return messageId;
  }
  
  async getMessages(conversationId: string, limit: number = 50, startAfter?: string): Promise<Message[]> {
    const messagesRef = ref(this.db, DB_PATHS.MESSAGES);
    let messagesQuery = query(
      messagesRef,
      orderByChild('conversationId'),
      equalTo(conversationId),
      limitToLast(limit)
    );
    
    const snapshot = await get(messagesQuery);
    if (!snapshot.exists()) return [];
    
    const messages: Message[] = [];
    snapshot.forEach((childSnapshot) => {
      messages.push(childSnapshot.val());
    });
    
    return messages.sort((a, b) => a.timestamp - b.timestamp);
  }
  
  async updateMessage(messageId: string, updates: Partial<Message>): Promise<void> {
    const messageRef = ref(this.db, `${DB_PATHS.MESSAGES}/${messageId}`);
    await update(messageRef, {
      ...updates,
      updatedAt: Date.now(),
    });
  }
  
  async deleteMessage(messageId: string): Promise<void> {
    const messageRef = ref(this.db, `${DB_PATHS.MESSAGES}/${messageId}`);
    await update(messageRef, {
      deletedAt: Date.now(),
      updatedAt: Date.now(),
    });
  }
  
  // Typing indicator operations
  async setTypingIndicator(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    const typingRef = ref(this.db, `${DB_PATHS.TYPING}/${conversationId}/${userId}`);
    if (isTyping) {
      await set(typingRef, {
        isTyping: true,
        timestamp: Date.now(),
      });
    } else {
      await remove(typingRef);
    }
  }
  
  async getTypingIndicators(conversationId: string): Promise<TypingIndicator[]> {
    const typingRef = ref(this.db, `${DB_PATHS.TYPING}/${conversationId}`);
    const snapshot = await get(typingRef);
    if (!snapshot.exists()) return [];
    
    const indicators: TypingIndicator[] = [];
    snapshot.forEach((childSnapshot) => {
      const data = childSnapshot.val();
      if (data.isTyping) {
        indicators.push({
          userId: childSnapshot.key!,
          userName: '', // Will be populated by client
          conversationId,
          isTyping: true,
          timestamp: data.timestamp,
        });
      }
    });
    
    return indicators;
  }
  
  // Real-time listeners
  onUserPresence(userId: string, callback: (isOnline: boolean, lastSeen: number) => void): () => void {
    const presenceRef = ref(this.db, `${DB_PATHS.USER_PRESENCE}/${userId}`);
    const unsubscribe = onValue(presenceRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        callback(data.isOnline, data.lastSeen);
      }
    });
    return unsubscribe;
  }
  
  onConversationMessages(conversationId: string, callback: (messages: Message[]) => void): () => void {
    const messagesRef = ref(this.db, DB_PATHS.MESSAGES);
    const messagesQuery = query(
      messagesRef,
      orderByChild('conversationId'),
      equalTo(conversationId)
    );
    
    const unsubscribe = onValue(messagesQuery, (snapshot) => {
      if (!snapshot.exists()) {
        callback([]);
        return;
      }
      
      const messages: Message[] = [];
      snapshot.forEach((childSnapshot) => {
        messages.push(childSnapshot.val());
      });
      
      callback(messages.sort((a, b) => a.timestamp - b.timestamp));
    });
    
    return unsubscribe;
  }
  
  onTypingIndicators(conversationId: string, callback: (indicators: TypingIndicator[]) => void): () => void {
    const typingRef = ref(this.db, `${DB_PATHS.TYPING}/${conversationId}`);
    
    const unsubscribe = onValue(typingRef, (snapshot) => {
      if (!snapshot.exists()) {
        callback([]);
        return;
      }
      
      const indicators: TypingIndicator[] = [];
      snapshot.forEach((childSnapshot) => {
        const data = childSnapshot.val();
        if (data.isTyping) {
          indicators.push({
            userId: childSnapshot.key!,
            userName: '', // Will be populated by client
            conversationId,
            isTyping: true,
            timestamp: data.timestamp,
          });
        }
      });
      
      callback(indicators);
    });
    
    return unsubscribe;
  }
  
  // Cleanup
  cleanup(): void {
    // This would be called when the component unmounts
    // Firebase automatically handles cleanup for onValue listeners
  }
}

// Export singleton instance
export const chatDatabase = new ChatDatabase();
