export interface WebSocketMessage {
  type: 'notification' | 'metrics' | 'user_activity' | 'system_status';
  data: any;
  timestamp: number;
}

export interface RealtimeMetrics {
  activeUsers: number;
  totalViews: number;
  dailyRevenue: number;
  averageResponseTime: number;
  errorRate: number;
  systemUptime: number;
}

export class AdminWebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 5000;
  private listeners: Map<string, Function[]> = new Map();

  constructor(private url: string = 'ws://localhost:9002/ws/admin') {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('Admin WebSocket connected');
          this.reconnectAttempts = 0;
          this.emit('connected');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('Admin WebSocket disconnected:', event.code, event.reason);
          this.emit('disconnected');
          this.handleReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('Admin WebSocket error:', error);
          this.emit('error', error);
          reject(error);
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    this.emit(message.type, message.data);
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect().catch(console.error);
      }, this.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached');
    }
  }

  private emit(event: string, data?: any): void {
    const listeners = this.listeners.get(event) || [];
    listeners.forEach(listener => listener(data));
  }

  on(event: string, listener: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(listener);
  }

  off(event: string, listener: Function): void {
    const listeners = this.listeners.get(event) || [];
    const index = listeners.indexOf(listener);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  // Specific methods for admin functionality
  subscribeToMetrics(callback: (metrics: RealtimeMetrics) => void): void {
    this.on('metrics', callback);
    this.send({ type: 'subscribe', channel: 'metrics' });
  }

  subscribeToNotifications(callback: (notification: any) => void): void {
    this.on('notification', callback);
    this.send({ type: 'subscribe', channel: 'notifications' });
  }

  subscribeToUserActivity(callback: (activity: any) => void): void {
    this.on('user_activity', callback);
    this.send({ type: 'subscribe', channel: 'user_activity' });
  }

  subscribeToSystemStatus(callback: (status: any) => void): void {
    this.on('system_status', callback);
    this.send({ type: 'subscribe', channel: 'system_status' });
  }

  // Admin actions
  sendNotification(notification: any): void {
    this.send({
      type: 'admin_action',
      action: 'send_notification',
      data: notification
    });
  }

  updateSystemSettings(settings: any): void {
    this.send({
      type: 'admin_action',
      action: 'update_settings',
      data: settings
    });
  }

  broadcastMessage(message: string, type: 'info' | 'warning' | 'error' = 'info'): void {
    this.send({
      type: 'admin_action',
      action: 'broadcast_message',
      data: { message, type }
    });
  }
}

// Singleton instance
export const adminWebSocket = new AdminWebSocketService();
