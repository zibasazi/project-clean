// Real Conversations Data for Testing
import { realUsers } from './real-users';
import { realAds } from './real-ads';

export interface RealMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: number;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file' | 'system';
  replyTo?: string;
  isEdited: boolean;
  editedAt?: number;
  reactions?: Record<string, string[]>; // emoji -> userIds
}

export interface RealConversation {
  id: string;
  participants: string[];
  lastMessage?: RealMessage;
  lastMessageAt: number;
  unreadCount: Record<string, number>;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  adId?: string;
  adTitle?: string;
  adPrice?: number;
  adCurrency?: string;
  adImage?: string;
  sellerId?: string;
  buyerId?: string;
  status: 'active' | 'archived' | 'blocked';
  metadata?: Record<string, any>;
}

export const realConversations: RealConversation[] = [
  {
    id: 'admin-uid_user_001',
    participants: ['admin-uid', 'user_001'],
    lastMessageAt: Date.now() - 300000, // 5 minutes ago
    unreadCount: {
      'admin-uid': 0,
      'user_001': 2
    },
    isActive: true,
    createdAt: Date.now() - 86400000, // 1 day ago
    updatedAt: Date.now() - 300000,
    adId: 'ad_001',
    adTitle: 'لپ‌تاپ اپل مک‌بوک پرو 13 اینچی',
    adPrice: 25000000,
    adCurrency: 'تومان',
    adImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=150&h=150&fit=crop',
    sellerId: 'user_001',
    buyerId: 'admin-uid',
    status: 'active',
    metadata: {
      adCategory: 'کامپیوتر و موبایل',
      adLocation: 'تهران، ونک'
    }
  },
  {
    id: 'conv_001',
    participants: ['admin_001', 'user_001'],
    lastMessageAt: Date.now() - 300000, // 5 minutes ago
    unreadCount: {
      'admin_001': 0,
      'user_001': 2
    },
    isActive: true,
    createdAt: Date.now() - 86400000, // 1 day ago
    updatedAt: Date.now() - 300000,
    adId: 'ad_001',
    adTitle: 'لپ‌تاپ اپل مک‌بوک پرو 13 اینچی',
    adPrice: 25000000,
    adCurrency: 'تومان',
    adImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=150&h=150&fit=crop',
    sellerId: 'user_001',
    buyerId: 'admin_001',
    status: 'active',
    metadata: {
      adCategory: 'کامپیوتر و موبایل',
      adLocation: 'تهران، ونک'
    }
  },
  {
    id: 'conv_002',
    participants: ['user_002', 'user_003'],
    lastMessageAt: Date.now() - 1800000, // 30 minutes ago
    unreadCount: {
      'user_002': 1,
      'user_003': 0
    },
    isActive: true,
    createdAt: Date.now() - 172800000, // 2 days ago
    updatedAt: Date.now() - 1800000,
    adId: 'ad_002',
    adTitle: 'آپارتمان 2 خوابه در ونک',
    adPrice: 4500000000,
    adCurrency: 'تومان',
    adImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=150&h=150&fit=crop',
    sellerId: 'user_002',
    buyerId: 'user_003',
    status: 'active',
    metadata: {
      adCategory: 'املاک',
      adLocation: 'تهران، ونک'
    }
  },
  {
    id: 'conv_003',
    participants: ['user_004', 'user_005'],
    lastMessageAt: Date.now() - 7200000, // 2 hours ago
    unreadCount: {
      'user_004': 0,
      'user_005': 0
    },
    isActive: true,
    createdAt: Date.now() - 259200000, // 3 days ago
    updatedAt: Date.now() - 7200000,
    adId: 'ad_004',
    adTitle: 'دوره آموزش زبان انگلیسی',
    adPrice: 1500000,
    adCurrency: 'تومان',
    adImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=150&h=150&fit=crop',
    sellerId: 'user_004',
    buyerId: 'user_005',
    status: 'active',
    metadata: {
      adCategory: 'آموزش',
      adLocation: 'شیراز'
    }
  }
];

export const realMessages: RealMessage[] = [
  // Conversation admin-uid_user_001 - Admin and Ahmad (Laptop)
  {
    id: 'msg_admin_001',
    conversationId: 'admin-uid_user_001',
    senderId: 'admin-uid',
    content: 'سلام! در مورد لپ‌تاپ مک‌بوک پرو سوال داشتم',
    timestamp: Date.now() - 86400000, // 1 day ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_admin_002',
    conversationId: 'admin-uid_user_001',
    senderId: 'user_001',
    content: 'سلام! بله، چه کمکی می‌تونم بکنم؟',
    timestamp: Date.now() - 86340000, // 1 day ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_admin_003',
    conversationId: 'admin-uid_user_001',
    senderId: 'admin-uid',
    content: 'آیا امکان تست لپ‌تاپ وجود داره؟',
    timestamp: Date.now() - 3600000, // 1 hour ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_admin_004',
    conversationId: 'admin-uid_user_001',
    senderId: 'user_001',
    content: 'بله حتماً! می‌تونید بیاید و تست کنید. کجا هستید؟',
    timestamp: Date.now() - 1800000, // 30 minutes ago
    status: 'delivered',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_admin_005',
    conversationId: 'admin-uid_user_001',
    senderId: 'admin-uid',
    content: 'من در ونک هستم. شما کجا هستید؟',
    timestamp: Date.now() - 300000, // 5 minutes ago
    status: 'sent',
    type: 'text',
    isEdited: false
  },

  // Conversation 1 - Admin and Ahmad (Laptop)
  {
    id: 'msg_001',
    conversationId: 'conv_001',
    senderId: 'admin_001',
    content: 'سلام! در مورد لپ‌تاپ مک‌بوک پرو سوال داشتم',
    timestamp: Date.now() - 86400000, // 1 day ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_002',
    conversationId: 'conv_001',
    senderId: 'user_001',
    content: 'سلام! بله، چه کمکی می‌تونم بکنم؟',
    timestamp: Date.now() - 86340000, // 1 day ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_003',
    conversationId: 'conv_001',
    senderId: 'admin_001',
    content: 'آیا امکان تست لپ‌تاپ وجود داره؟',
    timestamp: Date.now() - 3600000, // 1 hour ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_004',
    conversationId: 'conv_001',
    senderId: 'user_001',
    content: 'بله حتماً! می‌تونید بیاید و تست کنید. کجا هستید؟',
    timestamp: Date.now() - 1800000, // 30 minutes ago
    status: 'delivered',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_005',
    conversationId: 'conv_001',
    senderId: 'admin_001',
    content: 'من در ونک هستم. شما کجا هستید؟',
    timestamp: Date.now() - 300000, // 5 minutes ago
    status: 'sent',
    type: 'text',
    isEdited: false
  },

  // Conversation 2 - Fatemeh and Ali (Apartment)
  {
    id: 'msg_006',
    conversationId: 'conv_002',
    senderId: 'user_003',
    content: 'سلام! آپارتمان 2 خوابه در ونک رو دیدم. امکان بازدید داره؟',
    timestamp: Date.now() - 172800000, // 2 days ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_007',
    conversationId: 'conv_002',
    senderId: 'user_002',
    content: 'سلام! بله حتماً. چه روزی براتون مناسبه؟',
    timestamp: Date.now() - 172740000, // 2 days ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_008',
    conversationId: 'conv_002',
    senderId: 'user_003',
    content: 'فردا بعدازظهر می‌تونم بیام. آدرس دقیق رو بفرستید',
    timestamp: Date.now() - 1800000, // 30 minutes ago
    status: 'delivered',
    type: 'text',
    isEdited: false
  },

  // Conversation 3 - Zahra and Mohsen (English Course)
  {
    id: 'msg_009',
    conversationId: 'conv_003',
    senderId: 'user_005',
    content: 'سلام! دوره آموزش زبان انگلیسی رو دیدم. برای مبتدی مناسبه؟',
    timestamp: Date.now() - 259200000, // 3 days ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_010',
    conversationId: 'conv_003',
    senderId: 'user_004',
    content: 'سلام! بله، دوره از مبتدی شروع می‌شه. چه سطحی دارید؟',
    timestamp: Date.now() - 259140000, // 3 days ago
    status: 'read',
    type: 'text',
    isEdited: false
  },
  {
    id: 'msg_011',
    conversationId: 'conv_003',
    senderId: 'user_005',
    content: 'تقریباً مبتدی هستم. قیمت کلاس خصوصی چقدره؟',
    timestamp: Date.now() - 7200000, // 2 hours ago
    status: 'read',
    type: 'text',
    isEdited: false
  }
];

// Helper functions
export const getConversationById = (id: string): RealConversation | undefined => {
  return realConversations.find(conv => conv.id === id);
};

export const getConversationsByUser = (userId: string): RealConversation[] => {
  return realConversations.filter(conv => conv.participants.includes(userId));
};

export const getMessagesByConversation = (conversationId: string): RealMessage[] => {
  return realMessages
    .filter(msg => msg.conversationId === conversationId)
    .sort((a, b) => a.timestamp - b.timestamp);
};

export const getUnreadCount = (userId: string): number => {
  return realConversations.reduce((total, conv) => {
    return total + (conv.unreadCount[userId] || 0);
  }, 0);
};

export const markMessagesAsRead = (conversationId: string, userId: string): void => {
  const conversation = getConversationById(conversationId);
  if (conversation) {
    conversation.unreadCount[userId] = 0;
  }
  
  // Mark all messages in conversation as read
  realMessages.forEach(msg => {
    if (msg.conversationId === conversationId && msg.senderId !== userId) {
      msg.status = 'read';
    }
  });
};

export const addMessage = (message: Omit<RealMessage, 'id' | 'timestamp'>): RealMessage => {
  const newMessage: RealMessage = {
    ...message,
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now()
  };
  
  realMessages.push(newMessage);
  
  // Update conversation
  const conversation = getConversationById(message.conversationId);
  if (conversation) {
    conversation.lastMessage = newMessage;
    conversation.lastMessageAt = newMessage.timestamp;
    conversation.updatedAt = newMessage.timestamp;
    
    // Increment unread count for other participants
    conversation.participants.forEach(participantId => {
      if (participantId !== message.senderId) {
        conversation.unreadCount[participantId] = (conversation.unreadCount[participantId] || 0) + 1;
      }
    });
  }
  
  return newMessage;
};

export const createConversation = (participants: string[], adId?: string): RealConversation => {
  const ad = adId ? realAds.find(a => a.id === adId) : undefined;
  
  const newConversation: RealConversation = {
    id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    participants,
    lastMessageAt: Date.now(),
    unreadCount: participants.reduce((acc, id) => ({ ...acc, [id]: 0 }), {}),
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    adId: ad?.id,
    adTitle: ad?.title,
    adPrice: ad?.price,
    adCurrency: ad?.currency,
    adImage: ad?.images[0],
    sellerId: ad?.seller.uid,
    buyerId: participants.find(id => id !== ad?.seller.uid),
    status: 'active',
    metadata: ad ? {
      adCategory: ad.category,
      adLocation: ad.location
    } : undefined
  };
  
  realConversations.push(newConversation);
  return newConversation;
};
