// Test utilities for chat system

export const mockUser = {
  id: 'test-user-1',
  name: 'Test User',
  username: 'testuser',
  displayName: 'Test User',
  email: 'test@example.com',
  avatar: '',
  isOnline: true,
  lastSeen: Date.now(),
  role: 'user' as const,
  status: 'available' as const,
  isVerified: false,
  followersCount: 0,
  followingCount: 0,
  postsCount: 0,
  joinedAt: Date.now(),
  location: '',
  website: '',
  socialLinks: {},
};

export const mockConversation = {
  id: 'test-conversation-1',
  type: 'direct' as const,
  participants: ['test-user-1', 'test-user-2'],
  lastMessage: {
    id: 'test-message-1',
    content: 'Hello world!',
    senderId: 'test-user-1',
    timestamp: Date.now(),
    type: 'text' as const,
  },
  createdAt: Date.now(),
  updatedAt: Date.now(),
  isActive: true,
  metadata: {},
};

export const mockMessage = {
  id: 'test-message-1',
  conversationId: 'test-conversation-1',
  senderId: 'test-user-1',
  content: 'Hello world!',
  type: 'text' as const,
  timestamp: Date.now(),
  status: 'sent' as const,
  mentions: [],
  reactions: {},
};

export const createMockApiResponse = (data: any, success: boolean = true) => ({
  success,
  data,
  error: success ? null : 'Test error',
});

export const createMockError = (message: string) => ({
  success: false,
  data: null,
  error: message,
});

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockFetch = (response: any, delayMs: number = 0) => {
  return jest.fn(() => 
    delay(delayMs).then(() => ({
      ok: true,
      json: () => Promise.resolve(response),
    }))
  );
};

export const mockFetchError = (error: string, delayMs: number = 0) => {
  return jest.fn(() => 
    delay(delayMs).then(() => {
      throw new Error(error);
    })
  );
};
