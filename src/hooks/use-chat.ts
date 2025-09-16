// Chat Hooks for State Management
// This hook provides a clean interface for chat functionality

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { simpleChatService as chatService } from '@/lib/chat/simple-service';
import { chatNotifications } from '@/lib/chat/notifications';
import type { 
  Message, 
  Conversation, 
  ChatUser, 
  TypingIndicator, 
  Call,
  FileUpload,
  MessageSearchQuery,
  MessageSearchResult,
  ChatState,
  ConnectionStatus
} from '@/lib/chat/types';

export function useChat() {
  const { userProfile } = useAuth();
  
  const [state, setState] = useState<ChatState>({
    conversations: [],
    messages: [],
    typingUsers: [],
    isLoading: false,
    connectionStatus: 'disconnected',
    unreadCount: 0,
  });

  const [currentUser, setCurrentUserState] = useState<ChatUser | null>(null);
  const [activeConversation, setActiveConversationState] = useState<Conversation | null>(null);
  const [searchResults, setSearchResults] = useState<MessageSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Refs for cleanup
  const conversationUnsubscribeRef = useRef<(() => void) | null>(null);
  const typingUnsubscribeRef = useRef<(() => void) | null>(null);
  const presenceUnsubscribeRef = useRef<(() => void) | null>(null);

  // Initialize currentUser - single effect to prevent infinite loops
  useEffect(() => {
    const initializeCurrentUser = () => {
      // First try userProfile
      if (userProfile) {
        const chatUser: ChatUser = {
          id: userProfile.uid,
          name: userProfile.displayName || userProfile.email || 'کاربر',
          username: userProfile.username || userProfile.email || 'unknown',
          displayName: userProfile.displayName || userProfile.email || 'کاربر',
          email: userProfile.email || '',
          avatar: userProfile.photoURL || '',
          status: 'available',
          lastSeen: Date.now(),
          isOnline: true,
          role: 'requester',
          isVerified: userProfile.isVerified || false,
          followersCount: userProfile.followersCount || 0,
          followingCount: userProfile.followingCount || 0,
          postsCount: userProfile.postsCount || 0,
          joinedAt: userProfile.createdAt || Date.now(),
          location: userProfile.location || '',
          website: userProfile.website || '',
          socialLinks: userProfile.socialLinks || {},
        };
        setCurrentUserState(chatUser);
        return;
      }

      // Fallback to localStorage if no userProfile
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('test-user');
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            const chatUser: ChatUser = {
              id: userData.uid,
              name: userData.displayName || userData.email || 'کاربر',
              username: userData.username || userData.email || 'unknown',
              displayName: userData.displayName || userData.email || 'کاربر',
              email: userData.email || '',
              avatar: userData.photoURL || '',
              status: 'available',
              lastSeen: Date.now(),
              isOnline: true,
              role: userData.role || 'requester',
              isVerified: userData.isVerified || false,
              followersCount: userData.followersCount || 0,
              followingCount: userData.followingCount || 0,
              postsCount: userData.postsCount || 0,
              joinedAt: userData.createdAt || Date.now(),
              location: userData.location || '',
              website: userData.website || '',
              socialLinks: userData.socialLinks || {},
            };
            setCurrentUserState(chatUser);
          } catch (error) {
            console.error('Error parsing stored user data:', error);
            setCurrentUserState(null);
          }
        } else {
          // Create a default user for testing
          const defaultUser: ChatUser = {
            id: 'test-user-001',
            name: 'کاربر تست',
            username: 'testuser',
            displayName: 'کاربر تست',
            email: 'test@example.com',
            avatar: '',
            status: 'available',
            lastSeen: Date.now(),
            isOnline: true,
            role: 'requester',
            isVerified: false,
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
            joinedAt: Date.now(),
            location: '',
            website: '',
            socialLinks: {},
          };
          setCurrentUserState(defaultUser);
        }
      }
    };

    initializeCurrentUser();
  }, [userProfile]);

  // Initialize chat service - only when currentUser changes
  useEffect(() => {
    if (!currentUser) {
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    const initializeChat = async () => {
      try {
        setState(prev => ({ ...prev, isLoading: true }));
        
        // Connect to WebSocket with timeout
        const wsPromise = chatService.connectWebSocket(currentUser.id);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('WebSocket timeout')), 3000)
        );
        
        try {
          await Promise.race([wsPromise, timeoutPromise]);
          setState(prev => ({ ...prev, connectionStatus: 'connected' }));
        } catch (wsError) {
          console.warn('WebSocket connection failed, using mock mode:', wsError);
          setState(prev => ({ ...prev, connectionStatus: 'connected' }));
        }
        
        // Load conversations after connection
        const conversations = await chatService.getConversations(currentUser.id);
        setState(prev => ({ ...prev, conversations }));
        
        // Always set loading to false after initialization
        setState(prev => ({ ...prev, isLoading: false }));
      } catch (error) {
        console.error('Error initializing chat:', error);
        setError(error instanceof Error ? error.message : 'Failed to initialize chat');
        setState(prev => ({ ...prev, isLoading: false, connectionStatus: 'disconnected' }));
      }
    };

    initializeChat();

    return () => {
      try {
        chatService.disconnectWebSocket();
      } catch (error) {
        console.warn('Error disconnecting WebSocket:', error);
      }
    };
  }, [currentUser?.id]); // Only depend on currentUser.id to prevent infinite loops

  // Load conversations
  const loadConversations = useCallback(async () => {
    if (!currentUser) return;

    try {
      setState(prev => ({ ...prev, isLoading: true }));
      const conversations = await chatService.getUserConversations(currentUser.id);
      setState(prev => ({ ...prev, conversations, isLoading: false }));
    } catch (error) {
      console.error('Error loading conversations:', error);
      setError(error instanceof Error ? error.message : 'Failed to load conversations');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [currentUser?.id]);

  // Load messages for conversation
  const loadMessages = useCallback(async (conversationId: string, limit: number = 50) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      const messages = await chatService.getMessages(conversationId, limit);
      setState(prev => ({ ...prev, messages, isLoading: false }));
    } catch (error) {
      console.error('Error loading messages:', error);
      setError(error instanceof Error ? error.message : 'Failed to load messages');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async (content: string, type: 'text' | 'image' | 'video' | 'audio' | 'file' = 'text', metadata?: any) => {
    if (!activeConversation || !currentUser) return;

    try {
      const message: Omit<Message, 'id'> = {
        conversationId: activeConversation.id,
        senderId: currentUser.id,
        content,
        type,
        timestamp: Date.now(),
        status: 'sending',
        metadata,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        readBy: { [currentUser.id]: Date.now() },
      };

      const messageId = await chatService.sendMessage(message);
      
      // Update local state with the new message
      const newMessage: Message = {
        ...message,
        id: messageId,
        status: 'sent',
      };
      
      setState(prev => ({
        ...prev,
        messages: [newMessage, ...prev.messages],
      }));
    } catch (error) {
      console.error('Error sending message:', error);
      setError(error instanceof Error ? error.message : 'Failed to send message');
    }
  }, [activeConversation?.id, currentUser?.id]);

  // Send typing indicator
  const sendTypingIndicator = useCallback(async (isTyping: boolean) => {
    if (!activeConversation || !currentUser) return;

    try {
      await chatService.setTypingIndicator(activeConversation.id, currentUser.id, isTyping);
    } catch (error) {
      console.error('Error sending typing indicator:', error);
    }
  }, [activeConversation?.id, currentUser?.id]);

  // Upload file
  const uploadFile = useCallback(async (file: File): Promise<FileUpload | null> => {
    if (!activeConversation || !currentUser) return null;

    try {
      const fileUpload = await chatService.uploadFile(file, activeConversation.id);
      
      // Send file message
      if (fileUpload.url) {
        const message: Omit<Message, 'id'> = {
          conversationId: activeConversation.id,
          senderId: currentUser.id,
          content: fileUpload.metadata?.fileName || 'File',
          type: file.type.startsWith('image/') ? 'image' : 
                file.type.startsWith('video/') ? 'video' : 
                file.type.startsWith('audio/') ? 'audio' : 'file',
          timestamp: Date.now(),
          status: 'sending',
          metadata: {
            fileName: fileUpload.metadata?.fileName,
            fileSize: fileUpload.metadata?.fileSize,
            mimeType: fileUpload.metadata?.mimeType,
            fileUrl: fileUpload.url,
          },
          createdAt: Date.now(),
          updatedAt: Date.now(),
          readBy: { [currentUser.id]: Date.now() },
        };

        const messageId = await chatService.sendMessage(message);
        
        // Update local state
        const newMessage: Message = {
          ...message,
          id: messageId,
          status: 'sent',
        };
        
        setState(prev => ({
          ...prev,
          messages: [newMessage, ...prev.messages],
        }));
      }
      
      return fileUpload;
    } catch (error) {
      console.error('Error uploading file:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload file');
      return null;
    }
  }, [activeConversation?.id, currentUser?.id]);

  // Search messages
  const searchMessages = useCallback(async (query: MessageSearchQuery): Promise<MessageSearchResult | null> => {
    try {
      const results = await chatService.searchMessages(query);
      setSearchResults(results);
      return results;
    } catch (error) {
      console.error('Error searching messages:', error);
      setError(error instanceof Error ? error.message : 'Failed to search messages');
      return null;
    }
  }, []);

  // Mark message as read
  const markMessageAsRead = useCallback(async (messageId: string) => {
    if (!activeConversation || !currentUser) return;

    try {
      await chatService.markMessageAsRead(messageId, currentUser.id, activeConversation.id);
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  }, [activeConversation?.id, currentUser?.id]);

  // Create conversation
  const createConversation = useCallback(async (participants: string[], type: 'direct' | 'group' = 'direct', requestId?: string) => {
    if (!currentUser) return null;

    try {
      const allParticipants = [...new Set([currentUser.id, ...participants])];
      const participantMap: { [userId: string]: boolean } = {};
      allParticipants.forEach(userId => {
        participantMap[userId] = true;
      });

      const conversation: Omit<Conversation, 'id'> = {
        type,
        participants: participantMap,
        lastActivity: Date.now(),
        isActive: true,
        isArchived: false,
        isMuted: {},
        unreadCount: {},
        requestId,
      };

      const conversationId = await chatService.createConversation(conversation);
      await loadConversations();
      return conversationId;
    } catch (error) {
      console.error('Error creating conversation:', error);
      setError(error instanceof Error ? error.message : 'Failed to create conversation');
      return null;
    }
  }, [currentUser?.id, loadConversations]);

  // Set active conversation
  const setActiveConversation = useCallback((conversation: Conversation | null) => {
    setActiveConversationState(conversation);
    
    // Cleanup previous listeners
    if (conversationUnsubscribeRef.current) {
      conversationUnsubscribeRef.current();
    }
    if (typingUnsubscribeRef.current) {
      typingUnsubscribeRef.current();
    }

    if (conversation) {
      // Load messages for the conversation
      loadMessages(conversation.id);

      // Set up real-time listeners
      conversationUnsubscribeRef.current = chatService.onConversationMessages(
        conversation.id,
        (messages) => {
          setState(prev => ({ ...prev, messages }));
        }
      );

      typingUnsubscribeRef.current = chatService.onTypingIndicators(
        conversation.id,
        (indicators) => {
          setState(prev => ({ ...prev, typingUsers: indicators }));
        }
      );
    }
  }, [loadMessages]);

  // Set current user
  const setCurrentUser = useCallback((user: ChatUser | null) => {
    setCurrentUserState(user);
  }, []);

  // WebSocket event handlers
  useEffect(() => {
    const handleMessageNew = (message: Message) => {
      setState(prev => ({
        ...prev,
        messages: [message, ...prev.messages],
      }));

      // Show notification if not from current user
      if (message.senderId !== currentUser?.id) {
        const notification = chatNotifications.createMessageNotification(
          message,
          activeConversation!,
          'Unknown User' // This should be populated with actual sender name
        );
        chatNotifications.showInAppNotification(notification);
      }
    };

    const handleMessageUpdate = (message: Message) => {
      setState(prev => ({
        ...prev,
        messages: prev.messages.map(m => m.id === message.id ? message : m),
      }));
    };

    const handleMessageDelete = (messageId: string) => {
      setState(prev => ({
        ...prev,
        messages: prev.messages.filter(m => m.id !== messageId),
      }));
    };

    const handleTypingStart = (indicator: TypingIndicator) => {
      setState(prev => ({
        ...prev,
        typingUsers: [...prev.typingUsers.filter(u => u.userId !== indicator.userId), indicator],
      }));
    };

    const handleTypingStop = (indicator: TypingIndicator) => {
      setState(prev => ({
        ...prev,
        typingUsers: prev.typingUsers.filter(u => u.userId !== indicator.userId),
      }));
    };

    const handleUserOnline = (userId: string) => {
      // Update user status in conversations
      setState(prev => ({
        ...prev,
        conversations: prev.conversations.map(conv => ({
          ...conv,
          participants: {
            ...conv.participants,
            [userId]: true,
          },
        })),
      }));
    };

    const handleUserOffline = (userId: string) => {
      // Update user status in conversations
      setState(prev => ({
        ...prev,
        conversations: prev.conversations.map(conv => ({
          ...conv,
          participants: {
            ...conv.participants,
            [userId]: false,
          },
        })),
      }));
    };

    const handleConversationUpdate = (conversation: Conversation) => {
      setState(prev => ({
        ...prev,
        conversations: prev.conversations.map(conv => 
          conv.id === conversation.id ? conversation : conv
        ),
      }));
    };

    const handleConnectionOpen = () => {
      setState(prev => ({ ...prev, connectionStatus: 'connected' }));
    };

    const handleConnectionClose = () => {
      setState(prev => ({ ...prev, connectionStatus: 'disconnected' }));
    };

    const handleConnectionError = (error: string) => {
      setError(error);
      setState(prev => ({ ...prev, connectionStatus: 'disconnected' }));
    };

    // Register event listeners
    chatService.onMessageNew(handleMessageNew);
    chatService.onMessageUpdate(handleMessageUpdate);
    chatService.onMessageDelete(handleMessageDelete);
    chatService.onTypingStart(handleTypingStart);
    chatService.onTypingStop(handleTypingStop);
    chatService.onUserOnline(handleUserOnline);
    chatService.onUserOffline(handleUserOffline);
    chatService.onConversationUpdate(handleConversationUpdate);
    chatService.onConnectionOpen(handleConnectionOpen);
    chatService.onConnectionClose(handleConnectionClose);
    chatService.onConnectionError(handleConnectionError);

    // Cleanup
    return () => {
      chatService.off('message:new', handleMessageNew);
      chatService.off('message:update', handleMessageUpdate);
      chatService.off('message:delete', handleMessageDelete);
      chatService.off('typing:start', handleTypingStart);
      chatService.off('typing:stop', handleTypingStop);
      chatService.off('user:online', handleUserOnline);
      chatService.off('user:offline', handleUserOffline);
      chatService.off('conversation:update', handleConversationUpdate);
      chatService.off('connection:open', handleConnectionOpen);
      chatService.off('connection:close', handleConnectionClose);
      chatService.off('connection:error', handleConnectionError);
    };
  }, [currentUser?.id, activeConversation?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (conversationUnsubscribeRef.current) {
        conversationUnsubscribeRef.current();
      }
      if (typingUnsubscribeRef.current) {
        typingUnsubscribeRef.current();
      }
      if (presenceUnsubscribeRef.current) {
        presenceUnsubscribeRef.current();
      }
    };
  }, []);

  return {
    // State
    ...state,
    currentUser,
    activeConversation,
    searchResults,
    error,
    
    // Actions
    loadConversations,
    loadMessages,
    sendMessage,
    sendTypingIndicator,
    uploadFile,
    searchMessages,
    markMessageAsRead,
    createConversation,
    setActiveConversation,
    setCurrentUser,
    
    // Utils
    isConnected: chatService.connected,
    connectionState: state.connectionStatus === 'connected' ? 1 : 0,
  };
}