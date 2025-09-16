// Database Schema for Chat System
// This file defines the complete database schema for the chat system

export interface DatabaseSchema {
  // Users collection
  users: {
    [userId: string]: {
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
      createdAt: number;
      updatedAt: number;
    };
  };

  // Conversations collection
  conversations: {
    [conversationId: string]: {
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
      
      // Request-specific fields
      requestId?: string;
      requestTitle?: string;
      requestCategory?: string;
      requestLocation?: string;
      
      // Group-specific fields
      name?: string;
      description?: string;
      avatar?: string;
      admins?: string[];
      createdBy?: string;
      
      // Ad context for request conversations
      adContext?: {
        adId: string;
        title: string;
        price: number;
        currency: string;
        image: string;
        requesterName: string;
        requesterAvatar: string;
      };
    };
  };

  // Messages collection
  messages: {
    [conversationId: string]: {
      [messageId: string]: {
        id: string;
        conversationId: string;
        senderId: string;
        content: string;
        type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
        timestamp: number;
        status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
        replyTo?: string;
        metadata?: {
          fileName?: string;
          fileSize?: number;
          mimeType?: string;
          fileUrl?: string;
          thumbnailUrl?: string;
          duration?: number;
          dimensions?: {
            width: number;
            height: number;
          };
          location?: {
            latitude: number;
            longitude: number;
            address?: string;
          };
          contact?: {
            name: string;
            phone?: string;
            email?: string;
          };
          replyToMessage?: {
            id: string;
            content: string;
            senderName: string;
            type: string;
          };
          encrypted?: boolean;
          encryptionKey?: string;
        };
        createdAt: number;
        updatedAt: number;
        readBy: { [userId: string]: number };
        editedAt?: number;
        deletedAt?: number;
        reactions?: { [emoji: string]: string[] };
      };
    };
  };

  // Typing indicators
  typing: {
    [conversationId: string]: {
      [userId: string]: {
        userId: string;
        userName: string;
        conversationId: string;
        isTyping: boolean;
        timestamp: number;
      };
    };
  };

  // File uploads
  uploads: {
    [uploadId: string]: {
      id: string;
      userId: string;
      conversationId?: string;
      fileName: string;
      fileSize: number;
      mimeType: string;
      fileUrl?: string;
      thumbnailUrl?: string;
      status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
      progress: number;
      error?: string;
      createdAt: number;
      completedAt?: number;
    };
  };

  // Calls
  calls: {
    [callId: string]: {
      id: string;
      conversationId: string;
      callerId: string;
      calleeId: string;
      type: 'audio' | 'video';
      status: 'ringing' | 'connecting' | 'connected' | 'ended' | 'declined' | 'missed';
      startedAt?: number;
      endedAt?: number;
      duration?: number;
      offer?: any; // RTCSessionDescriptionInit
      answer?: any; // RTCSessionDescriptionInit
      iceCandidates: any[]; // RTCIceCandidate[]
      createdAt: number;
    };
  };

  // Notifications
  notifications: {
    [userId: string]: {
      [notificationId: string]: {
        id: string;
        userId: string;
        type: 'message' | 'typing' | 'call' | 'system';
        conversationId: string;
        messageId?: string;
        title: string;
        body: string;
        data?: any;
        timestamp: number;
        read: boolean;
        createdAt: number;
      };
    };
  };

  // User follows
  follows: {
    [followId: string]: {
      id: string;
      followerId: string;
      followingId: string;
      createdAt: number;
    };
  };

  // User mentions
  mentions: {
    [mentionId: string]: {
      id: string;
      messageId: string;
      mentionedUserId: string;
      mentionedUsername: string;
      position: number;
      length: number;
      createdAt: number;
    };
  };

  // User activities
  activities: {
    [activityId: string]: {
      id: string;
      userId: string;
      type: 'login' | 'logout' | 'message_sent' | 'conversation_created' | 'profile_updated';
      data?: any;
      timestamp: number;
    };
  };

  // Chat analytics
  analytics: {
    daily: {
      [date: string]: {
        totalMessages: number;
        totalConversations: number;
        activeUsers: number;
        messagesPerHour: { [hour: string]: number };
        popularEmojis: { [emoji: string]: number };
        averageResponseTime: number;
      };
    };
    users: {
      [userId: string]: {
        totalMessages: number;
        totalConversations: number;
        averageResponseTime: number;
        lastActivity: number;
        engagementScore: number;
      };
    };
  };

  // Chat settings (global)
  settings: {
    global: {
      maxMessageLength: number;
      maxFileSize: number;
      maxImageSize: number;
      maxVideoSize: number;
      maxAudioSize: number;
      messagePaginationLimit: number;
      typingTimeout: number;
      reconnectInterval: number;
      maxReconnectAttempts: number;
      heartbeatInterval: number;
      allowedFileTypes: string[];
      compressionQuality: number;
      thumbnailSize: number;
      encryptionEnabled: boolean;
      messageRetentionDays: number;
      maxGroupSize: number;
      maxFileUploadsPerMessage: number;
    };
  };
}

// Index definitions for optimal query performance
export const DatabaseIndexes = {
  // Users indexes
  users: [
    { fields: ['username'], unique: true },
    { fields: ['email'], unique: true },
    { fields: ['isOnline'] },
    { fields: ['lastSeen'] },
    { fields: ['role'] },
    { fields: ['isVerified'] },
    { fields: ['createdAt'] },
  ],

  // Conversations indexes
  conversations: [
    { fields: ['type'] },
    { fields: ['lastMessageAt'] },
    { fields: ['createdAt'] },
    { fields: ['isActive'] },
    { fields: ['isArchived'] },
    { fields: ['requestId'] },
    { fields: ['participants'] },
  ],

  // Messages indexes
  messages: [
    { fields: ['conversationId', 'timestamp'] },
    { fields: ['senderId'] },
    { fields: ['type'] },
    { fields: ['status'] },
    { fields: ['createdAt'] },
    { fields: ['replyTo'] },
    { fields: ['deletedAt'] },
  ],

  // Typing indexes
  typing: [
    { fields: ['conversationId', 'userId'] },
    { fields: ['timestamp'] },
  ],

  // Uploads indexes
  uploads: [
    { fields: ['userId'] },
    { fields: ['conversationId'] },
    { fields: ['status'] },
    { fields: ['createdAt'] },
  ],

  // Calls indexes
  calls: [
    { fields: ['conversationId'] },
    { fields: ['callerId'] },
    { fields: ['calleeId'] },
    { fields: ['status'] },
    { fields: ['createdAt'] },
  ],

  // Notifications indexes
  notifications: [
    { fields: ['userId', 'timestamp'] },
    { fields: ['type'] },
    { fields: ['read'] },
    { fields: ['conversationId'] },
  ],

  // Follows indexes
  follows: [
    { fields: ['followerId'] },
    { fields: ['followingId'] },
    { fields: ['createdAt'] },
  ],

  // Mentions indexes
  mentions: [
    { fields: ['messageId'] },
    { fields: ['mentionedUserId'] },
    { fields: ['createdAt'] },
  ],

  // Activities indexes
  activities: [
    { fields: ['userId', 'timestamp'] },
    { fields: ['type'] },
    { fields: ['timestamp'] },
  ],
};

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
  TYPING: 'typing',
  UPLOADS: 'uploads',
  CALLS: 'calls',
  NOTIFICATIONS: 'notifications',
  FOLLOWS: 'follows',
  MENTIONS: 'mentions',
  ACTIVITIES: 'activities',
  ANALYTICS: 'analytics',
  SETTINGS: 'settings',
} as const;

// Database configuration
export const DatabaseConfig = {
  // Connection settings
  connection: {
    maxConnections: 100,
    connectionTimeout: 30000,
    queryTimeout: 60000,
    retryAttempts: 3,
    retryDelay: 1000,
  },

  // Caching settings
  cache: {
    enabled: true,
    ttl: 300000, // 5 minutes
    maxSize: 1000,
    strategy: 'lru',
  },

  // Backup settings
  backup: {
    enabled: true,
    interval: 86400000, // 24 hours
    retention: 30, // 30 days
    compression: true,
  },

  // Security settings
  security: {
    encryptionAtRest: true,
    encryptionInTransit: true,
    auditLogging: true,
    accessControl: true,
  },

  // Performance settings
  performance: {
    connectionPooling: true,
    queryOptimization: true,
    indexOptimization: true,
    compression: true,
  },
};

// Realtime Database paths
export const RTDB_PATHS = {
  PRESENCE: 'presence',
  TYPING: 'typing',
  CONNECTIONS: 'connections',
  ONLINE_USERS: 'onlineUsers',
  CHAT_ROOMS: 'chatRooms',
  USER_STATUS: 'userStatus',
  NOTIFICATIONS: 'notifications',
  LIVE_UPDATES: 'liveUpdates',
};