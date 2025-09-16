'use client';

import { MessageStatus } from './models';

export interface MessageStatusUpdate {
  messageId: string;
  conversationId: string;
  status: MessageStatus;
  timestamp: number;
  userId?: string; // For read receipts
}

export interface ReadReceipt {
  messageId: string;
  userId: string;
  readAt: number;
}

export interface MessageStatusInfo {
  messageId: string;
  status: MessageStatus;
  sentAt: number;
  deliveredAt?: number;
  readAt?: number;
  readBy: { [userId: string]: number };
  failedAt?: number;
  retryCount: number;
}

export class MessageStatusService {
  private static instance: MessageStatusService;
  private statusMap: Map<string, MessageStatusInfo> = new Map();
  private listeners: Set<(updates: MessageStatusUpdate[]) => void> = new Set();
  private retryQueue: Set<string> = new Set();
  private readonly MAX_RETRY_COUNT = 3;
  private readonly RETRY_DELAY = 5000; // 5 seconds

  static getInstance(): MessageStatusService {
    if (!MessageStatusService.instance) {
      MessageStatusService.instance = new MessageStatusService();
    }
    return MessageStatusService.instance;
  }

  // Subscribe to status updates
  subscribe(listener: (updates: MessageStatusUpdate[]) => void): () => void {
    this.listeners.add(listener);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Update message status
  updateMessageStatus(messageId: string, status: MessageStatus, userId?: string): void {
    const currentStatus = this.statusMap.get(messageId);
    const now = Date.now();

    const newStatus: MessageStatusInfo = {
      messageId,
      status,
      sentAt: currentStatus?.sentAt || now,
      deliveredAt: status === 'delivered' ? now : currentStatus?.deliveredAt,
      readAt: status === 'read' ? now : currentStatus?.readAt,
      readBy: currentStatus?.readBy || {},
      failedAt: status === 'failed' ? now : currentStatus?.failedAt,
      retryCount: currentStatus?.retryCount || 0,
    };

    // Add read receipt if user provided
    if (userId && status === 'read') {
      newStatus.readBy[userId] = now;
    }

    this.statusMap.set(messageId, newStatus);

    // Notify listeners
    this.notifyListeners([{
      messageId,
      conversationId: '', // Will be filled by caller
      status,
      timestamp: now,
      userId,
    }]);

    // Handle retry logic for failed messages
    if (status === 'failed' && newStatus.retryCount < this.MAX_RETRY_COUNT) {
      this.scheduleRetry(messageId);
    }
  }

  // Mark message as sent
  markAsSent(messageId: string): void {
    this.updateMessageStatus(messageId, 'sent');
  }

  // Mark message as delivered
  markAsDelivered(messageId: string): void {
    this.updateMessageStatus(messageId, 'delivered');
  }

  // Mark message as read
  markAsRead(messageId: string, userId: string): void {
    this.updateMessageStatus(messageId, 'read', userId);
  }

  // Mark message as failed
  markAsFailed(messageId: string): void {
    this.updateMessageStatus(messageId, 'failed');
  }

  // Get message status
  getMessageStatus(messageId: string): MessageStatusInfo | undefined {
    return this.statusMap.get(messageId);
  }

  // Get read receipts for a message
  getReadReceipts(messageId: string): ReadReceipt[] {
    const status = this.statusMap.get(messageId);
    if (!status) return [];

    return Object.entries(status.readBy).map(([userId, readAt]) => ({
      messageId,
      userId,
      readAt,
    }));
  }

  // Get unread messages for a user
  getUnreadMessages(conversationId: string, userId: string): string[] {
    const unreadMessages: string[] = [];
    
    for (const [messageId, status] of this.statusMap.entries()) {
      if (status.status !== 'read' && !status.readBy[userId]) {
        unreadMessages.push(messageId);
      }
    }
    
    return unreadMessages;
  }

  // Get status icon
  getStatusIcon(status: MessageStatus): string {
    switch (status) {
      case 'sending':
        return '⏳';
      case 'sent':
        return '✓';
      case 'delivered':
        return '✓✓';
      case 'read':
        return '✓✓';
      case 'failed':
        return '❌';
      default:
        return '?';
    }
  }

  // Get status color
  getStatusColor(status: MessageStatus): string {
    switch (status) {
      case 'sending':
        return 'text-gray-400';
      case 'sent':
        return 'text-gray-500';
      case 'delivered':
        return 'text-gray-600';
      case 'read':
        return 'text-blue-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  }

  // Get status text
  getStatusText(status: MessageStatus): string {
    switch (status) {
      case 'sending':
        return 'در حال ارسال';
      case 'sent':
        return 'ارسال شد';
      case 'delivered':
        return 'تحویل داده شد';
      case 'read':
        return 'خوانده شد';
      case 'failed':
        return 'خطا در ارسال';
      default:
        return 'نامشخص';
    }
  }

  // Format timestamp
  formatTimestamp(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) { // Less than 1 minute
      return 'همین الان';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes} دقیقه پیش`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours} ساعت پیش`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days} روز پیش`;
    }
  }

  // Check if message is read by user
  isReadByUser(messageId: string, userId: string): boolean {
    const status = this.statusMap.get(messageId);
    return status?.readBy[userId] !== undefined;
  }

  // Get last read message for user
  getLastReadMessage(conversationId: string, userId: string): string | null {
    let lastReadMessage: string | null = null;
    let lastReadTime = 0;

    for (const [messageId, status] of this.statusMap.entries()) {
      if (status.readBy[userId] && status.readBy[userId] > lastReadTime) {
        lastReadMessage = messageId;
        lastReadTime = status.readBy[userId];
      }
    }

    return lastReadMessage;
  }

  // Schedule retry for failed message
  private scheduleRetry(messageId: string): void {
    if (this.retryQueue.has(messageId)) return;

    this.retryQueue.add(messageId);
    
    setTimeout(() => {
      this.retryQueue.delete(messageId);
      
      const status = this.statusMap.get(messageId);
      if (status && status.status === 'failed' && status.retryCount < this.MAX_RETRY_COUNT) {
        // Retry sending the message
        this.retryMessage(messageId);
      }
    }, this.RETRY_DELAY);
  }

  // Retry sending a message
  private retryMessage(messageId: string): void {
    const status = this.statusMap.get(messageId);
    if (!status) return;

    // Increment retry count
    const newStatus = {
      ...status,
      retryCount: status.retryCount + 1,
      status: 'sending' as MessageStatus,
    };

    this.statusMap.set(messageId, newStatus);

    // Notify listeners
    this.notifyListeners([{
      messageId,
      conversationId: '', // Will be filled by caller
      status: 'sending',
      timestamp: Date.now(),
    }]);

    // Simulate retry attempt
    setTimeout(() => {
      // This would typically trigger the actual send logic
      // For now, we'll simulate success
      this.updateMessageStatus(messageId, 'sent');
    }, 1000);
  }

  // Notify all listeners
  private notifyListeners(updates: MessageStatusUpdate[]): void {
    this.listeners.forEach(listener => {
      try {
        listener(updates);
      } catch (error) {
        console.error('Error notifying status listener:', error);
      }
    });
  }

  // Cleanup
  destroy(): void {
    this.listeners.clear();
    this.statusMap.clear();
    this.retryQueue.clear();
  }
}

// Export singleton instance
export const messageStatusService = MessageStatusService.getInstance();
