'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { UserModel, ConversationModel, MessageModel, ModelFactory } from '@/lib/chat/models';
import { getWebSocketService, WebSocketEvents } from '@/lib/chat/websocket';
import { DatabaseSchema } from '@/lib/database/schema';
import { onlineStatusService } from '@/lib/chat/online-status-service';
import { messageStatusService } from '@/lib/chat/message-status-service';
import { notificationService } from '@/lib/chat/notification-service';

// Types
export interface ChatUser {
  id: string;
  name: string;
  username: string;
  displayName: string;
  email?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen: number;
  role: 'requester' | 'supplier' | 'admin' | 'moderator';
  status: 'available' | 'busy' | 'away' | 'invisible';
  isVerified: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  joinedAt: number;
  location?: string;
  website?: string;
  socialLinks: {
    telegram?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'request' | 'support';
  participants: { [userId: string]: boolean };
  lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    timestamp: number;
    type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
  };
  lastMessageAt?: number;
  lastActivity: number;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
  isArchived: boolean;
  isMuted: { [userId: string]: boolean };
  unreadCount: { [userId: string]: number };
  requestId?: string;
  requestTitle?: string;
  requestCategory?: string;
  requestLocation?: string;
  name?: string;
  description?: string;
  avatar?: string;
  admins?: string[];
  createdBy?: string;
  adContext?: {
    adId: string;
    title: string;
    price: number;
    currency: string;
    image: string;
    requesterName: string;
    requesterAvatar: string;
  };
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
  timestamp: number;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  replyTo?: string;
  metadata?: any;
  createdAt: number;
  updatedAt: number;
  readBy: { [userId: string]: number };
  editedAt?: number;
  deletedAt?: number;
  reactions?: { [emoji: string]: string[] };
}

export interface TypingIndicator {
  userId: string;
  userName: string;
  conversationId: string;
  isTyping: boolean;
  timestamp: number;
}

export interface FileUpload {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
  url?: string;
  thumbnailUrl?: string;
  error?: string;
  metadata?: {
    fileName: string;
    fileSize: number;
    mimeType: string;
  };
}

export interface Call {
  id: string;
  conversationId: string;
  callerId: string;
  calleeId: string;
  type: 'audio' | 'video';
  status: 'ringing' | 'connecting' | 'connected' | 'ended' | 'declined' | 'missed';
  startedAt?: number;
  endedAt?: number;
  duration?: number;
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  iceCandidates: RTCIceCandidate[];
}

export interface ChatNotification {
  id: string;
  type: 'message' | 'typing' | 'call' | 'system';
  conversationId: string;
  messageId?: string;
  title: string;
  body: string;
  data?: any;
  timestamp: number;
  read: boolean;
}

export interface ChatState {
  // User data
  currentUser: ChatUser | null;
  users: { [userId: string]: ChatUser };
  
  // Conversations
  conversations: Conversation[];
  activeConversation: Conversation | null;
  
  // Messages
  messages: { [conversationId: string]: Message[] };
  currentMessages: Message[];
  
  // Real-time data
  typingUsers: TypingIndicator[];
  onlineUsers: Set<string>;
  
  // UI state
  isLoading: boolean;
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'reconnecting';
  error: string | null;
  
  // File uploads
  fileUploads: FileUpload[];
  
  // Calls
  activeCall: Call | null;
  incomingCalls: Call[];
  
  // Notifications
  notifications: ChatNotification[];
  unreadCount: number;
  
  // Search
  searchQuery: string;
  searchResults: Message[];
  isSearching: boolean;
  
  // Settings
  settings: {
    soundEnabled: boolean;
    notificationsEnabled: boolean;
    typingIndicatorEnabled: boolean;
    readReceiptsEnabled: boolean;
    messagePreviewEnabled: boolean;
    autoDownloadMedia: boolean;
    theme: 'light' | 'dark' | 'auto';
    fontSize: 'small' | 'medium' | 'large';
    language: string;
    timezone: string;
  };
}

export interface ChatContextType {
  // State
  state: ChatState;
  
  // User actions
  setCurrentUser: (user: ChatUser | null) => void;
  updateUser: (userId: string, updates: Partial<ChatUser>) => void;
  
  // Conversation actions
  loadConversations: () => Promise<void>;
  createConversation: (participants: string[], type?: 'direct' | 'group' | 'request' | 'support', requestId?: string) => Promise<string | null>;
  setActiveConversation: (conversation: Conversation | null) => void;
  updateConversation: (conversationId: string, updates: Partial<Conversation>) => void;
  archiveConversation: (conversationId: string) => void;
  unarchiveConversation: (conversationId: string) => void;
  muteConversation: (conversationId: string) => void;
  unmuteConversation: (conversationId: string) => void;
  leaveConversation: (conversationId: string) => void;
  
  // Message actions
  loadMessages: (conversationId: string, limit?: number) => Promise<void>;
  sendMessage: (content: string, type?: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact', metadata?: any) => Promise<void>;
  editMessage: (messageId: string, newContent: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  markMessageAsRead: (messageId: string) => Promise<void>;
  markConversationAsRead: (conversationId: string) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  removeReaction: (messageId: string, emoji: string) => Promise<void>;
  replyToMessage: (messageId: string, content: string) => Promise<void>;
  forwardMessage: (messageId: string, conversationIds: string[]) => Promise<void>;
  
  // Typing indicators
  sendTypingIndicator: (isTyping: boolean) => void;
  
  // File uploads
  uploadFile: (file: File) => Promise<FileUpload | null>;
  cancelUpload: (uploadId: string) => void;
  
  // Calls
  startCall: (conversationId: string, type: 'audio' | 'video') => Promise<void>;
  answerCall: (callId: string) => Promise<void>;
  declineCall: (callId: string) => Promise<void>;
  endCall: (callId: string) => Promise<void>;
  
  // Search
  searchMessages: (query: string, conversationId?: string) => Promise<void>;
  clearSearch: () => void;
  
  // Notifications
  markNotificationAsRead: (notificationId: string) => void;
  clearAllNotifications: () => void;
  
  // Settings
  updateSettings: (settings: Partial<ChatState['settings']>) => void;
  
  // Connection
  connect: () => Promise<void>;
  disconnect: () => void;
  reconnect: () => Promise<void>;
}

// Create context
const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Provider component
export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ChatState>({
    currentUser: null,
    users: {},
    conversations: [],
    activeConversation: null,
    messages: {},
    currentMessages: [],
    typingUsers: [],
    onlineUsers: new Set(),
    isLoading: false,
    isConnected: false,
    connectionStatus: 'disconnected',
    error: null,
    fileUploads: [],
    activeCall: null,
    incomingCalls: [],
    notifications: [],
    unreadCount: 0,
    searchQuery: '',
    searchResults: [],
    isSearching: false,
    settings: {
      soundEnabled: true,
      notificationsEnabled: true,
      typingIndicatorEnabled: true,
      readReceiptsEnabled: true,
      messagePreviewEnabled: true,
      autoDownloadMedia: true,
      theme: 'auto',
      fontSize: 'medium',
      language: 'fa',
      timezone: 'Asia/Tehran',
    },
  });

  const wsService = useRef(getWebSocketService());
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // WebSocket event handlers
  useEffect(() => {
    const ws = wsService.current;

    const handleConnectionOpen = () => {
      setState(prev => ({
        ...prev,
        isConnected: true,
        connectionStatus: 'connected',
        error: null,
      }));
    };

    const handleConnectionClose = () => {
      setState(prev => ({
        ...prev,
        isConnected: false,
        connectionStatus: 'disconnected',
      }));
    };

    const handleConnectionError = (error: string) => {
      setState(prev => ({
        ...prev,
        error,
        connectionStatus: 'disconnected',
      }));
    };

    const handleConnectionReconnecting = () => {
      setState(prev => ({
        ...prev,
        connectionStatus: 'reconnecting',
      }));
    };

    const handleMessageNew = (message: MessageModel) => {
      const messageData = message.toJSON();
      setState(prev => {
        const newMessages = { ...prev.messages };
        if (!newMessages[messageData.conversationId]) {
          newMessages[messageData.conversationId] = [];
        }
        newMessages[messageData.conversationId].push(messageData);
        
        // Update current messages if this is the active conversation
        const currentMessages = messageData.conversationId === prev.activeConversation?.id 
          ? newMessages[messageData.conversationId] 
          : prev.currentMessages;

        return {
          ...prev,
          messages: newMessages,
          currentMessages,
        };
      });
    };

    const handleMessageUpdate = (message: MessageModel) => {
      const messageData = message.toJSON();
      setState(prev => {
        const newMessages = { ...prev.messages };
        if (newMessages[messageData.conversationId]) {
          const messageIndex = newMessages[messageData.conversationId].findIndex(m => m.id === messageData.id);
          if (messageIndex !== -1) {
            newMessages[messageData.conversationId][messageIndex] = messageData;
          }
        }
        
        const currentMessages = messageData.conversationId === prev.activeConversation?.id 
          ? newMessages[messageData.conversationId] || []
          : prev.currentMessages;

        return {
          ...prev,
          messages: newMessages,
          currentMessages,
        };
      });
    };

    const handleMessageDelete = (messageId: string) => {
      setState(prev => {
        const newMessages = { ...prev.messages };
        Object.keys(newMessages).forEach(conversationId => {
          newMessages[conversationId] = newMessages[conversationId].filter(m => m.id !== messageId);
        });
        
        const currentMessages = prev.currentMessages.filter(m => m.id !== messageId);

        return {
          ...prev,
          messages: newMessages,
          currentMessages,
        };
      });
    };

    const handleMessageRead = (messageId: string, userId: string, timestamp: number) => {
      setState(prev => {
        const newMessages = { ...prev.messages };
        Object.keys(newMessages).forEach(conversationId => {
          const messageIndex = newMessages[conversationId].findIndex(m => m.id === messageId);
          if (messageIndex !== -1) {
            newMessages[conversationId][messageIndex].readBy[userId] = timestamp;
          }
        });
        
        const currentMessages = prev.currentMessages.map(m => 
          m.id === messageId ? { ...m, readBy: { ...m.readBy, [userId]: timestamp } } : m
        );

        return {
          ...prev,
          messages: newMessages,
          currentMessages,
        };
      });
    };

    const handleTyping = (conversationId: string, userId: string, isTyping: boolean) => {
      setState(prev => {
        let newTypingUsers = [...prev.typingUsers];
        
        if (isTyping) {
          const existingIndex = newTypingUsers.findIndex(t => t.userId === userId && t.conversationId === conversationId);
          if (existingIndex === -1) {
            newTypingUsers.push({
              userId,
              userName: prev.users[userId]?.name || 'Unknown',
              conversationId,
              isTyping: true,
              timestamp: Date.now(),
            });
          }
        } else {
          newTypingUsers = newTypingUsers.filter(t => !(t.userId === userId && t.conversationId === conversationId));
        }

        return {
          ...prev,
          typingUsers: newTypingUsers,
        };
      });
    };

    const handleUserOnline = (userId: string) => {
      setState(prev => ({
        ...prev,
        onlineUsers: new Set([...prev.onlineUsers, userId]),
        users: {
          ...prev.users,
          [userId]: {
            ...prev.users[userId],
            isOnline: true,
            lastSeen: Date.now(),
          },
        },
      }));
    };

    const handleUserOffline = (userId: string) => {
      setState(prev => {
        const newOnlineUsers = new Set(prev.onlineUsers);
        newOnlineUsers.delete(userId);
        
        return {
          ...prev,
          onlineUsers: newOnlineUsers,
          users: {
            ...prev.users,
            [userId]: {
              ...prev.users[userId],
              isOnline: false,
              lastSeen: Date.now(),
            },
          },
        };
      });
    };

    // Register event listeners
    ws.on('connection:open', handleConnectionOpen);
    ws.on('connection:close', handleConnectionClose);
    ws.on('connection:error', handleConnectionError);
    ws.on('connection:reconnecting', handleConnectionReconnecting);
    ws.on('message:new', handleMessageNew);
    ws.on('message:update', handleMessageUpdate);
    ws.on('message:delete', handleMessageDelete);
    ws.on('message:read', handleMessageRead);
    ws.on('message:typing', handleTyping);
    ws.on('user:online', handleUserOnline);
    ws.on('user:offline', handleUserOffline);

    return () => {
      // Cleanup event listeners
      ws.off('connection:open', handleConnectionOpen);
      ws.off('connection:close', handleConnectionClose);
      ws.off('connection:error', handleConnectionError);
      ws.off('connection:reconnecting', handleConnectionReconnecting);
      ws.off('message:new', handleMessageNew);
      ws.off('message:update', handleMessageUpdate);
      ws.off('message:delete', handleMessageDelete);
      ws.off('message:read', handleMessageRead);
      ws.off('message:typing', handleTyping);
      ws.off('user:online', handleUserOnline);
      ws.off('user:offline', handleUserOffline);
    };
  }, []);

  // Online status initialization
  useEffect(() => {
    const unsubscribe = onlineStatusService.subscribe((presence) => {
      const onlineUserIds = presence
        .filter(p => p.isOnline)
        .map(p => p.userId);
      
      setState(prev => ({
        ...prev,
        onlineUsers: new Set(onlineUserIds),
      }));
    });

    return unsubscribe;
  }, []);

  // Set current user as online when user changes
  useEffect(() => {
    if (state.currentUser) {
      onlineStatusService.setUserOnline(state.currentUser.id, state.currentUser.status);
    }
  }, [state.currentUser]);

  // Message status initialization
  useEffect(() => {
    const unsubscribe = messageStatusService.subscribe((updates) => {
      // Update message statuses in state
      setState(prev => {
        const newMessages = { ...prev.messages };
        
        updates.forEach(update => {
          const conversationMessages = newMessages[update.conversationId];
          if (conversationMessages) {
            const messageIndex = conversationMessages.findIndex(m => m.id === update.messageId);
            if (messageIndex !== -1) {
              conversationMessages[messageIndex] = {
                ...conversationMessages[messageIndex],
                status: update.status,
              };
            }
          }
        });

        return {
          ...prev,
          messages: newMessages,
        };
      });
    });

    return unsubscribe;
  }, []);

  // Notification initialization
  useEffect(() => {
    notificationService.initialize();
  }, []);

  // Context methods
  const setCurrentUser = useCallback((user: ChatUser | null) => {
    setState(prev => ({ ...prev, currentUser: user }));
  }, []);

  const updateUser = useCallback((userId: string, updates: Partial<ChatUser>) => {
    setState(prev => ({
      ...prev,
      users: {
        ...prev.users,
        [userId]: { ...prev.users[userId], ...updates },
      },
    }));
  }, []);

  const loadConversations = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      // TODO: Implement API call to load conversations
      // const response = await fetch('/api/chat/conversations');
      // const conversations = await response.json();
      // setState(prev => ({ ...prev, conversations, isLoading: false }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to load conversations',
        isLoading: false 
      }));
    }
  }, []);

  const createConversation = useCallback(async (
    participants: string[], 
    type: 'direct' | 'group' | 'request' | 'support' = 'direct',
    requestId?: string
  ): Promise<string | null> => {
    try {
      // TODO: Implement API call to create conversation
      // const response = await fetch('/api/chat/conversations', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ participants, type, requestId }),
      // });
      // const { conversationId } = await response.json();
      // return conversationId;
      return null;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to create conversation'
      }));
      return null;
    }
  }, []);

  const setActiveConversation = useCallback((conversation: Conversation | null) => {
    setState(prev => ({
      ...prev,
      activeConversation: conversation,
      currentMessages: conversation ? prev.messages[conversation.id] || [] : [],
    }));
  }, []);

  const updateConversation = useCallback((conversationId: string, updates: Partial<Conversation>) => {
    setState(prev => ({
      ...prev,
      conversations: prev.conversations.map(conv => 
        conv.id === conversationId ? { ...conv, ...updates } : conv
      ),
    }));
  }, []);

  const archiveConversation = useCallback((conversationId: string) => {
    updateConversation(conversationId, { isArchived: true });
  }, [updateConversation]);

  const unarchiveConversation = useCallback((conversationId: string) => {
    updateConversation(conversationId, { isArchived: false });
  }, [updateConversation]);

  const muteConversation = useCallback((conversationId: string) => {
    if (state.currentUser) {
      updateConversation(conversationId, { 
        isMuted: { 
          ...state.conversations.find(c => c.id === conversationId)?.isMuted,
          [state.currentUser.id]: true 
        } 
      });
    }
  }, [state.currentUser, updateConversation]);

  const unmuteConversation = useCallback((conversationId: string) => {
    if (state.currentUser) {
      updateConversation(conversationId, { 
        isMuted: { 
          ...state.conversations.find(c => c.id === conversationId)?.isMuted,
          [state.currentUser.id]: false 
        } 
      });
    }
  }, [state.currentUser, updateConversation]);

  const leaveConversation = useCallback((conversationId: string) => {
    if (state.currentUser) {
      updateConversation(conversationId, { 
        participants: { 
          ...state.conversations.find(c => c.id === conversationId)?.participants,
          [state.currentUser.id]: false 
        } 
      });
    }
  }, [state.currentUser, updateConversation]);

  const loadMessages = useCallback(async (conversationId: string, limit: number = 50) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      // TODO: Implement API call to load messages
      // const response = await fetch(`/api/chat/conversations/${conversationId}/messages?limit=${limit}`);
      // const messages = await response.json();
      // setState(prev => ({
      //   ...prev,
      //   messages: { ...prev.messages, [conversationId]: messages },
      //   isLoading: false
      // }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to load messages',
        isLoading: false 
      }));
    }
  }, []);

  const sendMessage = useCallback(async (
    content: string, 
    type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact' = 'text',
    metadata?: any
  ) => {
    if (!state.activeConversation || !state.currentUser) return;

    const message: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId: state.activeConversation.id,
      senderId: state.currentUser.id,
      content,
      type,
      timestamp: Date.now(),
      status: 'sending',
      metadata,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      readBy: {},
    };

    // Add to local state immediately
    setState(prev => {
      const newMessages = { ...prev.messages };
      if (!newMessages[state.activeConversation!.id]) {
        newMessages[state.activeConversation!.id] = [];
      }
      newMessages[state.activeConversation!.id].push(message);
      
      return {
        ...prev,
        messages: newMessages,
        currentMessages: newMessages[state.activeConversation!.id],
      };
    });

    // Update message status to sending
    messageStatusService.markAsSent(message.id);

    // Send via WebSocket
    const messageModel = ModelFactory.createMessage(message);
    wsService.current.sendNewMessage(messageModel);

    // Simulate message delivery and read status
    setTimeout(() => {
      messageStatusService.markAsDelivered(message.id);
    }, 1000);

    setTimeout(() => {
      messageStatusService.markAsRead(message.id, state.currentUser!.id);
    }, 2000);

    // TODO: Send to API for persistence
    // try {
    //   await fetch('/api/chat/messages', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(message),
    //   });
    // } catch (error) {
    //   // Handle error
    //   messageStatusService.markAsFailed(message.id);
    // }
  }, [state.activeConversation, state.currentUser]);

  const editMessage = useCallback(async (messageId: string, newContent: string) => {
    // TODO: Implement message editing
  }, []);

  const deleteMessage = useCallback(async (messageId: string) => {
    // TODO: Implement message deletion
  }, []);

  const markMessageAsRead = useCallback(async (messageId: string) => {
    if (!state.currentUser) return;
    
    wsService.current.sendMessageRead(messageId, state.currentUser.id);
  }, [state.currentUser]);

  const markConversationAsRead = useCallback(async (conversationId: string) => {
    if (!state.currentUser) return;
    
    // Mark all messages in conversation as read
    const messages = state.messages[conversationId] || [];
    messages.forEach(message => {
      if (message.senderId !== state.currentUser!.id) {
        markMessageAsRead(message.id);
      }
    });
  }, [state.currentUser, state.messages, markMessageAsRead]);

  const addReaction = useCallback(async (messageId: string, emoji: string) => {
    // TODO: Implement reaction adding
  }, []);

  const removeReaction = useCallback(async (messageId: string, emoji: string) => {
    // TODO: Implement reaction removal
  }, []);

  const replyToMessage = useCallback(async (messageId: string, content: string) => {
    // TODO: Implement message reply
  }, []);

  const forwardMessage = useCallback(async (messageId: string, conversationIds: string[]) => {
    // TODO: Implement message forwarding
  }, []);

  const sendTypingIndicator = useCallback((isTyping: boolean) => {
    if (!state.activeConversation) return;
    
    wsService.current.sendTypingIndicator(state.activeConversation.id, isTyping);
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set timeout to stop typing indicator
    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        wsService.current.sendTypingIndicator(state.activeConversation!.id, false);
      }, 3000);
    }
  }, [state.activeConversation]);

  const uploadFile = useCallback(async (file: File): Promise<FileUpload | null> => {
    // TODO: Implement file upload
    return null;
  }, []);

  const cancelUpload = useCallback((uploadId: string) => {
    // TODO: Implement upload cancellation
  }, []);

  const startCall = useCallback(async (conversationId: string, type: 'audio' | 'video') => {
    // TODO: Implement call starting
  }, []);

  const answerCall = useCallback(async (callId: string) => {
    // TODO: Implement call answering
  }, []);

  const declineCall = useCallback(async (callId: string) => {
    // TODO: Implement call declining
  }, []);

  const endCall = useCallback(async (callId: string) => {
    // TODO: Implement call ending
  }, []);

  const searchMessages = useCallback(async (query: string, conversationId?: string) => {
    setState(prev => ({ ...prev, isSearching: true, searchQuery: query }));
    try {
      // TODO: Implement message search
      setState(prev => ({ ...prev, isSearching: false }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Search failed',
        isSearching: false 
      }));
    }
  }, []);

  const clearSearch = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      searchQuery: '', 
      searchResults: [], 
      isSearching: false 
    }));
  }, []);

  const markNotificationAsRead = useCallback((notificationId: string) => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setState(prev => ({ ...prev, notifications: [] }));
  }, []);

  const updateSettings = useCallback((settings: Partial<ChatState['settings']>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }));
  }, []);

  const connect = useCallback(async () => {
    if (!state.currentUser) return;
    
    try {
      await wsService.current.connect(state.currentUser.id, 'dummy-token');
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Connection failed'
      }));
    }
  }, [state.currentUser]);

  const disconnect = useCallback(() => {
    wsService.current.disconnect();
  }, []);

  const reconnect = useCallback(async () => {
    disconnect();
    await connect();
  }, [disconnect, connect]);

  const contextValue: ChatContextType = {
    state,
    setCurrentUser,
    updateUser,
    loadConversations,
    createConversation,
    setActiveConversation,
    updateConversation,
    archiveConversation,
    unarchiveConversation,
    muteConversation,
    unmuteConversation,
    leaveConversation,
    loadMessages,
    sendMessage,
    editMessage,
    deleteMessage,
    markMessageAsRead,
    markConversationAsRead,
    addReaction,
    removeReaction,
    replyToMessage,
    forwardMessage,
    sendTypingIndicator,
    uploadFile,
    cancelUpload,
    startCall,
    answerCall,
    declineCall,
    endCall,
    searchMessages,
    clearSearch,
    markNotificationAsRead,
    clearAllNotifications,
    updateSettings,
    connect,
    disconnect,
    reconnect,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
}

// Hook to use chat context
export function useChat(): ChatContextType {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
