// WebSocket Service for Real-time Chat
// This file handles all WebSocket connections and real-time communication

import { EventEmitter } from 'events';
import { DatabaseSchema } from '@/lib/database/schema';
import { UserModel, ConversationModel, MessageModel } from '@/lib/chat/models';

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
  id: string;
}

export interface WebSocketEvents {
  // Connection events
  'connection:open': () => void;
  'connection:close': () => void;
  'connection:error': (error: string) => void;
  'connection:reconnecting': () => void;
  'connection:reconnected': () => void;

  // Message events
  'message:new': (message: MessageModel) => void;
  'message:update': (message: MessageModel) => void;
  'message:delete': (messageId: string) => void;
  'message:read': (messageId: string, userId: string, timestamp: number) => void;
  'message:typing': (conversationId: string, userId: string, isTyping: boolean) => void;

  // Conversation events
  'conversation:new': (conversation: ConversationModel) => void;
  'conversation:update': (conversation: ConversationModel) => void;
  'conversation:join': (conversationId: string, userId: string) => void;
  'conversation:leave': (conversationId: string, userId: string) => void;

  // User presence events
  'user:online': (userId: string) => void;
  'user:offline': (userId: string) => void;
  'user:status': (userId: string, status: string) => void;

  // File upload events
  'file:upload:progress': (uploadId: string, progress: number) => void;
  'file:upload:complete': (uploadId: string, url: string) => void;
  'file:upload:error': (uploadId: string, error: string) => void;

  // Call events
  'call:incoming': (call: any) => void;
  'call:accepted': (call: any) => void;
  'call:declined': (call: any) => void;
  'call:ended': (call: any) => void;

  // Notification events
  'notification:new': (notification: any) => void;
  'notification:read': (notificationId: string) => void;
}

export class WebSocketService extends EventEmitter {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectInterval: number = 3000;
  private heartbeatInterval: number = 30000;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private isConnecting: boolean = false;
  private isConnected: boolean = false;
  private messageQueue: WebSocketMessage[] = [];
  private userId: string | null = null;
  private token: string | null = null;

  constructor(url: string) {
    super();
    this.url = url;
  }

  // Connection management
  async connect(userId: string, token: string): Promise<void> {
    if (this.isConnecting || this.isConnected) {
      return;
    }

    this.isConnecting = true;
    this.userId = userId;
    this.token = token;

    try {
      const wsUrl = `${this.url}?userId=${userId}&token=${token}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = this.handleOpen.bind(this);
      this.ws.onclose = this.handleClose.bind(this);
      this.ws.onerror = this.handleError.bind(this);
      this.ws.onmessage = this.handleMessage.bind(this);

    } catch (error) {
      this.isConnecting = false;
      this.emit('connection:error', error instanceof Error ? error.message : 'Connection failed');
      throw error;
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.isConnecting = false;
    this.clearHeartbeat();
    this.emit('connection:close');
  }

  private handleOpen(): void {
    this.isConnecting = false;
    this.isConnected = true;
    this.reconnectAttempts = 0;
    this.startHeartbeat();
    this.processMessageQueue();
    this.emit('connection:open');
  }

  private handleClose(event: CloseEvent): void {
    this.isConnected = false;
    this.isConnecting = false;
    this.clearHeartbeat();
    this.emit('connection:close');

    // Attempt to reconnect if not intentionally closed
    if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
      this.scheduleReconnect();
    }
  }

  private handleError(error: Event): void {
    this.isConnecting = false;
    this.emit('connection:error', 'WebSocket error occurred');
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const message: WebSocketMessage = JSON.parse(event.data);
      this.processMessage(message);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  private processMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'message:new':
        this.emit('message:new', new MessageModel(message.data));
        break;
      case 'message:update':
        this.emit('message:update', new MessageModel(message.data));
        break;
      case 'message:delete':
        this.emit('message:delete', message.data.messageId);
        break;
      case 'message:read':
        this.emit('message:read', message.data.messageId, message.data.userId, message.data.timestamp);
        break;
      case 'message:typing':
        this.emit('message:typing', message.data.conversationId, message.data.userId, message.data.isTyping);
        break;
      case 'conversation:new':
        this.emit('conversation:new', new ConversationModel(message.data));
        break;
      case 'conversation:update':
        this.emit('conversation:update', new ConversationModel(message.data));
        break;
      case 'conversation:join':
        this.emit('conversation:join', message.data.conversationId, message.data.userId);
        break;
      case 'conversation:leave':
        this.emit('conversation:leave', message.data.conversationId, message.data.userId);
        break;
      case 'user:online':
        this.emit('user:online', message.data.userId);
        break;
      case 'user:offline':
        this.emit('user:offline', message.data.userId);
        break;
      case 'user:status':
        this.emit('user:status', message.data.userId, message.data.status);
        break;
      case 'file:upload:progress':
        this.emit('file:upload:progress', message.data.uploadId, message.data.progress);
        break;
      case 'file:upload:complete':
        this.emit('file:upload:complete', message.data.uploadId, message.data.url);
        break;
      case 'file:upload:error':
        this.emit('file:upload:error', message.data.uploadId, message.data.error);
        break;
      case 'call:incoming':
        this.emit('call:incoming', message.data);
        break;
      case 'call:accepted':
        this.emit('call:accepted', message.data);
        break;
      case 'call:declined':
        this.emit('call:declined', message.data);
        break;
      case 'call:ended':
        this.emit('call:ended', message.data);
        break;
      case 'notification:new':
        this.emit('notification:new', message.data);
        break;
      case 'notification:read':
        this.emit('notification:read', message.data.notificationId);
        break;
      case 'pong':
        // Heartbeat response
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  // Message sending
  private sendMessage(message: WebSocketMessage): void {
    if (this.isConnected && this.ws) {
      this.ws.send(JSON.stringify(message));
    } else {
      this.messageQueue.push(message);
    }
  }

  private processMessageQueue(): void {
    while (this.messageQueue.length > 0 && this.isConnected) {
      const message = this.messageQueue.shift();
      if (message) {
        this.sendMessage(message);
      }
    }
  }

  // Public API methods
  sendNewMessage(message: MessageModel): void {
    this.sendMessage({
      type: 'message:new',
      data: message.toJSON(),
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendMessageUpdate(message: MessageModel): void {
    this.sendMessage({
      type: 'message:update',
      data: message.toJSON(),
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendMessageDelete(messageId: string): void {
    this.sendMessage({
      type: 'message:delete',
      data: { messageId },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendMessageRead(messageId: string, userId: string): void {
    this.sendMessage({
      type: 'message:read',
      data: { messageId, userId, timestamp: Date.now() },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendTypingIndicator(conversationId: string, isTyping: boolean): void {
    this.sendMessage({
      type: 'message:typing',
      data: { conversationId, userId: this.userId, isTyping },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendConversationUpdate(conversation: ConversationModel): void {
    this.sendMessage({
      type: 'conversation:update',
      data: conversation.toJSON(),
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendUserStatus(status: string): void {
    this.sendMessage({
      type: 'user:status',
      data: { userId: this.userId, status },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendFileUploadProgress(uploadId: string, progress: number): void {
    this.sendMessage({
      type: 'file:upload:progress',
      data: { uploadId, progress },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendFileUploadComplete(uploadId: string, url: string): void {
    this.sendMessage({
      type: 'file:upload:complete',
      data: { uploadId, url },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendFileUploadError(uploadId: string, error: string): void {
    this.sendMessage({
      type: 'file:upload:error',
      data: { uploadId, error },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendCallOffer(call: any): void {
    this.sendMessage({
      type: 'call:offer',
      data: call,
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendCallAnswer(call: any): void {
    this.sendMessage({
      type: 'call:answer',
      data: call,
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendCallDecline(callId: string): void {
    this.sendMessage({
      type: 'call:decline',
      data: { callId },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  sendCallEnd(callId: string): void {
    this.sendMessage({
      type: 'call:end',
      data: { callId },
      timestamp: Date.now(),
      id: this.generateMessageId(),
    });
  }

  // Heartbeat management
  private startHeartbeat(): void {
    this.clearHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        this.sendMessage({
          type: 'ping',
          data: {},
          timestamp: Date.now(),
          id: this.generateMessageId(),
        });
      }
    }, this.heartbeatInterval);
  }

  private clearHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // Reconnection management
  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    this.emit('connection:reconnecting');
    
    setTimeout(() => {
      if (this.userId && this.token) {
        this.connect(this.userId, this.token).catch(() => {
          // Reconnection failed, will be handled by the close event
        });
      }
    }, this.reconnectInterval * this.reconnectAttempts);
  }

  // Utility methods
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Getters
  getIsConnected(): boolean {
    return this.isConnected;
  }

  getIsConnecting(): boolean {
    return this.isConnecting;
  }

  getReconnectAttempts(): number {
    return this.reconnectAttempts;
  }

  getUserId(): string | null {
    return this.userId;
  }
}

// Singleton instance
let wsService: WebSocketService | null = null;

export function getWebSocketService(): WebSocketService {
  if (!wsService) {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:9002/ws';
    wsService = new WebSocketService(wsUrl);
  }
  return wsService;
}

export function createWebSocketService(url: string): WebSocketService {
  return new WebSocketService(url);
}