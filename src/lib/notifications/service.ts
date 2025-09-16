import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';

export interface NotificationData {
  id: string;
  userId: string;
  type: 'message' | 'follow' | 'mention' | 'system';
  title: string;
  body: string;
  data?: any;
  isRead: boolean;
  createdAt: number;
}

export class NotificationService {
  static async createNotification(notification: Omit<NotificationData, 'id' | 'createdAt' | 'isRead'>) {
    try {
      const notificationData = {
        ...notification,
        isRead: false,
        createdAt: Date.now()
      };

      const docRef = await db
        .collection(COLLECTIONS.USER_ACTIVITIES)
        .add(notificationData);

      return {
        id: docRef.id,
        ...notificationData
      };
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  static async getUserNotifications(userId: string, limit: number = 50, offset: number = 0) {
    try {
      const notificationsSnapshot = await db
        .collection(COLLECTIONS.USER_ACTIVITIES)
        .where('userId', '==', userId)
        .where('type', 'in', ['message', 'follow', 'mention', 'system'])
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      return notificationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  static async markAsRead(notificationId: string, userId: string) {
    try {
      await db
        .collection(COLLECTIONS.USER_ACTIVITIES)
        .doc(notificationId)
        .update({
          isRead: true,
          readAt: Date.now()
        });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  static async markAllAsRead(userId: string) {
    try {
      const notificationsSnapshot = await db
        .collection(COLLECTIONS.USER_ACTIVITIES)
        .where('userId', '==', userId)
        .where('isRead', '==', false)
        .get();

      const batch = db.batch();
      
      notificationsSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, {
          isRead: true,
          readAt: Date.now()
        });
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  static async getUnreadCount(userId: string) {
    try {
      const unreadSnapshot = await db
        .collection(COLLECTIONS.USER_ACTIVITIES)
        .where('userId', '==', userId)
        .where('isRead', '==', false)
        .get();

      return unreadSnapshot.size;
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  }

  // Notification types
  static async notifyNewMessage(conversationId: string, senderId: string, messageContent: string, recipientIds: string[]) {
    const notifications = recipientIds.map(recipientId => ({
      userId: recipientId,
      type: 'message' as const,
      title: 'پیام جدید',
      body: messageContent,
      data: { conversationId, senderId }
    }));

    return Promise.all(notifications.map(notification => this.createNotification(notification)));
  }

  static async notifyNewFollow(followerId: string, followingId: string) {
    return this.createNotification({
      userId: followingId,
      type: 'follow',
      title: 'فالوور جدید',
      body: 'شما یک فالوور جدید دارید',
      data: { followerId }
    });
  }

  static async notifyMention(mentionedUserId: string, mentionedByUserId: string, messageId: string, conversationId: string) {
    return this.createNotification({
      userId: mentionedUserId,
      type: 'mention',
      title: 'شما در پیامی ذکر شدید',
      body: 'شما در یک پیام ذکر شدید',
      data: { mentionedByUserId, messageId, conversationId }
    });
  }
}
