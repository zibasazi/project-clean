import { rtdb } from '@/lib/firebase-admin';
import { RTDB_PATHS } from '@/lib/database/schema';

export class RealtimeService {
  static async updateTypingIndicator(conversationId: string, userId: string, isTyping: boolean) {
    try {
      const typingRef = rtdb.ref(`${RTDB_PATHS.TYPING_INDICATORS}/${conversationId}/${userId}`);
      
      if (isTyping) {
        await typingRef.set({
          userId,
          isTyping: true,
          timestamp: Date.now()
        });
      } else {
        await typingRef.remove();
      }
    } catch (error) {
      console.error('Error updating typing indicator:', error);
      throw error;
    }
  }

  static async getTypingIndicators(conversationId: string) {
    try {
      const typingRef = rtdb.ref(`${RTDB_PATHS.TYPING_INDICATORS}/${conversationId}`);
      const snapshot = await typingRef.get();
      
      return snapshot.val() || {};
    } catch (error) {
      console.error('Error getting typing indicators:', error);
      throw error;
    }
  }

  static async updateUserPresence(userId: string, isOnline: boolean, status: string = 'available') {
    try {
      const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
      
      await presenceRef.set({
        userId,
        isOnline,
        lastSeen: Date.now(),
        status
      });
    } catch (error) {
      console.error('Error updating user presence:', error);
      throw error;
    }
  }

  static async getUserPresence(userId: string) {
    try {
      const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
      const snapshot = await presenceRef.get();
      
      return snapshot.val();
    } catch (error) {
      console.error('Error getting user presence:', error);
      throw error;
    }
  }

  static async getMultipleUserPresence(userIds: string[]) {
    try {
      const presenceData: any = {};
      
      for (const userId of userIds) {
        const presence = await this.getUserPresence(userId);
        presenceData[userId] = presence;
      }
      
      return presenceData;
    } catch (error) {
      console.error('Error getting multiple user presence:', error);
      throw error;
    }
  }

  static async updateMessageStatus(conversationId: string, messageId: string, status: string) {
    try {
      const messageRef = rtdb.ref(`${RTDB_PATHS.MESSAGES}/${conversationId}/${messageId}`);
      
      await messageRef.update({
        status,
        statusUpdatedAt: Date.now()
      });
    } catch (error) {
      console.error('Error updating message status:', error);
      throw error;
    }
  }

  static async subscribeToConversation(conversationId: string, callback: (data: any) => void) {
    try {
      const conversationRef = rtdb.ref(`${RTDB_PATHS.MESSAGES}/${conversationId}`);
      
      const unsubscribe = conversationRef.on('child_added', (snapshot) => {
        callback(snapshot.val());
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error subscribing to conversation:', error);
      throw error;
    }
  }

  static async subscribeToTypingIndicators(conversationId: string, callback: (data: any) => void) {
    try {
      const typingRef = rtdb.ref(`${RTDB_PATHS.TYPING_INDICATORS}/${conversationId}`);
      
      const unsubscribe = typingRef.on('value', (snapshot) => {
        callback(snapshot.val() || {});
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error subscribing to typing indicators:', error);
      throw error;
    }
  }

  static async subscribeToUserPresence(userId: string, callback: (data: any) => void) {
    try {
      const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
      
      const unsubscribe = presenceRef.on('value', (snapshot) => {
        callback(snapshot.val());
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error subscribing to user presence:', error);
      throw error;
    }
  }

  static async cleanupTypingIndicators(conversationId: string, userId: string) {
    try {
      const typingRef = rtdb.ref(`${RTDB_PATHS.TYPING_INDICATORS}/${conversationId}/${userId}`);
      await typingRef.remove();
    } catch (error) {
      console.error('Error cleaning up typing indicators:', error);
    }
  }

  static async cleanupUserPresence(userId: string) {
    try {
      const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
      await presenceRef.remove();
    } catch (error) {
      console.error('Error cleaning up user presence:', error);
    }
  }
}
