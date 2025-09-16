// Offline Message Queue System
// This service handles message queuing when the user is offline

import { chatService } from './service';
import type { Message, Conversation } from './types';

interface QueuedMessage {
  id: string;
  message: Omit<Message, 'id'>;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
  status: 'pending' | 'sending' | 'sent' | 'failed';
}

export class OfflineQueueService {
  private queue: QueuedMessage[] = [];
  private isOnline = true;
  private isProcessing = false;
  private retryInterval: NodeJS.Timeout | null = null;
  private maxRetries = 3;
  private retryDelay = 1000; // 1 second

  constructor() {
    this.initializeQueue();
    this.setupOnlineStatusListener();
  }

  // Initialize queue from localStorage
  private initializeQueue(): void {
    try {
      const stored = localStorage.getItem('chat-offline-queue');
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading offline queue:', error);
      this.queue = [];
    }
  }

  // Save queue to localStorage
  private saveQueue(): void {
    try {
      localStorage.setItem('chat-offline-queue', JSON.stringify(this.queue));
    } catch (error) {
      console.error('Error saving offline queue:', error);
    }
  }

  // Setup online/offline status listener
  private setupOnlineStatusListener(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.processQueue();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.stopProcessing();
      });
    }
  }

  // Add message to queue
  addMessage(message: Omit<Message, 'id'>): string {
    const queuedMessage: QueuedMessage = {
      id: `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: this.maxRetries,
      status: 'pending',
    };

    this.queue.push(queuedMessage);
    this.saveQueue();

    // If online, try to send immediately
    if (this.isOnline) {
      this.processQueue();
    }

    return queuedMessage.id;
  }

  // Process the queue
  private async processQueue(): Promise<void> {
    if (this.isProcessing || !this.isOnline || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      const pendingMessages = this.queue.filter(msg => msg.status === 'pending' || msg.status === 'failed');
      
      for (const queuedMessage of pendingMessages) {
        if (queuedMessage.retryCount >= queuedMessage.maxRetries) {
          queuedMessage.status = 'failed';
          continue;
        }

        try {
          queuedMessage.status = 'sending';
          this.saveQueue();

          // Send message through chat service
          await chatService.sendMessage(queuedMessage.message);
          
          queuedMessage.status = 'sent';
          this.saveQueue();
        } catch (error) {
          console.error('Error sending queued message:', error);
          queuedMessage.retryCount++;
          queuedMessage.status = 'failed';
          this.saveQueue();
        }
      }

      // Remove sent messages from queue
      this.queue = this.queue.filter(msg => msg.status !== 'sent');
      this.saveQueue();

    } catch (error) {
      console.error('Error processing queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  // Start processing queue with retry
  private startProcessing(): void {
    if (this.retryInterval) {
      clearInterval(this.retryInterval);
    }

    this.retryInterval = setInterval(() => {
      this.processQueue();
    }, this.retryDelay);
  }

  // Stop processing queue
  private stopProcessing(): void {
    if (this.retryInterval) {
      clearInterval(this.retryInterval);
      this.retryInterval = null;
    }
  }

  // Get queue status
  getQueueStatus(): {
    total: number;
    pending: number;
    sending: number;
    sent: number;
    failed: number;
  } {
    return {
      total: this.queue.length,
      pending: this.queue.filter(msg => msg.status === 'pending').length,
      sending: this.queue.filter(msg => msg.status === 'sending').length,
      sent: this.queue.filter(msg => msg.status === 'sent').length,
      failed: this.queue.filter(msg => msg.status === 'failed').length,
    };
  }

  // Get failed messages
  getFailedMessages(): QueuedMessage[] {
    return this.queue.filter(msg => msg.status === 'failed');
  }

  // Retry failed messages
  async retryFailedMessages(): Promise<void> {
    const failedMessages = this.getFailedMessages();
    
    for (const message of failedMessages) {
      message.status = 'pending';
      message.retryCount = 0;
    }

    this.saveQueue();
    await this.processQueue();
  }

  // Clear sent messages
  clearSentMessages(): void {
    this.queue = this.queue.filter(msg => msg.status !== 'sent');
    this.saveQueue();
  }

  // Clear all messages
  clearAllMessages(): void {
    this.queue = [];
    this.saveQueue();
  }

  // Remove specific message from queue
  removeMessage(messageId: string): boolean {
    const initialLength = this.queue.length;
    this.queue = this.queue.filter(msg => msg.id !== messageId);
    this.saveQueue();
    return this.queue.length < initialLength;
  }

  // Update message status
  updateMessageStatus(messageId: string, status: QueuedMessage['status']): boolean {
    const message = this.queue.find(msg => msg.id === messageId);
    if (message) {
      message.status = status;
      this.saveQueue();
      return true;
    }
    return false;
  }

  // Get message by ID
  getMessage(messageId: string): QueuedMessage | undefined {
    return this.queue.find(msg => msg.id === messageId);
  }

  // Check if message is in queue
  isMessageInQueue(messageId: string): boolean {
    return this.queue.some(msg => msg.id === messageId);
  }

  // Get queue size
  getQueueSize(): number {
    return this.queue.length;
  }

  // Check if queue is empty
  isEmpty(): boolean {
    return this.queue.length === 0;
  }

  // Get oldest pending message
  getOldestPendingMessage(): QueuedMessage | undefined {
    return this.queue
      .filter(msg => msg.status === 'pending')
      .sort((a, b) => a.timestamp - b.timestamp)[0];
  }

  // Get newest pending message
  getNewestPendingMessage(): QueuedMessage | undefined {
    return this.queue
      .filter(msg => msg.status === 'pending')
      .sort((a, b) => b.timestamp - a.timestamp)[0];
  }

  // Set retry delay
  setRetryDelay(delay: number): void {
    this.retryDelay = delay;
  }

  // Set max retries
  setMaxRetries(maxRetries: number): void {
    this.maxRetries = maxRetries;
  }

  // Get online status
  get isOnlineStatus(): boolean {
    return this.isOnline;
  }

  // Get processing status
  get isProcessingStatus(): boolean {
    return this.isProcessing;
  }

  // Cleanup
  cleanup(): void {
    this.stopProcessing();
    this.queue = [];
    this.saveQueue();
  }
}

// Export singleton instance
export const offlineQueue = new OfflineQueueService();
