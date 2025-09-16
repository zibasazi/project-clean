'use client';

export interface WebSocketMessage {
  type: 'message' | 'typing' | 'presence' | 'notification' | 'call' | 'reaction';
  data: any;
  timestamp: number;
  userId: string;
  conversationId?: string;
}

export interface WebSocketConfig {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}

export class WebSocketService {
  private static instance: WebSocketService;
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private isConnected = false;

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 3000,
      maxReconnectAttempts: 5,
      heartbeatInterval: 30000,
      ...config
    };
  }

  static getInstance(config?: WebSocketConfig): WebSocketService {
    if (!WebSocketService.instance) {
      if (!config) {
        throw new Error('WebSocket config is required for first initialization');
      }
      WebSocketService.instance = new WebSocketService(config);
    }
    return WebSocketService.instance;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.config.url);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.emit('connected', {});
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket disconnected:', event.code, event.reason);
          this.isConnected = false;
          this.stopHeartbeat();
          this.emit('disconnected', { code: event.code, reason: event.reason });
          
          if (!event.wasClean && this.reconnectAttempts < this.config.maxReconnectAttempts!) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.emit('error', error);
          reject(error);
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    this.stopHeartbeat();
    this.clearReconnectTimer();
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    
    this.isConnected = false;
  }

  send(message: Partial<WebSocketMessage>): void {
    if (!this.isConnected || !this.ws) {
      console.warn('WebSocket not connected, message queued');
      return;
    }

    const fullMessage: WebSocketMessage = {
      type: 'message',
      data: {},
      timestamp: Date.now(),
      userId: '',
      ...message
    };

    this.ws.send(JSON.stringify(fullMessage));
  }

  on(event: string, callback: (data: any) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: (data: any) => void): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
    }
  }

  private emit(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in WebSocket event listener:', error);
        }
      });
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'message':
        this.emit('message', message.data);
        break;
      case 'typing':
        this.emit('typing', message.data);
        break;
      case 'presence':
        this.emit('presence', message.data);
        break;
      case 'notification':
        this.emit('notification', message.data);
        break;
      case 'call':
        this.emit('call', message.data);
        break;
      case 'reaction':
        this.emit('reaction', message.data);
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected && this.ws) {
        this.ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      }
    }, this.config.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    console.log(`Scheduling reconnect attempt ${this.reconnectAttempts}`);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnect failed:', error);
      });
    }, this.config.reconnectInterval);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  getReconnectAttempts(): number {
    return this.reconnectAttempts;
  }
}

// Mock WebSocket for development
export class MockWebSocketService extends WebSocketService {
  private mockTimer: NodeJS.Timeout | null = null;

  constructor() {
    super({ url: 'ws://mock' });
  }

  connect(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnected = true;
        this.emit('connected', {});
        this.startMockMessages();
        resolve();
      }, 1000);
    });
  }

  send(message: Partial<WebSocketMessage>): void {
    console.log('Mock WebSocket send:', message);
    // Simulate message echo
    setTimeout(() => {
      this.emit('message', {
        id: `mock_${Date.now()}`,
        content: message.data?.content || 'Mock response',
        timestamp: Date.now(),
        senderId: 'mock-user',
        type: 'text'
      });
    }, 500);
  }

  private startMockMessages(): void {
    this.mockTimer = setInterval(() => {
      // Simulate random events
      const events = ['typing', 'presence', 'notification'];
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      
      this.emit(randomEvent, {
        userId: 'mock-user',
        conversationId: 'mock-conversation',
        data: { type: randomEvent, timestamp: Date.now() }
      });
    }, 10000);
  }

  disconnect(): void {
    if (this.mockTimer) {
      clearInterval(this.mockTimer);
      this.mockTimer = null;
    }
    this.isConnected = false;
    this.emit('disconnected', {});
  }
}

// Export singleton instance
export const websocketService = typeof window !== 'undefined' 
  ? new MockWebSocketService() 
  : new WebSocketService({ url: 'ws://localhost:8080' });
