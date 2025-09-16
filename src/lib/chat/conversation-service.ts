import { db, rtdb } from '@/lib/firebase-admin';
import { COLLECTIONS, RTDB_PATHS } from '@/lib/database/schema';
import { ConversationSchema } from '@/lib/database/schema';

export class ConversationService {
  static async createConversation(participants: string[], type: 'direct' | 'group' = 'direct', metadata?: any) {
    try {
      const conversationData: Omit<ConversationSchema, 'id'> = {
        type,
        participants,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isActive: true,
        metadata: metadata || {}
      };

      const conversationRef = await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .add(conversationData);

      // Initialize conversation in RTDB
      await rtdb.ref(`${RTDB_PATHS.CONVERSATIONS}/${conversationRef.id}`).set({
        ...conversationData,
        id: conversationRef.id
      });

      return {
        id: conversationRef.id,
        ...conversationData
      };
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }

  static async getConversation(conversationId: string) {
    try {
      const conversationDoc = await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .doc(conversationId)
        .get();

      if (!conversationDoc.exists) {
        return null;
      }

      return {
        id: conversationDoc.id,
        ...conversationDoc.data()
      };
    } catch (error) {
      console.error('Error getting conversation:', error);
      throw error;
    }
  }

  static async getUserConversations(userId: string, limit: number = 50, offset: number = 0) {
    try {
      const conversationsSnapshot = await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .where('participants', 'array-contains', userId)
        .where('isActive', '==', true)
        .orderBy('updatedAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      return conversationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting user conversations:', error);
      throw error;
    }
  }

  static async addParticipant(conversationId: string, userId: string) {
    try {
      const conversationRef = db.collection(COLLECTIONS.CONVERSATIONS).doc(conversationId);
      const conversationDoc = await conversationRef.get();

      if (!conversationDoc.exists) {
        throw new Error('Conversation not found');
      }

      const conversationData = conversationDoc.data();
      const participants = conversationData?.participants || [];

      if (participants.includes(userId)) {
        return; // Already a participant
      }

      participants.push(userId);

      await conversationRef.update({
        participants,
        updatedAt: Date.now()
      });

      // Update RTDB
      await rtdb.ref(`${RTDB_PATHS.CONVERSATIONS}/${conversationId}/participants`).set(participants);
    } catch (error) {
      console.error('Error adding participant:', error);
      throw error;
    }
  }

  static async removeParticipant(conversationId: string, userId: string) {
    try {
      const conversationRef = db.collection(COLLECTIONS.CONVERSATIONS).doc(conversationId);
      const conversationDoc = await conversationRef.get();

      if (!conversationDoc.exists) {
        throw new Error('Conversation not found');
      }

      const conversationData = conversationDoc.data();
      const participants = (conversationData?.participants || []).filter((id: string) => id !== userId);

      await conversationRef.update({
        participants,
        updatedAt: Date.now()
      });

      // Update RTDB
      await rtdb.ref(`${RTDB_PATHS.CONVERSATIONS}/${conversationId}/participants`).set(participants);
    } catch (error) {
      console.error('Error removing participant:', error);
      throw error;
    }
  }

  static async updateConversation(conversationId: string, updates: Partial<ConversationSchema>) {
    try {
      const conversationRef = db.collection(COLLECTIONS.CONVERSATIONS).doc(conversationId);
      
      await conversationRef.update({
        ...updates,
        updatedAt: Date.now()
      });

      // Update RTDB
      const conversationDoc = await conversationRef.get();
      if (conversationDoc.exists) {
        await rtdb.ref(`${RTDB_PATHS.CONVERSATIONS}/${conversationId}`).set({
          id: conversationId,
          ...conversationDoc.data()
        });
      }
    } catch (error) {
      console.error('Error updating conversation:', error);
      throw error;
    }
  }

  static async deleteConversation(conversationId: string) {
    try {
      // Soft delete
      await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .doc(conversationId)
        .update({
          isActive: false,
          updatedAt: Date.now()
        });

      // Remove from RTDB
      await rtdb.ref(`${RTDB_PATHS.CONVERSATIONS}/${conversationId}`).remove();
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  }

  static async getOrCreateDirectConversation(userId1: string, userId2: string) {
    try {
      // Check if direct conversation already exists
      const existingConversation = await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .where('type', '==', 'direct')
        .where('participants', 'array-contains', userId1)
        .where('participants', 'array-contains', userId2)
        .where('isActive', '==', true)
        .get();

      if (!existingConversation.empty) {
        const conversation = existingConversation.docs[0];
        return {
          id: conversation.id,
          ...conversation.data()
        };
      }

      // Create new direct conversation
      return await this.createConversation([userId1, userId2], 'direct');
    } catch (error) {
      console.error('Error getting or creating direct conversation:', error);
      throw error;
    }
  }
}
