// Chat Conversation by ID API Endpoints
// GET /api/chat/conversations/[id] - Get specific conversation
// PUT /api/chat/conversations/[id] - Update conversation
// DELETE /api/chat/conversations/[id] - Delete conversation

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { chatDatabase } from '@/lib/chat/schema';
import type { Conversation, ChatApiResponse } from '@/lib/chat/types';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/chat/conversations/[id]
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

    const conversationId = params.id;
    const conversation = await chatDatabase.getConversation(conversationId);

    if (!conversation) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Not Found',
        message: 'Conversation not found',
        timestamp: Date.now(),
      }, { status: 404 });
    }

    // Check if user is participant
    if (!conversation.participants[session.user.id]) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Forbidden',
        message: 'User not authorized to access this conversation',
        timestamp: Date.now(),
      }, { status: 403 });
    }

    const response: ChatApiResponse<Conversation> = {
      success: true,
      data: conversation,
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return NextResponse.json<ChatApiResponse>({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to fetch conversation',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}

// PUT /api/chat/conversations/[id]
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

    const conversationId = params.id;
    const conversation = await chatDatabase.getConversation(conversationId);

    if (!conversation) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Not Found',
        message: 'Conversation not found',
        timestamp: Date.now(),
      }, { status: 404 });
    }

    // Check if user is participant
    if (!conversation.participants[session.user.id]) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Forbidden',
        message: 'User not authorized to update this conversation',
        timestamp: Date.now(),
      }, { status: 403 });
    }

    const body = await request.json();
    const updates = body;

    // Remove fields that shouldn't be updated directly
    delete updates.id;
    delete updates.createdAt;
    delete updates.participants; // Use separate endpoint for participant management

    await chatDatabase.updateConversation(conversationId, updates);

    const response: ChatApiResponse<{ conversationId: string }> = {
      success: true,
      data: { conversationId },
      message: 'Conversation updated successfully',
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating conversation:', error);
    return NextResponse.json<ChatApiResponse>({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to update conversation',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}

// DELETE /api/chat/conversations/[id]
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

    const conversationId = params.id;
    const conversation = await chatDatabase.getConversation(conversationId);

    if (!conversation) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Not Found',
        message: 'Conversation not found',
        timestamp: Date.now(),
      }, { status: 404 });
    }

    // Check if user is participant
    if (!conversation.participants[session.user.id]) {
      return NextResponse.json<ChatApiResponse>({
        success: false,
        error: 'Forbidden',
        message: 'User not authorized to delete this conversation',
        timestamp: Date.now(),
      }, { status: 403 });
    }

    // Archive conversation instead of deleting
    await chatDatabase.updateConversation(conversationId, {
      isActive: false,
      isArchived: true,
    });

    const response: ChatApiResponse<{ conversationId: string }> = {
      success: true,
      data: { conversationId },
      message: 'Conversation archived successfully',
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json<ChatApiResponse>({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to delete conversation',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
