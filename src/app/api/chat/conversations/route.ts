import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@/lib/database/schema';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Get user's conversations
    const conversationsSnapshot = await db
      .collection(COLLECTIONS.CONVERSATIONS)
      .where('participants', 'array-contains', userId)
      .where('isActive', '==', true)
      .orderBy('updatedAt', 'desc')
      .get();

    const conversations = conversationsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { participants, type = 'direct', metadata } = body;

    if (!participants || !Array.isArray(participants) || participants.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 participants are required' },
        { status: 400 }
      );
    }

    // Check if conversation already exists for direct messages
    if (type === 'direct' && participants.length === 2) {
      const existingConversation = await db
        .collection(COLLECTIONS.CONVERSATIONS)
        .where('type', '==', 'direct')
        .where('participants', 'array-contains', participants[0])
        .where('participants', 'array-contains', participants[1])
        .where('isActive', '==', true)
        .get();

      if (!existingConversation.empty) {
        const existing = existingConversation.docs[0];
        return NextResponse.json({
          conversation: {
            id: existing.id,
            ...existing.data()
          }
        });
      }
    }

    // Create new conversation
    const conversationData = {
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

    return NextResponse.json({
      conversation: {
        id: conversationRef.id,
        ...conversationData
      }
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json(
      { error: 'Failed to create conversation' },
      { status: 500 }
    );
  }
}