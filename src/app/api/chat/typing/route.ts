import { NextRequest, NextResponse } from 'next/server';
import { rtdb } from '@/lib/firebase-admin';
import { RTDB_PATHS } from '@/lib/database/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { conversationId, userId, isTyping } = body;

    if (!conversationId || !userId || typeof isTyping !== 'boolean') {
      return NextResponse.json(
        { error: 'Conversation ID, user ID, and typing status are required' },
        { status: 400 }
      );
    }

    // Update typing indicator in RTDB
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

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating typing indicator:', error);
    return NextResponse.json(
      { error: 'Failed to update typing indicator' },
      { status: 500 }
    );
  }
}
