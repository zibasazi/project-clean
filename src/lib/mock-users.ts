
export type MockUser = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  dataAiHint?: string;
  joinDate: string; // ISO string
  requestsCount: number;
  status: 'active' | 'banned';
};

export const MOCK_USERS: MockUser[] = [
  {
    id: 'user-1',
    name: 'سارا احمدی',
    email: 'sara.ahmadi@example.com',
    avatar: 'https://placehold.co/40x40.png',
    dataAiHint: 'woman portrait',
    joinDate: new Date('2023-01-15T09:30:00Z').toISOString(),
    requestsCount: 5,
    status: 'active',
  },
  {
    id: 'user-2',
    name: 'علی رضایی',
    email: 'ali.rezaei@example.com',
    avatar: 'https://placehold.co/40x40.png',
    dataAiHint: 'man portrait',
    joinDate: new Date('2023-02-20T14:00:00Z').toISOString(),
    requestsCount: 2,
    status: 'active',
  },
  {
    id: 'user-3',
    name: 'پیمان نوری',
    email: 'peyman.nouri@example.com',
    avatar: 'https://placehold.co/40x40.png',
    dataAiHint: 'man motorcycle',
    joinDate: new Date('2023-05-10T18:45:00Z').toISOString(),
    requestsCount: 8,
    status: 'banned',
  },
    {
    id: 'user-4',
    name: 'مینا کاظمی',
    email: 'mina.kazemi@example.com',
    avatar: 'https://placehold.co/40x40.png',
    dataAiHint: 'woman smile',
    joinDate: new Date('2023-08-01T11:20:00Z').toISOString(),
    requestsCount: 1,
    status: 'active',
  },
   {
    id: 'user-5',
    name: 'کاربر نمونه',
    email: 'email.demo@example.com',
    avatar: 'https://placehold.co/40x40.png',
    dataAiHint: 'person avatar',
    joinDate: new Date('2024-01-01T10:00:00Z').toISOString(),
    requestsCount: 1,
    status: 'active',
  },
];
