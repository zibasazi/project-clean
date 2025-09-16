import { db, rtdb } from '@/lib/firebase-admin';
import { COLLECTIONS, RTDB_PATHS } from '@/lib/database/schema';
import { MessageSchema } from '@/lib/database/schema';
import { NotificationService } from '@/lib/notifications/service';

export class MessageService {
  static async sendMessage(messageData: Omit<MessageSchema, 'id' | 'timestamp' | 'status'>) {
    try {
      const message: Omit<MessageSchema, 'id'> = {
        ...messageData,
        timestamp: Date.now(),
        status: 'sent'
      };

      // Save to Firestore
      const messageRef = await db
        .collection(COLLECTIONS.MESSAGES)
        .add(message);

      const messageWithId = {
        id: messageRef.id,
        ...message
      };

      // Save to RTDB for real-time updates
      await rtdb.ref(`${RTDB_PATHS.MESSAGES}/${message.conversationId}/${messageRef.id}`).set(messageWithId);

      // Update conversation's last message
      await this.updateConversationLastMessage(message.conversationId, {
        id: messageRef.id,
        content: message.content,
        senderId: message.senderId,
        timestamp: message.timestamp,
        type: message.type
      });

      // Send notifications to other participants
      await this.notifyMessageParticipants(message.conversationId, message.senderId, message.content);

      return messageWithId;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  static async getMessages(conversationId: string, limit: number = 50, offset: number = 0) {
    try {
      const messagesSnapshot = await db
        .collection(COLLECTIONS.MESSAGES)
        .where('conversationId', '==', conversationId)
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      return messagesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).reverse();
    } catch (error) {
      console.error('Error getting messages:', error);
      throw error;
    }
  }

  static async getMessage(messageId: string) {
    try {
      const messageDoc = await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .get();

      if (!messageDoc.exists) {
        return null;
      }

      return {
        id: messageDoc.id,
        ...messageDoc.data()
      };
    } catch (error) {
      console.error('Error getting message:', error);
      throw error;
    }
  }

  static async editMessage(messageId: string, newContent: string, userId: string) {
    try {
      const messageDoc = await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .get();

      if (!messageDoc.exists) {
        throw new Error('Message not found');
      }

      const messageData = messageDoc.data();
      
      if (messageData?.senderId !== userId) {
        throw new Error('Unauthorized to edit this message');
      }

      await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .update({
          content: newContent,
          editedAt: Date.now()
        });

      // Update RTDB
      await rtdb.ref(`${RTDB_PATHS.MESSAGES}/${messageData.conversationId}/${messageId}`).update({
        content: newContent,
        editedAt: Date.now()
      });

      return true;
    } catch (error) {
      console.error('Error editing message:', error);
      throw error;
    }
  }

  static async deleteMessage(messageId: string, userId: string) {
    try {
      const messageDoc = await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .get();

      if (!messageDoc.exists) {
        throw new Error('Message not found');
      }

      const messageData = messageDoc.data();
      
      if (messageData?.senderId !== userId) {
        throw new Error('Unauthorized to delete this message');
      }

      await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .delete();

      // Remove from RTDB
      await rtdb.ref(`${RTDB_PATHS.MESSAGES}/${messageData.conversationId}/${messageId}`).remove();

      return true;
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }

  static async addReaction(messageId: string, userId: string, emoji: string) {
    try {
      const messageDoc = await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .get();

      if (!messageDoc.exists) {
        throw new Error('Message not found');
      }

      const messageData = messageDoc.data();
      const reactions = messageData?.reactions || {};
      reactions[userId] = emoji;

      await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .update({ reactions });

      // Update RTDB
      await rtdb.ref(`${RTDB_PATHS.MESSAGES}/${messageData.conversationId}/${messageId}/reactions`).set(reactions);

      return true;
    } catch (error) {
      console.error('Error adding reaction:', error);
      throw error;
    }
  }

  static async removeReaction(messageId: string, userId: string) {
    try {
      const messageDoc = await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .get();

      if (!messageDoc.exists) {
        throw new Error('Message not found');
      }

      const messageData = messageDoc.data();
      const reactions = messageData?.reactions || {};
      delete reactions[userId];

      await db
        .collection(COLLECTIONS.MESSAGES)
        .doc(messageId)
        .update({ reactions });

      // Update RTDB
      await rtdb.ref(`${RTDB_PATHS.MESSAGES}/${messageData.conversationId}/${messageId}/reactions`).set(reactions);

      return true;
    } catch (error) {
      console.error('Error removing reaction:', error);
      throw error;
    }
  }

  static async markAsRead(conversationId: string, userId: string) {
    try {
      // Update message status to read for this user
      const messagesSnapshot = await db
        .collection(COLLECTIONS.MESSAGES)
        .where('conversationId', '==', conversationId)
        .where('senderId', '!=', userId)
        .where('status', '!=', 'read')
        .get();

      const batch = db.batch();
      
      messagesSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, { status: 'read' });
      });

      await batch.commit();

      return true;
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  private static async updateConversationLastMessage(conversationId: string, lastMessage: any) {
    try {
      await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .doc(conversationId)
        .update({
          lastMessage,
          updatedAt: Date.now()
        });

      // Update RTDB
      await rtdb.ref(`${RTDB_PATHS.CONVERSATIONS}/${conversationId}/lastMessage`).set(lastMessage);
    } catch (error) {
      console.error('Error updating conversation last message:', error);
      throw error;
    }
  }

  private static async notifyMessageParticipants(conversationId: string, senderId: string, content: string) {
    try {
      // Get conversation participants
      const conversationDoc = await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .doc(conversationId)
        .get();

      if (!conversationDoc.exists) {
        return;
      }

      const conversationData = conversationDoc.data();
      const participants = conversationData?.participants || [];
      const recipientIds = participants.filter((id: string) => id !== senderId);

      if (recipientIds.length > 0) {
        await NotificationService.notifyNewMessage(conversationId, senderId, content, recipientIds);
      }
    } catch (error) {
      console.error('Error notifying message participants:', error);
    }
  }
}
