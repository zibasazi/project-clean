import type { Request as RequestData } from './mock-requests';

// Mock users data
export const mockUsers = [
  {
    id: 'user1',
    name: 'احمد محمدی',
    username: 'ahmad_mohammadi',
    email: 'ahmad@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user2',
    name: 'فاطمه احمدی',
    username: 'fatemeh_ahmadi',
    email: 'fatemeh@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user3',
    name: 'علی رضایی',
    username: 'ali_rezaei',
    email: 'ali@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user4',
    name: 'زهرا کریمی',
    username: 'zahra_karimi',
    email: 'zahra@example.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user5',
    name: 'محمد حسینی',
    username: 'mohammad_hosseini',
    email: 'mohammad@example.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user6',
    name: 'مریم نوری',
    username: 'maryam_nouri',
    email: 'maryam@example.com',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user7',
    name: 'حسن صادقی',
    username: 'hasan_sadeghi',
    email: 'hasan@example.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
  {
    id: 'user8',
    name: 'نرگس مرادی',
    username: 'narges_moradi',
    email: 'narges@example.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    role: 'user' as const,
  },
];

// Import real requests
import { realRequests } from './data/real-requests';

// Mock requests data with various categories (using real data)
export const mockRequests: RequestData[] = realRequests;

// Function to get random user
export function getRandomUser() {
  return mockUsers[Math.floor(Math.random() * mockUsers.length)];
}

// Function to get requests by category
export function getRequestsByCategory(category: string) {
  return mockRequests.filter(request => request.category === category);
}

// Function to get requests by user
export function getRequestsByUser(userId: string) {
  return mockRequests.filter(request => request.userId === userId);
}
