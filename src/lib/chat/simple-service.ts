// Simple Chat Service - No WebSocket, No Complex Dependencies
// This service provides basic chat functionality without causing infinite loops

import type { 
  Message, 
  Conversation, 
  ChatUser, 
  TypingIndicator, 
  Call, 
  FileUpload,
  MessageSearchQuery,
  MessageSearchResult,
  ChatApiResponse,
  PaginatedResponse
} from './types';
import { realUsers } from '@/lib/data/real-users';
import { realAds } from '@/lib/data/real-ads';
import { realConversations, realMessages, addMessage, createConversation } from '@/lib/data/real-conversations';

export class SimpleChatService {
  private conversations: Conversation[] = realConversations.map(conv => ({
    id: conv.id,
    participants: conv.participants,
    lastMessage: conv.lastMessage ? {
      id: conv.lastMessage.id,
      conversationId: conv.lastMessage.conversationId,
      senderId: conv.lastMessage.senderId,
      content: conv.lastMessage.content,
      timestamp: conv.lastMessage.timestamp,
      status: conv.lastMessage.status,
      type: conv.lastMessage.type,
      replyTo: conv.lastMessage.replyTo,
      isEdited: conv.lastMessage.isEdited,
      editedAt: conv.lastMessage.editedAt,
      reactions: conv.lastMessage.reactions
    } : undefined,
    lastMessageAt: conv.lastMessageAt,
    unreadCount: conv.unreadCount,
    isActive: conv.isActive,
    createdAt: conv.createdAt,
    updatedAt: conv.updatedAt,
    adContext: conv.adId ? {
      adId: conv.adId,
      title: conv.adTitle || '',
      price: conv.adPrice || 0,
      currency: conv.adCurrency || 'تومان',
      image: conv.adImage || '',
      requesterName: conv.sellerId ? realUsers.find(u => u.uid === conv.sellerId)?.displayName || 'نامشخص' : 'نامشخص',
      requesterAvatar: conv.sellerId ? realUsers.find(u => u.uid === conv.sellerId)?.photoURL || '' : ''
    } : undefined
  }));
  private messages: Message[] = realMessages.map(msg => ({
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    content: msg.content,
    timestamp: msg.timestamp,
    status: msg.status,
    type: msg.type,
    replyTo: msg.replyTo,
    isEdited: msg.isEdited,
    editedAt: msg.editedAt,
    reactions: msg.reactions
  }));
  private users: ChatUser[] = realUsers.map(user => ({
    id: user.uid,
    name: user.displayName,
    username: user.username,
    displayName: user.displayName,
    email: user.email,
    avatar: user.photoURL,
    status: user.status as any,
    lastSeen: user.lastSeen,
    isOnline: user.isOnline,
    role: user.role as any,
    isVerified: user.isVerified,
    followersCount: user.followersCount,
    followingCount: user.followingCount,
    postsCount: user.postsCount,
    joinedAt: user.joinedAt,
    location: user.location,
    website: user.website,
    socialLinks: user.socialLinks,
  }));
  private isConnected = false;

  // User management
  async createUser(user: ChatUser): Promise<void> {
    this.users.push(user);
  }

  async updateUser(userId: string, updates: Partial<ChatUser>): Promise<void> {
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates };
    }
  }

  async getUser(userId: string): Promise<ChatUser | null> {
    return this.users.find(u => u.id === userId) || null;
  }

  async setUserPresence(userId: string, isOnline: boolean, status: string = 'available'): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      user.isOnline = isOnline;
      user.status = status as any;
      user.lastSeen = Date.now();
    }
  }

  // Conversation management
  async createConversation(conversation: Omit<Conversation, 'id'>): Promise<string> {
    const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newConversation: Conversation = {
      ...conversation,
      id: conversationId,
    };
    this.conversations.push(newConversation);
    return conversationId;
  }

  async getConversation(conversationId: string): Promise<Conversation | null> {
    return this.conversations.find(c => c.id === conversationId) || null;
  }

  async getUserConversations(userId: string): Promise<Conversation[]> {
    return this.conversations.filter(c => c.participants[userId]);
  }

  async updateConversation(conversationId: string, updates: Partial<Conversation>): Promise<void> {
    const conversationIndex = this.conversations.findIndex(c => c.id === conversationId);
    if (conversationIndex !== -1) {
      this.conversations[conversationIndex] = { ...this.conversations[conversationIndex], ...updates };
    }
  }

  async deleteConversation(conversationId: string): Promise<void> {
    this.conversations = this.conversations.filter(c => c.id !== conversationId);
  }

  // Message management
  async sendMessage(message: Omit<Message, 'id' | 'timestamp' | 'status'>): Promise<string> {
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newMessage: Message = {
      ...message,
      id: messageId,
      timestamp: Date.now(),
      status: 'sent',
    };
    this.messages.push(newMessage);
    return messageId;
  }

  async getMessages(conversationId: string, limit: number = 50, offset: number = 0): Promise<Message[]> {
    return this.messages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(offset, offset + limit)
      .reverse();
  }

  async getMessage(messageId: string): Promise<Message | null> {
    return this.messages.find(m => m.id === messageId) || null;
  }

  async updateMessage(messageId: string, updates: Partial<Message>): Promise<void> {
    const messageIndex = this.messages.findIndex(m => m.id === messageId);
    if (messageIndex !== -1) {
      this.messages[messageIndex] = { ...this.messages[messageIndex], ...updates };
    }
  }

  async deleteMessage(messageId: string): Promise<void> {
    this.messages = this.messages.filter(m => m.id !== messageId);
  }

  // Typing indicators
  async sendTypingIndicator(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    // Mock implementation - in real app, this would be sent via WebSocket
    console.log(`User ${userId} is ${isTyping ? 'typing' : 'not typing'} in conversation ${conversationId}`);
  }

  async setTypingIndicator(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    // Mock implementation - in real app, this would be sent via WebSocket
    console.log(`User ${userId} is ${isTyping ? 'typing' : 'not typing'} in conversation ${conversationId}`);
  }

  async getTypingIndicators(conversationId: string): Promise<TypingIndicator[]> {
    // Mock implementation - return empty array
    return [];
  }

  // File upload
  async uploadFile(file: File, conversationId?: string): Promise<FileUpload> {
    // Mock implementation
    const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      id: fileId,
      file,
      progress: 100,
      status: 'completed',
      url: URL.createObjectURL(file),
      metadata: {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      },
    };
  }

  // Search
  async searchMessages(query: MessageSearchQuery): Promise<MessageSearchResult> {
    const filteredMessages = this.messages.filter(message => {
      if (query.conversationId && message.conversationId !== query.conversationId) {
        return false;
      }
      if (query.senderId && message.senderId !== query.senderId) {
        return false;
      }
      if (query.query && !message.content.toLowerCase().includes(query.query.toLowerCase())) {
        return false;
      }
      return true;
    });

    const limit = query.limit || 50;
    const offset = query.offset || 0;
    const paginatedMessages = filteredMessages.slice(offset, offset + limit);

    return {
      messages: paginatedMessages,
      total: filteredMessages.length,
      hasMore: offset + limit < filteredMessages.length,
      query: query.query,
    };
  }

  // Call management
  async createCall(call: Omit<Call, 'id'>): Promise<string> {
    const callId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return callId;
  }

  async answerCall(callId: string, answer: RTCSessionDescriptionInit): Promise<void> {
    // Mock implementation
  }

  async addIceCandidate(callId: string, candidate: RTCIceCandidate): Promise<void> {
    // Mock implementation
  }

  async hangupCall(callId: string): Promise<void> {
    // Mock implementation
  }

  // Mark message as read
  async markMessageAsRead(messageId: string, userId: string, conversationId: string): Promise<void> {
    const message = this.messages.find(m => m.id === messageId);
    if (message) {
      message.readBy[userId] = Date.now();
    }
  }

  // Get conversations
  async getConversations(userId: string): Promise<Conversation[]> {
    return this.getUserConversations(userId);
  }

  // Pin conversation
  async pinConversation(conversationId: string, userId: string): Promise<void> {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.isPinned = true;
      this.emit('conversation:update', conversation);
    }
  }

  // Unpin conversation
  async unpinConversation(conversationId: string, userId: string): Promise<void> {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.isPinned = false;
      this.emit('conversation:update', conversation);
    }
  }

  // Archive conversation
  async archiveConversation(conversationId: string, userId: string): Promise<void> {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.isArchived = true;
      this.emit('conversation:update', conversation);
    }
  }

  // Unarchive conversation
  async unarchiveConversation(conversationId: string, userId: string): Promise<void> {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.isArchived = false;
      this.emit('conversation:update', conversation);
    }
  }

  // Mute conversation
  async muteConversation(conversationId: string, userId: string): Promise<void> {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.isMuted[userId] = true;
      this.emit('conversation:update', conversation);
    }
  }

  // Unmute conversation
  async unmuteConversation(conversationId: string, userId: string): Promise<void> {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.isMuted[userId] = false;
      this.emit('conversation:update', conversation);
    }
  }

  // WebSocket connection - simplified
  async connectWebSocket(userId: string): Promise<void> {
    // Mock connection - always succeed
    this.isConnected = true;
    console.log(`Mock WebSocket connected for user ${userId}`);
  }

  disconnectWebSocket(): void {
    this.isConnected = false;
    console.log('Mock WebSocket disconnected');
  }

  // Getters
  get connectionState(): string {
    return this.isConnected ? 'connected' : 'disconnected';
  }

  get connected(): boolean {
    return this.isConnected;
  }

  // Event system - simplified
  private listeners: Map<string, Set<Function>> = new Map();

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Function): void {
    if (this.listeners.has(event)) {
      this.listeners.get(event)!.delete(callback);
    }
  }

  emit(event: string, data?: any): void {
    if (this.listeners.has(event)) {
      this.listeners.get(event)!.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      });
    }
  }

  // Specific event methods for compatibility
  onMessageNew(callback: (message: Message) => void): void {
    this.on('message:new', callback);
  }

  onMessageUpdate(callback: (message: Message) => void): void {
    this.on('message:update', callback);
  }

  onMessageDelete(callback: (messageId: string) => void): void {
    this.on('message:delete', callback);
  }

  onConversationUpdate(callback: (conversation: Conversation) => void): void {
    this.on('conversation:update', callback);
  }

  onTypingStart(callback: (indicator: TypingIndicator) => void): void {
    this.on('typing:start', callback);
  }

  onTypingStop(callback: (indicator: TypingIndicator) => void): void {
    this.on('typing:stop', callback);
  }

  onUserPresence(callback: (data: { userId: string; isOnline: boolean; status: string }) => void): void {
    this.on('user:presence', callback);
  }

  onUserOnline(callback: (userId: string) => void): void {
    this.on('user:online', callback);
  }

  onUserOffline(callback: (userId: string) => void): void {
    this.on('user:offline', callback);
  }

  onConnectionOpen(callback: () => void): void {
    this.on('connection:open', callback);
  }

  onConnectionClose(callback: () => void): void {
    this.on('connection:close', callback);
  }

  onConnectionError(callback: (error: string) => void): void {
    this.on('connection:error', callback);
  }

  onConversationMessages(conversationId: string, callback: (messages: Message[]) => void): () => void {
    // Mock implementation - return unsubscribe function
    const handler = (messages: Message[]) => {
      const conversationMessages = messages.filter(m => m.conversationId === conversationId);
      callback(conversationMessages);
    };
    this.on('conversation:messages', handler);
    return () => this.off('conversation:messages', handler);
  }

  onTypingIndicators(conversationId: string, callback: (indicators: TypingIndicator[]) => void): () => void {
    // Mock implementation - return unsubscribe function
    const handler = (indicators: TypingIndicator[]) => {
      const conversationIndicators = indicators.filter(i => i.conversationId === conversationId);
      callback(conversationIndicators);
    };
    this.on('typing:indicators', handler);
    return () => this.off('typing:indicators', handler);
  }

  // Mock message sending with events
  async sendMessageWithEvents(message: Omit<Message, 'id' | 'timestamp' | 'status'>): Promise<string> {
    const messageId = await this.sendMessage(message);
    const newMessage = await this.getMessage(messageId);
    if (newMessage) {
      this.emit('message:new', newMessage);
    }
    return messageId;
  }

  // Override sendMessage to use real data
  async sendMessage(message: Omit<Message, 'id' | 'timestamp' | 'status'>): Promise<string> {
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newMessage: Message = {
      ...message,
      id: messageId,
      timestamp: Date.now(),
      status: 'sent',
    };
    this.messages.push(newMessage);
    
    // Also add to real messages
    addMessage({
      id: messageId,
      conversationId: message.conversationId,
      senderId: message.senderId,
      content: message.content,
      timestamp: Date.now(),
      status: 'sent',
      type: message.type || 'text',
      isEdited: false
    });
    
    // Emit message event
    this.emit('message:new', newMessage);
    
    // Simulate message status updates
    setTimeout(() => {
      newMessage.status = 'delivered';
      this.emit('message:update', newMessage);
    }, 1000);
    
    setTimeout(() => {
      newMessage.status = 'read';
      this.emit('message:update', newMessage);
    }, 3000);
    
    return messageId;
  }
}

// Export singleton instance
export const simpleChatService = new SimpleChatService();
