// Chat system types
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  timestamp: Date;
  status: MessageStatus;
  replyTo?: string;
  metadata?: MessageMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface MessageMetadata {
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  duration?: number; // for audio/video
  dimensions?: {
    width: number;
    height: number;
  };
  thumbnail?: string;
  replyToMessage?: {
    id: string;
    content: string;
    senderName: string;
    type: MessageType;
  };
}

export interface Conversation {
  id: string;
  participants: Participant[];
  lastMessage?: Message;
  lastActivity: Date;
  adContext?: AdContext;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface Participant {
  id: string;
  name: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: Date;
  role: 'requester' | 'supplier' | 'admin';
}

export interface AdContext {
  adId: string;
  title: string;
  description: string;
  image?: string;
  category: string;
  location: string;
  price?: string;
  requesterName: string;
  requesterAvatar?: string;
}

export interface TypingIndicator {
  userId: string;
  userName: string;
  conversationId: string;
  isTyping: boolean;
}

export interface ChatState {
  conversations: Conversation[];
  activeConversation?: Conversation;
  messages: Message[];
  typingUsers: TypingIndicator[];
  isLoading: boolean;
  error?: string;
}

export interface SendMessagePayload {
  conversationId: string;
  content: string;
  type: MessageType;
  replyTo?: string;
  metadata?: Partial<MessageMetadata>;
}

export interface FileUploadProgress {
  fileId: string;
  fileName: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  error?: string;
}

export interface ChatNotification {
  id: string;
  type: 'message' | 'typing' | 'status';
  conversationId: string;
  messageId?: string;
  data: any;
  timestamp: Date;
}

// WebSocket event types
export interface WebSocketEvents {
  'message:new': (message: Message) => void;
  'message:update': (message: Message) => void;
  'message:delete': (messageId: string) => void;
  'typing:start': (indicator: TypingIndicator) => void;
  'typing:stop': (indicator: TypingIndicator) => void;
  'user:online': (userId: string) => void;
  'user:offline': (userId: string) => void;
  'conversation:new': (conversation: Conversation) => void;
  'conversation:update': (conversation: Conversation) => void;
  'file:upload:progress': (progress: FileUploadProgress) => void;
  'file:upload:complete': (fileId: string, url: string) => void;
  'file:upload:error': (fileId: string, error: string) => void;
}

// API Response types
export interface ChatApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedMessages {
  messages: Message[];
  hasMore: boolean;
  nextCursor?: string;
  total: number;
}

export interface ConversationListResponse {
  conversations: Conversation[];
  total: number;
  hasMore: boolean;
}

// File upload types
export interface FileUploadConfig {
  maxFileSize: number;
  allowedTypes: string[];
  compressionQuality: number;
  thumbnailSize: number;
}

export interface UploadedFile {
  id: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  thumbnail?: string;
  metadata?: Record<string, any>;
}

// Search and filter types
export interface MessageSearchQuery {
  conversationId: string;
  query: string;
  type?: MessageType;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  offset?: number;
}

export interface MessageSearchResult {
  messages: Message[];
  total: number;
  hasMore: boolean;
}

// Real-time connection types
export interface ConnectionStatus {
  isConnected: boolean;
  isReconnecting: boolean;
  lastConnected?: Date;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
}

export interface ChatSettings {
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  typingIndicatorEnabled: boolean;
  readReceiptsEnabled: boolean;
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  language: string;
}
