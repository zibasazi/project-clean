// src/app/api/send-queued-messages/route.ts
import { NextResponse } from 'next/server';
import { sendMessage } from '@/app/actions';
import type { Message } from '@/lib/chat-types';

export async function POST(request: Request) {
  try {
    const queuedMessages: Message[] = await request.json();

    if (!Array.isArray(queuedMessages) || queuedMessages.length === 0) {
      return NextResponse.json({ success: true, message: 'No messages to send.' });
    }

    // Process all messages concurrently
    const sendPromises = queuedMessages.map(msg => {
      // Reconstruct the message payload for the sendMessage action
      const messagePayload = {
        conversationId: msg.conversationId, // Assuming conversationId is part of the message object
        senderId: msg.senderId,
        text: msg.text || '',
        type: msg.type || 'text',
        mediaUrl: msg.mediaUrl,
        replyTo: msg.replyTo,
      };
      return sendMessage(messagePayload);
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
