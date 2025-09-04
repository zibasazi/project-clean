import { USE_LOCAL_BACKEND, LOCAL_API_BASE } from '@/lib/runtime-config';

// Types
export interface User {
  uid: string;
  email: string;
  displayName: string;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  traits: any[];
  createdAt: number;
}

export interface Request {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  userId: string;
  createdAt: number;
}

export interface Business {
  id: string;
  name: string;
  description: string;
  userId: string;
  createdAt: number;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  type: string;
  mediaUrl?: string;
  timestamp: number;
}

// Backend Adapter Interface
export interface IBackendAdapter {
  // Auth
  login(email: string, password: string): Promise<{ user: User; token: string }>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  addCategory(category: Omit<Category, 'id' | 'createdAt'>): Promise<Category>;
  
  // Requests
  getRequests(): Promise<Request[]>;
  getRequest(id: string): Promise<Request>;
  addRequest(request: Omit<Request, 'id' | 'createdAt'>): Promise<Request>;
  
  // Businesses
  getBusinesses(): Promise<Business[]>;
  addBusiness(business: Omit<Business, 'id' | 'createdAt'>): Promise<Business>;
  
  // Chat
  getConversations(uid: string): Promise<any[]>;
  getMessages(conversationId: string): Promise<Message[]>;
  sendMessage(data: {
    conversationId: string;
    senderId: string;
    recipientId: string;
    text: string;
    type?: string;
    mediaUrl?: string;
  }): Promise<{ success: boolean; id: string }>;
}

// Local Backend Adapter
class LocalBackendAdapter implements IBackendAdapter {
  private async fetch(endpoint: string, options?: RequestInit) {
    const url = `${LOCAL_API_BASE}${endpoint}`;
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  async login(email: string, password: string) {
    return this.fetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getCategories() {
    return this.fetch('/categories');
  }

  async addCategory(category: Omit<Category, 'id' | 'createdAt'>) {
    return this.fetch('/categories', {
      method: 'POST',
      body: JSON.stringify(category),
    });
  }

  async getRequests() {
    return this.fetch('/requests');
  }

  async getRequest(id: string) {
    return this.fetch(`/requests/${id}`);
  }

  async addRequest(request: Omit<Request, 'id' | 'createdAt'>) {
    return this.fetch('/requests', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getBusinesses() {
    return this.fetch('/businesses');
  }

  async addBusiness(business: Omit<Business, 'id' | 'createdAt'>) {
    return this.fetch('/businesses', {
      method: 'POST',
      body: JSON.stringify(business),
    });
  }

  async getConversations(uid: string) {
    return this.fetch(`/conversations/${uid}`);
  }

  async getMessages(conversationId: string) {
    return this.fetch(`/messages/${conversationId}`);
  }

  async sendMessage(data: {
    conversationId: string;
    senderId: string;
    recipientId: string;
    text: string;
    type?: string;
    mediaUrl?: string;
  }) {
    return this.fetch('/send-message', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

// Firebase Adapter (existing Firebase functions)
class FirebaseAdapter implements IBackendAdapter {
  async login(email: string, password: string) {
    // Use existing Firebase Auth
    throw new Error('Firebase auth not implemented in adapter yet');
  }

  async getCategories() {
    // Use existing Firebase actions
    throw new Error('Firebase categories not implemented in adapter yet');
  }

  async addCategory(category: Omit<Category, 'id' | 'createdAt'>) {
    throw new Error('Firebase add category not implemented in adapter yet');
  }

  async getRequests() {
    throw new Error('Firebase requests not implemented in adapter yet');
  }

  async getRequest(id: string) {
    throw new Error('Firebase get request not implemented in adapter yet');
  }

  async addRequest(request: Omit<Request, 'id' | 'createdAt'>) {
    throw new Error('Firebase add request not implemented in adapter yet');
  }

  async getBusinesses() {
    throw new Error('Firebase businesses not implemented in adapter yet');
  }

  async addBusiness(business: Omit<Business, 'id' | 'createdAt'>) {
    throw new Error('Firebase add business not implemented in adapter yet');
  }

  async getConversations(uid: string) {
    throw new Error('Firebase conversations not implemented in adapter yet');
  }

  async getMessages(conversationId: string) {
    throw new Error('Firebase messages not implemented in adapter yet');
  }

  async sendMessage(data: any) {
    throw new Error('Firebase send message not implemented in adapter yet');
  }
}

// Export the appropriate adapter
export const backendAdapter: IBackendAdapter = USE_LOCAL_BACKEND 
  ? new LocalBackendAdapter() 
  : new FirebaseAdapter();

export default backendAdapter;
