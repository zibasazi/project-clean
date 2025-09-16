import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!conversationId) {
      return NextResponse.json({ error: 'Conversation ID is required' }, { status: 400 });
    }

    // Get messages for conversation
    const messagesSnapshot = await db
      .collection(COLLECTIONS.MESSAGES)
      .where('conversationId', '==', conversationId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .offset(offset)
      .get();

    const messages = messagesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({ messages: messages.reverse() });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { conversationId, senderId, content, type = 'text', replyTo, mentions } = body;

    if (!conversationId || !senderId || !content) {
      return NextResponse.json(
        { error: 'Conversation ID, sender ID, and content are required' },
        { status: 400 }
      );
    }

    // Create message
    const messageData = {
      conversationId,
      senderId,
      content,
      type,
      timestamp: Date.now(),
      status: 'sent',
      replyTo: replyTo || null,
      mentions: mentions || [],
      reactions: {}
    };

    const messageRef = await db
      .collection(COLLECTIONS.MESSAGES)
      .add(messageData);

    // Update conversation's last message
    await db
      .collection(COLLECTIONS.CONVERSATIONS)
      .doc(conversationId)
      .update({
        lastMessage: {
          id: messageRef.id,
          content,
          senderId,
          timestamp: messageData.timestamp,
          type
        },
        updatedAt: messageData.timestamp
      });

    return NextResponse.json({
      message: {
        id: messageRef.id,
        ...messageData
      }
    });
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { error: 'Failed to create message' },
      { status: 500 }
    );
  }
}