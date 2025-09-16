// Chat Service Layer
// This service handles all chat-related business logic and API calls

import { chatDatabase } from './schema';
import { chatWebSocket } from './websocket';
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

export class ChatService {
  private ws = chatWebSocket;
  private db = chatDatabase;

  // User management
  async createUser(user: ChatUser): Promise<void> {
    await this.db.createUser(user);
    await this.db.setUserPresence(user.id, true, user.status || 'available');
  }

  async updateUser(userId: string, updates: Partial<ChatUser>): Promise<void> {
    await this.db.updateUser(userId, updates);
  }

  async getUser(userId: string): Promise<ChatUser | null> {
    return await this.db.getUser(userId);
  }

  async setUserPresence(userId: string, isOnline: boolean, status: string = 'available'): Promise<void> {
    await this.db.setUserPresence(userId, isOnline, status);
  }

  // Conversation management
  async createConversation(conversation: Omit<Conversation, 'id'>): Promise<string> {
    return await this.db.createConversation(conversation as Conversation);
  }

  async getConversation(conversationId: string): Promise<Conversation | null> {
    return await this.db.getConversation(conversationId);
  }

  async getUserConversations(userId: string): Promise<Conversation[]> {
    return await this.db.getUserConversations(userId);
  }

  async updateConversation(conversationId: string, updates: Partial<Conversation>): Promise<void> {
    await this.db.updateConversation(conversationId, updates);
  }

  async archiveConversation(conversationId: string): Promise<void> {
    await this.db.updateConversation(conversationId, {
      isActive: false,
      isArchived: true,
    });
  }

  // Message management
  async sendMessage(message: Omit<Message, 'id'>): Promise<string> {
    const messageId = await this.db.sendMessage(message as Message);
    
    // Send through WebSocket for real-time delivery
    this.ws.sendMessage(message as Message);
    
    return messageId;
  }

  async getMessages(conversationId: string, limit: number = 50, startAfter?: string): Promise<Message[]> {
    return await this.db.getMessages(conversationId, limit, startAfter);
  }

  async updateMessage(messageId: string, updates: Partial<Message>): Promise<void> {
    await this.db.updateMessage(messageId, updates);
  }

  async deleteMessage(messageId: string): Promise<void> {
    await this.db.deleteMessage(messageId);
  }

  async markMessageAsRead(messageId: string, userId: string, conversationId: string): Promise<void> {
    const message = await this.getMessages(conversationId, 1000).then(messages => 
      messages.find(m => m.id === messageId)
    );
    
    if (message) {
      await this.db.updateMessage(messageId, {
        readBy: {
          ...message.readBy,
          [userId]: Date.now(),
        },
      });
      
      // Send read receipt through WebSocket
      this.ws.markMessageAsRead(messageId, conversationId);
    }
  }

  // Typing indicators
  async setTypingIndicator(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    await this.db.setTypingIndicator(conversationId, userId, isTyping);
    this.ws.sendTypingIndicator(conversationId, isTyping);
  }

  async getTypingIndicators(conversationId: string): Promise<TypingIndicator[]> {
    return await this.db.getTypingIndicators(conversationId);
  }

  // File upload
  async uploadFile(file: File, conversationId: string): Promise<FileUpload> {
    const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const fileUpload: FileUpload = {
      id: uploadId,
      file,
      progress: 0,
      status: 'pending',
      metadata: {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      },
    };

    try {
      // Simulate file upload progress
      fileUpload.status = 'uploading';
      
      // In a real implementation, you would upload to a file storage service
      // For now, we'll simulate the upload
      await this.simulateFileUpload(fileUpload);
      
      fileUpload.status = 'completed';
      fileUpload.url = `https://example.com/files/${uploadId}`;
      
      if (file.type.startsWith('image/')) {
        fileUpload.thumbnailUrl = `https://example.com/thumbnails/${uploadId}`;
      }
      
      return fileUpload;
    } catch (error) {
      fileUpload.status = 'error';
      fileUpload.error = error instanceof Error ? error.message : 'Upload failed';
      throw error;
    }
  }

  private async simulateFileUpload(fileUpload: FileUpload): Promise<void> {
    return new Promise((resolve, reject) => {
      const interval = setInterval(() => {
        fileUpload.progress += Math.random() * 20;
        
        if (fileUpload.progress >= 100) {
          fileUpload.progress = 100;
          clearInterval(interval);
          resolve();
        }
      }, 100);
      
      // Simulate upload failure for large files
      if (fileUpload.file.size > 10 * 1024 * 1024) { // 10MB
        setTimeout(() => {
          clearInterval(interval);
          reject(new Error('File too large'));
        }, 1000);
      }
    });
  }

  // Search
  async searchMessages(query: MessageSearchQuery): Promise<MessageSearchResult> {
    // This is a simplified search implementation
    // In a real application, you would use a proper search engine like Elasticsearch
    
    const messages = await this.db.getMessages(query.conversationId || '', 1000);
    
    const filteredMessages = messages.filter(message => {
      if (query.query && !message.content.toLowerCase().includes(query.query.toLowerCase())) {
        return false;
      }
      if (query.type && message.type !== query.type) {
        return false;
      }
      if (query.senderId && message.senderId !== query.senderId) {
        return false;
      }
      if (query.dateFrom && message.timestamp < query.dateFrom) {
        return false;
      }
      if (query.dateTo && message.timestamp > query.dateTo) {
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
    // In a real implementation, you would store the call in the database
    const callId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const callData: Call = {
      ...call,
      id: callId,
      createdAt: Date.now(),
    };

    // Send call offer through WebSocket
    this.ws.sendCallOffer(callData);
    
    return callId;
  }

  async answerCall(callId: string, answer: RTCSessionDescriptionInit): Promise<void> {
    this.ws.sendCallAnswer(callId, answer);
  }

  async addIceCandidate(callId: string, candidate: RTCIceCandidate): Promise<void> {
    this.ws.sendIceCandidate(callId, candidate);
  }

  async hangupCall(callId: string): Promise<void> {
    this.ws.sendCallHangup(callId);
  }

  // WebSocket connection
  async connectWebSocket(userId: string): Promise<void> {
    await this.ws.connect(userId);
  }

  disconnectWebSocket(): void {
    this.ws.disconnect();
  }

  // Event listeners
  onMessageNew(callback: (message: Message) => void): void {
    this.ws.on('message:new', callback);
  }

  onMessageUpdate(callback: (message: Message) => void): void {
    this.ws.on('message:update', callback);
  }

  onMessageDelete(callback: (messageId: string) => void): void {
    this.ws.on('message:delete', callback);
  }

  onTypingStart(callback: (indicator: TypingIndicator) => void): void {
    this.ws.on('typing:start', callback);
  }

  onTypingStop(callback: (indicator: TypingIndicator) => void): void {
    this.ws.on('typing:stop', callback);
  }

  onUserOnline(callback: (userId: string) => void): void {
    this.ws.on('user:online', callback);
  }

  onUserOffline(callback: (userId: string) => void): void {
    this.ws.on('user:offline', callback);
  }

  onConversationUpdate(callback: (conversation: Conversation) => void): void {
    this.ws.on('conversation:update', callback);
  }

  onCallIncoming(callback: (call: Call) => void): void {
    this.ws.on('call:incoming', callback);
  }

  onCallAccepted(callback: (call: Call) => void): void {
    this.ws.on('call:accepted', callback);
  }

  onCallDeclined(callback: (call: Call) => void): void {
    this.ws.on('call:declined', callback);
  }

  onCallEnded(callback: (call: Call) => void): void {
    this.ws.on('call:ended', callback);
  }

  onConnectionOpen(callback: () => void): void {
    this.ws.on('connection:open', callback);
  }

  onConnectionClose(callback: () => void): void {
    this.ws.on('connection:close', callback);
  }

  onConnectionError(callback: (error: string) => void): void {
    this.ws.on('connection:error', callback);
  }

  // Real-time listeners
  onConversationMessages(conversationId: string, callback: (messages: Message[]) => void): () => void {
    return this.db.onConversationMessages(conversationId, callback);
  }

  onTypingIndicators(conversationId: string, callback: (indicators: TypingIndicator[]) => void): () => void {
    return this.db.onTypingIndicators(conversationId, callback);
  }

  onUserPresence(userId: string, callback: (isOnline: boolean, lastSeen: number) => void): () => void {
    return this.db.onUserPresence(userId, callback);
  }

  // Utility methods
  get isConnected(): boolean {
    return this.ws.isConnected;
  }

  get connectionState(): number {
    return this.ws.connectionState;
  }

  // Event listener management
  on(event: string, callback: Function): void {
    this.ws.on(event, callback);
  }

  off(event: string, callback?: Function): void {
    this.ws.off(event, callback);
  }

  // Cleanup
  cleanup(): void {
    this.db.cleanup();
    this.ws.disconnect();
  }
}

// Export singleton instance
export const chatService = new ChatService();
