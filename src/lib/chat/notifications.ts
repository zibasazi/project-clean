'use client';

export interface ChatNotification {
  id: string;
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  timestamp: number;
  type: 'message' | 'call' | 'system';
  conversationId?: string;
  messageId?: string;
  senderId?: string;
  senderName?: string;
}

export class ChatNotifications {
  private static instance: ChatNotifications;
  private notifications: ChatNotification[] = [];
  private listeners: Set<(notification: ChatNotification) => void> = new Set();

  static getInstance(): ChatNotifications {
    if (!ChatNotifications.instance) {
      ChatNotifications.instance = new ChatNotifications();
    }
    return ChatNotifications.instance;
  }

  // Request notification permission
  async requestPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }

  // Create message notification
  createMessageNotification(
    message: any,
    conversation: any,
    senderName: string
  ): ChatNotification {
    const notification: ChatNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: senderName,
      body: message.content || 'پیام جدید',
      icon: conversation.avatar || '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      tag: `conversation_${conversation.id}`,
      data: {
        conversationId: conversation.id,
        messageId: message.id,
        senderId: message.senderId
      },
      timestamp: Date.now(),
      type: 'message',
      conversationId: conversation.id,
      messageId: message.id,
      senderId: message.senderId,
      senderName
    };

    this.notifications.push(notification);
    return notification;
  }

  // Show notification
  async showNotification(notification: ChatNotification): Promise<void> {
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.body,
        icon: notification.icon,
        badge: notification.badge,
        tag: notification.tag,
        data: notification.data
      });

      browserNotification.onclick = () => {
        window.focus();
        // Navigate to conversation
        if (notification.conversationId) {
          window.location.href = `/chat?conversation=${notification.conversationId}`;
        }
        browserNotification.close();
      };
    }

    // Show in-app notification
    this.showInAppNotification(notification);
  }

  // Show in-app notification
  showInAppNotification(notification: ChatNotification): void {
    // Notify listeners
    this.listeners.forEach(listener => {
      try {
        listener(notification);
      } catch (error) {
        console.error('Error in notification listener:', error);
      }
    });
  }

  // Add notification listener
  addListener(listener: (notification: ChatNotification) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get notifications
  getNotifications(conversationId?: string): ChatNotification[] {
    if (conversationId) {
      return this.notifications.filter(n => n.conversationId === conversationId);
    }
    return this.notifications;
  }

  // Mark notification as read
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      // Remove from list or mark as read
      this.notifications = this.notifications.filter(n => n.id !== notificationId);
    }
  }

  // Clear all notifications
  clearAll(): void {
    this.notifications = [];
  }

  // Clear notifications for conversation
  clearConversation(conversationId: string): void {
    this.notifications = this.notifications.filter(n => n.conversationId !== conversationId);
  }
}

// Export singleton instance
export const chatNotifications = ChatNotifications.getInstance();