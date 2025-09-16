// WebSocket Client Manager
export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
  id?: string;
}

export interface WebSocketConfig {
  url: string;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
  messageTimeout: number;
}

export interface WebSocketEventHandlers {
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (error: Event) => void;
  onMessage?: (message: WebSocketMessage) => void;
  onReconnect?: (attempt: number) => void;
  onMaxReconnectAttemptsReached?: () => void;
}

export class WebSocketClientManager {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private handlers: WebSocketEventHandlers;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private messageQueue: WebSocketMessage[] = [];
  private isConnecting = false;
  private isDestroyed = false;

  constructor(config: Partial<WebSocketConfig> = {}, handlers: WebSocketEventHandlers = {}) {
    this.config = {
      url: config.url || 'ws://localhost:3001',
      reconnectInterval: config.reconnectInterval || 3000,
      maxReconnectAttempts: config.maxReconnectAttempts || 5,
      heartbeatInterval: config.heartbeatInterval || 30000,
      messageTimeout: config.messageTimeout || 10000
    };
    this.handlers = handlers;
  }

  connect(userId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting || this.isDestroyed) {
        reject(new Error('Connection already in progress or destroyed'));
        return;
      }

      this.isConnecting = true;
      const url = `${this.config.url}?userId=${encodeURIComponent(userId)}`;

      try {
        this.ws = new WebSocket(url);

        const connectTimeout = setTimeout(() => {
          if (this.ws?.readyState === WebSocket.CONNECTING) {
            this.ws.close();
            reject(new Error('Connection timeout'));
          }
        }, this.config.messageTimeout);

        this.ws.onopen = () => {
          clearTimeout(connectTimeout);
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.flushMessageQueue();
          this.handlers.onOpen?.();
          resolve();
        };

        this.ws.onclose = (event) => {
          clearTimeout(connectTimeout);
          this.isConnecting = false;
          this.stopHeartbeat();
          this.handlers.onClose?.(event);
          
          if (!this.isDestroyed && event.code !== 1000) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (error) => {
          clearTimeout(connectTimeout);
          this.isConnecting = false;
          this.handlers.onError?.(error);
          reject(error);
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handlers.onMessage?.(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  disconnect(): void {
    this.isDestroyed = true;
    this.stopHeartbeat();
    this.clearReconnectTimer();
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
  }

  send(message: WebSocketMessage): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        // Queue message for later
        this.messageQueue.push(message);
        reject(new Error('WebSocket not connected'));
        return;
      }

      try {
        const messageWithId = {
          ...message,
          id: message.id || this.generateMessageId(),
          timestamp: new Date().toISOString()
        };

        this.ws.send(JSON.stringify(messageWithId));
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  sendAndWaitForResponse(message: WebSocketMessage, responseType: string): Promise<WebSocketMessage> {
    return new Promise((resolve, reject) => {
      const messageId = this.generateMessageId();
      const timeout = setTimeout(() => {
        reject(new Error('Message timeout'));
      }, this.config.messageTimeout);

      const originalOnMessage = this.handlers.onMessage;
      this.handlers.onMessage = (response) => {
        if (response.id === messageId && response.type === responseType) {
          clearTimeout(timeout);
          this.handlers.onMessage = originalOnMessage;
          resolve(response);
        } else if (originalOnMessage) {
          originalOnMessage(response);
        }
      };

      this.send({ ...message, id: messageId }).catch(reject);
    });
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      this.handlers.onMaxReconnectAttemptsReached?.();
      return;
    }

    this.reconnectAttempts++;
    this.handlers.onReconnect?.(this.reconnectAttempts);

    this.reconnectTimer = setTimeout(() => {
      if (!this.isDestroyed) {
        this.connect('').catch(console.error);
      }
    }, this.config.reconnectInterval);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send({
          type: 'heartbeat',
          data: { timestamp: new Date().toISOString() }
        }).catch(console.error);
      }
    }, this.config.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message).catch(console.error);
      }
    }
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  get connectionState(): number {
    return this.ws?.readyState || WebSocket.CLOSED;
  }

  get stats() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      queuedMessages: this.messageQueue.length,
      connectionState: this.connectionState
    };
  }
}

// Singleton manager for the app
class WebSocketManager {
  private client: WebSocketClientManager | null = null;
  private userId: string | null = null;

  connect(userId: string, handlers: WebSocketEventHandlers = {}): Promise<void> {
    if (this.client && this.userId === userId) {
      return Promise.resolve();
    }

    this.disconnect();
    this.userId = userId;
    this.client = new WebSocketClientManager({}, handlers);
    return this.client.connect(userId);
  }

  disconnect(): void {
    if (this.client) {
      this.client.disconnect();
      this.client = null;
    }
    this.userId = null;
  }

  send(message: WebSocketMessage): Promise<void> {
    if (!this.client) {
      return Promise.reject(new Error('WebSocket not connected'));
    }
    return this.client.send(message);
  }

  sendAndWaitForResponse(message: WebSocketMessage, responseType: string): Promise<WebSocketMessage> {
    if (!this.client) {
      return Promise.reject(new Error('WebSocket not connected'));
    }
    return this.client.sendAndWaitForResponse(message, responseType);
  }

  get isConnected(): boolean {
    return this.client?.isConnected || false;
  }

  get stats() {
    return this.client?.stats || null;
  }
}

export const webSocketManager = new WebSocketManager();
