import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';
import { NotificationService } from '@/lib/notifications/service';

export class MentionService {
  static async parseMentions(content: string): Promise<string[]> {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
      mentions.push(match[1]);
    }

    return mentions;
  }

  static async resolveMentions(usernames: string[]): Promise<{ [username: string]: string }> {
    try {
      const userMap: { [username: string]: string } = {};

      for (const username of usernames) {
        const userSnapshot = await db
          .collection(COLLECTIONS.USERS)
          .where('username', '==', username)
          .get();

        if (!userSnapshot.empty) {
          const userDoc = userSnapshot.docs[0];
          userMap[username] = userDoc.id;
        }
      }

      return userMap;
    } catch (error) {
      console.error('Error resolving mentions:', error);
      return {};
    }
  }

  static async processMentions(
    content: string,
    senderId: string,
    conversationId: string,
    messageId: string
  ) {
    try {
      const usernames = await this.parseMentions(content);
      
      if (usernames.length === 0) {
        return;
      }

      const userMap = await this.resolveMentions(usernames);
      const mentionedUserIds = Object.values(userMap);

      // Save mention records
      const mentionPromises = mentionedUserIds.map(userId => 
        db.collection(COLLECTIONS.USER_MENTIONS).add({
          messageId,
          mentionedUserId: userId,
          mentionedByUserId: senderId,
          conversationId,
          createdAt: Date.now()
        })
      );

      await Promise.all(mentionPromises);

      // Send notifications
      const notificationPromises = mentionedUserIds.map(userId =>
        NotificationService.notifyMention(userId, senderId, messageId, conversationId)
      );

      await Promise.all(notificationPromises);
    } catch (error) {
      console.error('Error processing mentions:', error);
    }
  }

  static async getMentionsForUser(userId: string, limit: number = 50, offset: number = 0) {
    try {
      const mentionsSnapshot = await db
        .collection(COLLECTIONS.USER_MENTIONS)
        .where('mentionedUserId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      return mentionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting mentions for user:', error);
      throw error;
    }
  }

  static async getMentionsInMessage(messageId: string) {
    try {
      const mentionsSnapshot = await db
        .collection(COLLECTIONS.USER_MENTIONS)
        .where('messageId', '==', messageId)
        .get();

      return mentionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting mentions in message:', error);
      throw error;
    }
  }
}
