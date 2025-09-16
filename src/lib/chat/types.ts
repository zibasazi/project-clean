// Unified Chat System Types
// This file contains all the types and interfaces for the chat system

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
export type ConversationType = 'direct' | 'group' | 'request' | 'support';
export type UserRole = 'requester' | 'supplier' | 'admin' | 'moderator';
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting';

// Core Message Interface
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  timestamp: number; // Unix timestamp in milliseconds
  status: MessageStatus;
  replyTo?: string; // Message ID being replied to
  metadata?: MessageMetadata;
  createdAt: number;
  updatedAt: number;
  readBy: { [userId: string]: number }; // userId -> read timestamp
  editedAt?: number;
  deletedAt?: number;
  reactions?: { [emoji: string]: string[] }; // emoji -> array of user IDs
}

// Message metadata for different types
export interface MessageMetadata {
  // File metadata
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  fileUrl?: string;
  thumbnailUrl?: string;
  
  // Media metadata
  duration?: number; // for audio/video in seconds
  dimensions?: {
    width: number;
    height: number;
  };
  
  // Location metadata
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  
  // Contact metadata
  contact?: {
    name: string;
    phone?: string;
    email?: string;
  };
  
  // Reply metadata
  replyToMessage?: {
    id: string;
    content: string;
    senderName: string;
    type: MessageType;
  };
  
  // Encryption metadata
  encrypted?: boolean;
  encryptionKey?: string;
}

// User Profile for Chat
export interface ChatUser {
  id: string;
  name: string;
  username: string; // @username format
  displayName: string; // نمایش نام
  email?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen?: number;
  role: UserRole;
  status?: 'available' | 'busy' | 'away' | 'invisible';
  typingIn?: string; // conversation ID where user is typing
  isVerified?: boolean; // تایید شده
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  joinedAt?: number;
  location?: string;
  website?: string;
  socialLinks?: {
    telegram?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
}

// Conversation Interface
export interface Conversation {
  id: string;
  type: ConversationType;
  participants: { [userId: string]: boolean }; // userId -> isActive
  lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    timestamp: number;
    type: MessageType;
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
}

// Populated conversation with user data
export interface PopulatedConversation extends Conversation {
  participantProfiles: { [userId: string]: ChatUser };
  companion?: ChatUser; // For direct conversations
}

// Typing Indicator
export interface TypingIndicator {
  userId: string;
  userName: string;
  conversationId: string;
  isTyping: boolean;
  timestamp: number;
}

// File Upload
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

// Call/Voice/Video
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

// Chat State
export interface ChatState {
  conversations: Conversation[];
  activeConversation?: Conversation;
  messages: Message[];
  typingUsers: TypingIndicator[];
  isLoading: boolean;
  error?: string;
  connectionStatus: ConnectionStatus;
  unreadCount: number;
  searchQuery?: string;
  searchResults?: Message[];
}

// API Response Types
export interface ChatApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  hasMore: boolean;
  nextCursor?: string;
  total: number;
}

// Message Search
export interface MessageSearchQuery {
  conversationId?: string;
  query: string;
  type?: MessageType;
  dateFrom?: number;
  dateTo?: number;
  senderId?: string;
  limit?: number;
  offset?: number;
}

export interface MessageSearchResult {
  messages: Message[];
  total: number;
  hasMore: boolean;
  query: string;
}

// WebSocket Events
export interface WebSocketEvents {
  // Message events
  'message:new': (message: Message) => void;
  'message:update': (message: Message) => void;
  'message:delete': (messageId: string) => void;
  'message:read': (messageId: string, userId: string, timestamp: number) => void;
  
  // Typing events
  'typing:start': (indicator: TypingIndicator) => void;
  'typing:stop': (indicator: TypingIndicator) => void;
  
  // User presence events
  'user:online': (userId: string) => void;
  'user:offline': (userId: string) => void;
  'user:status': (userId: string, status: string) => void;
  
  // Conversation events
  'conversation:new': (conversation: Conversation) => void;
  'conversation:update': (conversation: Conversation) => void;
  'conversation:join': (conversationId: string, userId: string) => void;
  'conversation:leave': (conversationId: string, userId: string) => void;
  
  // File upload events
  'file:upload:progress': (uploadId: string, progress: number) => void;
  'file:upload:complete': (uploadId: string, url: string) => void;
  'file:upload:error': (uploadId: string, error: string) => void;
  
  // Call events
  'call:incoming': (call: Call) => void;
  'call:accepted': (call: Call) => void;
  'call:declined': (call: Call) => void;
  'call:ended': (call: Call) => void;
  
  // Connection events
  'connection:open': () => void;
  'connection:close': () => void;
  'connection:error': (error: string) => void;
}

// Chat Configuration
export interface ChatConfig {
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
}

// Chat Settings
export interface ChatSettings {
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
}

// Error Types
export interface ChatError {
  code: string;
  message: string;
  details?: any;
  timestamp: number;
}

// Notification Types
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

// Social Network Types
export interface UserSearchQuery {
  query: string;
  type?: 'username' | 'name' | 'email' | 'all';
  limit?: number;
  offset?: number;
  onlineOnly?: boolean;
  verifiedOnly?: boolean;
  role?: UserRole;
}

export interface UserSearchResult {
  users: ChatUser[];
  total: number;
  hasMore: boolean;
  query: string;
}

export interface UserFollow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: number;
}

export interface UserMention {
  id: string;
  messageId: string;
  mentionedUserId: string;
  mentionedUsername: string;
  position: number; // position in message content
  length: number; // length of mention text
}

export interface UserActivity {
  id: string;
  userId: string;
  type: 'login' | 'logout' | 'message_sent' | 'conversation_created' | 'profile_updated';
  data?: any;
  timestamp: number;
}

// Analytics Types
export interface ChatAnalytics {
  totalMessages: number;
  totalConversations: number;
  activeUsers: number;
  messagesPerDay: { [date: string]: number };
  popularEmojis: { [emoji: string]: number };
  averageResponseTime: number;
  userEngagement: { [userId: string]: number };
}

// Export all types as a namespace for easier imports
export namespace ChatTypes {
  export type Message = Message;
  export type Conversation = Conversation;
  export type ChatUser = ChatUser;
  export type TypingIndicator = TypingIndicator;
  export type FileUpload = FileUpload;
  export type Call = Call;
  export type ChatState = ChatState;
  export type WebSocketEvents = WebSocketEvents;
  export type ChatConfig = ChatConfig;
  export type ChatSettings = ChatSettings;
  export type ChatError = ChatError;
  export type ChatNotification = ChatNotification;
  export type ChatAnalytics = ChatAnalytics;
}
