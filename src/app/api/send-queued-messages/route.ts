// src/app/api/send-queued-messages/route.ts
import { NextResponse } from 'next/server';
import { sendMessage } from '@/app/actions';
import { rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { Message } from '@/lib/chat-types';

export async function POST(request: Request) {
  try {
    const queuedMessages: Message[] = await request.json();

    if (!Array.isArray(queuedMessages) || queuedMessages.length === 0) {
      return NextResponse.json({ success: true, message: 'No messages to send.' });
    }

    // Process all messages concurrently
    const sendPromises = queuedMessages.map(async (msg) => {
      // Determine recipientId if missing by reading participants from RTDB conversation
      let recipientId = msg.recipientId;
      if (!recipientId && msg.conversationId) {
        try {
          const convSnap = await get(ref(rtdb, `conversations/${msg.conversationId}`));
          const participants = convSnap.val()?.participantIds || {};
          const participantIds: string[] = Object.keys(participants);
          recipientId = participantIds.find((id) => id !== msg.senderId);
        } catch {
          // ignore
        }
      }

      return sendMessage({
        conversationId: msg.conversationId || 'unknown',
        senderId: msg.senderId,
        recipientId: recipientId || 'unknown',
        requestId: msg.requestId || undefined,
        requestTitle: msg.requestTitle || undefined,
        text: msg.text || '',
        type: msg.type || 'text',
        mediaUrl: msg.mediaUrl || undefined,
        replyTo: msg.replyTo || undefined,
      });
    });

    await Promise.all(sendPromises);

    return NextResponse.json({ success: true, sent: queuedMessages.length });
  } catch (error: any) {
    console.error('Error sending queued messages:', error);
    return new NextResponse(
        JSON.stringify({ success: false, error: error.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
