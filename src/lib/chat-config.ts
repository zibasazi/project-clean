// Chat system configuration
export const CHAT_CONFIG = {
  // WebSocket configuration
  websocket: {
    url: process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'ws://localhost:3001',
    reconnectInterval: 1000,
    maxReconnectAttempts: 5,
    heartbeatInterval: 30000,
  },

  // Message configuration
  messages: {
    maxLength: 4000,
    maxFileSize: 50 * 1024 * 1024, // 50MB
    maxImageSize: 10 * 1024 * 1024, // 10MB
    maxVideoSize: 100 * 1024 * 1024, // 100MB
    maxAudioSize: 20 * 1024 * 1024, // 20MB
    paginationLimit: 50,
    typingTimeout: 3000,
  },

  // File upload configuration
  fileUpload: {
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    allowedVideoTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    allowedAudioTypes: ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg'],
    compressionQuality: 0.8,
    thumbnailSize: 300,
    maxThumbnailSize: 500,
  },

  // UI configuration
  ui: {
    messageBubbleMaxWidth: 400,
    imageMaxWidth: 300,
    imageMaxHeight: 300,
    videoMaxWidth: 400,
    videoMaxHeight: 300,
    audioMaxWidth: 300,
    typingIndicatorDelay: 500,
    scrollToBottomDelay: 100,
  },

  // Performance configuration
  performance: {
    messageCacheSize: 1000,
    conversationCacheSize: 100,
    imageLazyLoadThreshold: 200,
    videoLazyLoadThreshold: 100,
    debounceDelay: 300,
    throttleDelay: 100,
  },

  // Security configuration
  security: {
    maxMessagesPerMinute: 30,
    maxFileUploadsPerMinute: 10,
    messageEncryption: true,
    fileScanning: true,
  },

  // Notification configuration
  notifications: {
    enabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    desktopNotifications: true,
    mobileNotifications: true,
  },

  // Accessibility configuration
  accessibility: {
    screenReaderSupport: true,
    keyboardNavigation: true,
    highContrastMode: true,
    reducedMotion: true,
    fontSize: {
      small: 14,
      medium: 16,
      large: 18,
    },
  },

  // Real-time configuration
  realtime: {
    messageSyncInterval: 1000,
    presenceUpdateInterval: 30000,
    typingIndicatorTimeout: 3000,
    connectionTimeout: 10000,
    pingInterval: 25000,
  },

  // Storage configuration
  storage: {
    useLocalStorage: true,
    useIndexedDB: true,
    maxStorageSize: 100 * 1024 * 1024, // 100MB
    cleanupInterval: 24 * 60 * 60 * 1000, // 24 hours
  },

  // API configuration
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || '/api',
    timeout: 10000,
    retryAttempts: 3,
    retryDelay: 1000,
  },

  // Feature flags
  features: {
    messageReactions: true,
    messageForwarding: true,
    messageEditing: true,
    messageDeletion: true,
    fileSharing: true,
    voiceMessages: true,
    videoMessages: true,
    messageSearch: true,
    messageExport: true,
    messageTranslation: false,
    messageEncryption: true,
    messageBackup: true,
  },
} as const;

// File type validation
export const FILE_TYPE_VALIDATORS = {
  image: (mimeType: string) => CHAT_CONFIG.fileUpload.allowedImageTypes.includes(mimeType),
  video: (mimeType: string) => CHAT_CONFIG.fileUpload.allowedVideoTypes.includes(mimeType),
  audio: (mimeType: string) => CHAT_CONFIG.fileUpload.allowedAudioTypes.includes(mimeType),
  file: (mimeType: string) => {
    const allowedTypes = [
      ...CHAT_CONFIG.fileUpload.allowedImageTypes,
      ...CHAT_CONFIG.fileUpload.allowedVideoTypes,
      ...CHAT_CONFIG.fileUpload.allowedAudioTypes,
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    return allowedTypes.includes(mimeType);
  },
};

// Message type detection
export const getMessageTypeFromMimeType = (mimeType: string): MessageType => {
  if (FILE_TYPE_VALIDATORS.image(mimeType)) return 'image';
  if (FILE_TYPE_VALIDATORS.video(mimeType)) return 'video';
  if (FILE_TYPE_VALIDATORS.audio(mimeType)) return 'audio';
  return 'file';
};

// File size validation
export const validateFileSize = (fileSize: number, type: MessageType): boolean => {
  switch (type) {
    case 'image':
      return fileSize <= CHAT_CONFIG.messages.maxImageSize;
    case 'video':
      return fileSize <= CHAT_CONFIG.messages.maxVideoSize;
    case 'audio':
      return fileSize <= CHAT_CONFIG.messages.maxAudioSize;
    default:
      return fileSize <= CHAT_CONFIG.messages.maxFileSize;
  }
};

// Message validation
export const validateMessage = (content: string, type: MessageType): boolean => {
  if (type === 'text') {
    return content.length > 0 && content.length <= CHAT_CONFIG.messages.maxLength;
  }
  return content.length > 0;
};

// URL generation helpers
export const generateFileUrl = (fileId: string, type: MessageType): string => {
  const baseUrl = process.env.NEXT_PUBLIC_FILE_STORAGE_URL || '/api/files';
  return `${baseUrl}/${fileId}`;
};

export const generateThumbnailUrl = (fileId: string): string => {
  const baseUrl = process.env.NEXT_PUBLIC_FILE_STORAGE_URL || '/api/files';
  return `${baseUrl}/thumbnails/${fileId}`;
};

// Error messages
export const CHAT_ERRORS = {
  CONNECTION_FAILED: 'اتصال به سرور برقرار نشد',
  MESSAGE_SEND_FAILED: 'ارسال پیام ناموفق بود',
  FILE_UPLOAD_FAILED: 'آپلود فایل ناموفق بود',
  FILE_TOO_LARGE: 'حجم فایل بیش از حد مجاز است',
  FILE_TYPE_NOT_SUPPORTED: 'نوع فایل پشتیبانی نمی‌شود',
  MESSAGE_TOO_LONG: 'پیام بیش از حد طولانی است',
  RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌ها بیش از حد مجاز است',
  UNAUTHORIZED: 'دسترسی غیرمجاز',
  CONVERSATION_NOT_FOUND: 'گفتگو یافت نشد',
  MESSAGE_NOT_FOUND: 'پیام یافت نشد',
  NETWORK_ERROR: 'خطا در شبکه',
  UNKNOWN_ERROR: 'خطای نامشخص',
} as const;

// Success messages
export const CHAT_SUCCESS = {
  MESSAGE_SENT: 'پیام ارسال شد',
  FILE_UPLOADED: 'فایل آپلود شد',
  MESSAGE_DELETED: 'پیام حذف شد',
  MESSAGE_EDITED: 'پیام ویرایش شد',
  CONVERSATION_CREATED: 'گفتگو ایجاد شد',
  CONVERSATION_JOINED: 'به گفتگو پیوستید',
} as const;
