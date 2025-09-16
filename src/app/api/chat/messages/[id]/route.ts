// Chat Message by ID API Endpoints
// GET /api/chat/messages/[id] - Get specific message
// PUT /api/chat/messages/[id] - Update message
// DELETE /api/chat/messages/[id] - Delete message

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { chatDatabase } from '@/lib/chat/schema';
import type { Message, ChatApiResponse } from '@/lib/chat/types';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/chat/messages/[id]
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession();
    if (!session?.user?.id) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated',
        timestamp: Date.now(),
      }, { status: 401 });
    }

    const messageId = params.id;
    
    // Get message from database
    const messages = await chatDatabase.getMessages('', 1000); // Get all messages (this is not optimal, should be improved)
    const message = messages.find(m => m.id === messageId);

    if (!message) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Not Found',
        message: 'Message not found',
        timestamp: Date.now(),
      }, { status: 404 });
    }

    // Check if user has access to this conversation
    const conversation = await chatDatabase.getConversation(message.conversationId);
    if (!conversation || !conversation.participants[session.user.id]) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Forbidden',
        message: 'User not authorized to access this message',
        timestamp: Date.now(),
      }, { status: 403 });
    }

    const response: ChatApiResponse<Message> = {
      success: true,
      data: message,
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching message:', error);
    return NextResponse.json<ChatApiResponse>({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to fetch message',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}

// PUT /api/chat/messages/[id]
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession();
    if (!session?.user?.id) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated',
        timestamp: Date.now(),
      }, { status: 401 });
    }

    const messageId = params.id;
    
    // Get message from database
    const messages = await chatDatabase.getMessages('', 1000); // Get all messages (this is not optimal, should be improved)
    const message = messages.find(m => m.id === messageId);

    if (!message) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Not Found',
        message: 'Message not found',
        timestamp: Date.now(),
      }, { status: 404 });
    }

    // Check if user is the sender
    if (message.senderId !== session.user.id) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Forbidden',
        message: 'User not authorized to edit this message',
        timestamp: Date.now(),
      }, { status: 403 });
    }

    const body = await request.json();
    const { content, metadata } = body;

    const updates: Partial<Message> = {
      content: content || message.content,
      metadata: { ...message.metadata, ...metadata },
      editedAt: Date.now(),
    };

    await chatDatabase.updateMessage(messageId, updates);

    const response: ChatApiResponse<{ messageId: string }> = {
      success: true,
      data: { messageId },
      message: 'Message updated successfully',
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating message:', error);
    return NextResponse.json<ChatApiResponse>({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to update message',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}

// DELETE /api/chat/messages/[id]
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession();
    if (!session?.user?.id) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated',
        timestamp: Date.now(),
      }, { status: 401 });
    }

    const messageId = params.id;
    
    // Get message from database
    const messages = await chatDatabase.getMessages('', 1000); // Get all messages (this is not optimal, should be improved)
    const message = messages.find(m => m.id === messageId);

    if (!message) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Not Found',
        message: 'Message not found',
        timestamp: Date.now(),
      }, { status: 404 });
    }

    // Check if user is the sender
    if (message.senderId !== session.user.id) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Forbidden',
        message: 'User not authorized to delete this message',
        timestamp: Date.now(),
      }, { status: 403 });
    }

    await chatDatabase.deleteMessage(messageId);

    const response: ChatApiResponse<{ messageId: string }> = {
      success: true,
      data: { messageId },
      message: 'Message deleted successfully',
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting message:', error);
    return NextResponse.json<ChatApiResponse>({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to delete message',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
