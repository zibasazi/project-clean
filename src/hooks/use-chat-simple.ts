'use client';

import { useState, useEffect, useCallback } from 'react';

export interface Message {
  id: string;
  content: string;
  timestamp: number;
  senderId: string;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  type: 'text' | 'image' | 'file' | 'voice' | 'video' | 'system';
  isEdited?: boolean;
  editedAt?: number;
  replyTo?: {
    id: string;
    content: string;
    senderName: string;
  };
  reactions?: Record<string, string[]>;
}

export interface Conversation {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  lastMessage: {
    content: string;
    timestamp: number;
    senderId: string;
    status: 'sent' | 'delivered' | 'read';
  };
  unreadCount: number;
  isOnline: boolean;
  isPinned: boolean;
  isMuted: boolean;
  isArchived: boolean;
  lastSeen: number;
  adContext?: {
    id: string;
    title: string;
    price: number;
    currency: string;
    image: string;
  };
  participants: string[];
  type: 'direct' | 'group' | 'channel';
}

export interface ChatUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: number;
}

export function useChat() {
  // Mock data
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'conv_001',
      name: 'احمد محمدی',
      username: 'ahmad_mohammadi',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      lastMessage: {
        content: 'سلام! در مورد لپ‌تاپ مک‌بوک پرو سوال داشتم',
        timestamp: Date.now() - 300000,
        senderId: 'user_001',
        status: 'read'
      },
      unreadCount: 2,
      isOnline: true,
      isPinned: false,
      isMuted: false,
      isArchived: false,
      lastSeen: Date.now() - 1800000,
      adContext: {
        id: 'ad_001',
        title: 'لپ‌تاپ اپل مک‌بوک پرو 13 اینچی',
        price: 25000000,
        currency: 'تومان',
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=60&h=60&fit=crop'
      },
      participants: ['admin-uid', 'user_001'],
      type: 'direct'
    },
    {
      id: 'conv_002',
      name: 'نرگس احمدی',
      username: 'narges_ahmadi',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face',
      lastMessage: {
        content: 'آپارتمان در ونک چطوره؟',
        timestamp: Date.now() - 1800000,
        senderId: 'user_002',
        status: 'delivered'
      },
      unreadCount: 0,
      isOnline: false,
      isPinned: true,
      isMuted: false,
      isArchived: false,
      lastSeen: Date.now() - 3600000,
      adContext: {
        id: 'ad_002',
        title: 'آپارتمان 2 خوابه در ونک',
        price: 1500000000,
        currency: 'تومان',
        image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=60&h=60&fit=crop'
      },
      participants: ['admin-uid', 'user_002'],
      type: 'direct'
    },
    {
      id: 'conv_003',
      name: 'گروه فروش',
      username: 'sales_group',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=40&h=40&fit=crop&crop=face',
      lastMessage: {
        content: 'فروش ویژه این هفته!',
        timestamp: Date.now() - 7200000,
        senderId: 'admin-uid',
        status: 'read'
      },
      unreadCount: 5,
      isOnline: true,
      isPinned: false,
      isMuted: true,
      isArchived: false,
      lastSeen: Date.now() - 900000,
      participants: ['admin-uid', 'user_001', 'user_002', 'user_003'],
      type: 'group'
    }
  ]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [currentUser, setCurrentUser] = useState<ChatUser>({
    id: 'admin-uid',
    name: 'مدیر سیستم',
    email: 'admin@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
    isOnline: true,
    lastSeen: Date.now()
  });
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load conversations
  const loadConversations = useCallback(async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setConversations(conversations);
    } catch (err) {
      setError('خطا در بارگذاری گفتگوها');
    } finally {
      setIsLoading(false);
    }
  }, [conversations]);

  // Send message
  const sendMessage = useCallback(async (messageData: {
    content: string;
    type: 'text' | 'image' | 'file' | 'voice' | 'video';
    conversationId: string;
    files?: any[];
    voice?: any;
  }) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      content: messageData.content,
      timestamp: Date.now(),
      senderId: currentUser.id,
      status: 'sending',
      type: messageData.type
    };

    setMessages(prev => [...prev, newMessage]);

    // Simulate message sending
    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === newMessage.id 
            ? { ...msg, status: 'sent' as const }
            : msg
        )
      );
    }, 1000);

    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === newMessage.id 
            ? { ...msg, status: 'delivered' as const }
            : msg
        )
      );
    }, 2000);
  }, [currentUser.id]);

  // Set active conversation
  const setActiveConversationHandler = useCallback((conversationId: string) => {
    setActiveConversation(conversationId);
    // Load messages for conversation
    const mockMessages: Message[] = [
      {
        id: 'msg_001',
        content: 'سلام! در مورد لپ‌تاپ مک‌بوک پرو سوال داشتم',
        timestamp: Date.now() - 86400000,
        senderId: 'user_001',
        status: 'read',
        type: 'text'
      },
      {
        id: 'msg_002',
        content: 'سلام! بله، چه کمکی می‌تونم بکنم؟',
        timestamp: Date.now() - 86340000,
        senderId: 'admin-uid',
        status: 'read',
        type: 'text'
      },
      {
        id: 'msg_003',
        content: 'آیا امکان تست لپ‌تاپ وجود داره؟',
        timestamp: Date.now() - 3600000,
        senderId: 'user_001',
        status: 'read',
        type: 'text'
      },
      {
        id: 'msg_004',
        content: 'بله حتماً! می‌تونید بیاید و تست کنید. کجا هستید؟',
        timestamp: Date.now() - 1800000,
        senderId: 'admin-uid',
        status: 'delivered',
        type: 'text'
      },
      {
        id: 'msg_005',
        content: 'من در ونک هستم. شما کجا هستید؟',
        timestamp: Date.now() - 300000,
        senderId: 'user_001',
        status: 'sent',
        type: 'text'
      }
    ];
    setMessages(mockMessages);
  }, []);

  // Search messages
  const searchMessages = useCallback(async (query: string) => {
    // Mock search implementation
    return [];
  }, []);

  // Mark message as read
  const markMessageAsRead = useCallback(async (conversationId: string) => {
    // Mock implementation
    console.log('Marking messages as read for conversation:', conversationId);
  }, []);

  // Send typing indicator
  const sendTypingIndicator = useCallback(async (conversationId: string, isTyping: boolean) => {
    // Mock implementation
    console.log('Typing indicator:', conversationId, isTyping);
  }, []);

  // Upload file
  const uploadFile = useCallback(async (file: File, conversationId: string) => {
    // Mock implementation
    return { id: 'file_001', url: URL.createObjectURL(file), name: file.name };
  }, []);

  // Create conversation
  const createConversation = useCallback(async (participantIds: string[]) => {
    // Mock implementation
    return 'conv_new';
  }, []);

  return {
    conversations,
    messages,
    currentUser,
    activeConversation,
    isConnected,
    isLoading,
    error,
    sendMessage,
    setActiveConversation: setActiveConversationHandler,
    loadConversations,
    searchMessages,
    markMessageAsRead,
    sendTypingIndicator,
    uploadFile,
    createConversation
  };
}
