'use client';

export interface Notification {
  id: string;
  type: 'message' | 'call' | 'mention' | 'reaction' | 'system';
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  conversationId?: string;
  messageId?: string;
  userId?: string;
  avatar?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actions?: {
    label: string;
    action: string;
    primary?: boolean;
  }[];
}

export class NotificationService {
  private static instance: NotificationService;
  private notifications: Notification[] = [];
  private listeners: Set<(notifications: Notification[]) => void> = new Set();
  private permission: NotificationPermission = 'default';

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Initialize notification service
  async initialize(): Promise<void> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.permission = await Notification.requestPermission();
    }
  }

  // Subscribe to notifications
  subscribe(listener: (notifications: Notification[]) => void): () => void {
    this.listeners.add(listener);
    listener(this.notifications);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Add notification
  addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>): string {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: Notification = {
      ...notification,
      id,
      timestamp: Date.now(),
      isRead: false,
    };

    this.notifications.unshift(newNotification);
    this.notifyListeners();

    // Show browser notification if permission granted
    if (this.permission === 'granted') {
      this.showBrowserNotification(newNotification);
    }

    return id;
  }

  // Mark notification as read
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      this.notifyListeners();
    }
  }

  // Mark all as read
  markAllAsRead(): void {
    this.notifications.forEach(n => n.isRead = true);
    this.notifyListeners();
  }

  // Remove notification
  removeNotification(notificationId: string): void {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.notifyListeners();
  }

  // Clear all notifications
  clearAll(): void {
    this.notifications = [];
    this.notifyListeners();
  }

  // Get unread count
  getUnreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  // Show browser notification
  private showBrowserNotification(notification: Notification): void {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    const browserNotification = new Notification(notification.title, {
      body: notification.message,
      icon: notification.avatar || '/favicon.ico',
      tag: notification.id,
      requireInteraction: notification.priority === 'urgent',
    });

    browserNotification.onclick = () => {
      window.focus();
      this.markAsRead(notification.id);
      browserNotification.close();
    };

    // Auto close after 5 seconds for non-urgent notifications
    if (notification.priority !== 'urgent') {
      setTimeout(() => {
        browserNotification.close();
      }, 5000);
    }
  }

  // Notify listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener([...this.notifications]);
      } catch (error) {
        console.error('Error notifying notification listener:', error);
      }
    });
  }
}

export const notificationService = NotificationService.getInstance();
