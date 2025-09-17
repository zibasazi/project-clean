// src/models/ad-ecosystem.ts

// --- User Model ---
export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: 'user' | 'business' | 'admin' | 'super-admin';
  phone?: string;
  createdAt: number;
  bio?: string;
  jumps?: number;
}

// --- Category Model ---
export interface Category {
  id: string;
  name: string;
  value: string;
  label: string;
  icon?: string;
  parent?: string | null;
  subCategories?: Category[];
  specificFields?: FormFieldDefinition[];
}

export interface FormFieldDefinition {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: any;
}

// --- Location Model ---
export interface Province {
  id: string;
  name: string;
  cities: City[];
}
export interface City {
  id: string;
  name: string;
  neighborhoods?: Neighborhood[];
}
export interface Neighborhood {
  name: string;
}

// --- Ad/Request Model ---
export interface Ad {
  id: string;
  title: string;
  userId: string;
  userName: string;
  username: string;
  avatarFallback: string;
  avatarImage?: string;
  email?: string;
  category: string;
  categoryPath: string;
  description: string;
  timestamp: number;
  province: string;
  city: string;
  neighborhood?: string;
  jumps: number;
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  specifics?: { [key: string]: any };
  images?: string[];
  views?: number;
  favorites?: string[];
  reports?: Report[];
  comments?: Comment[];
  history?: AdHistory[];
  payments?: Payment[];
}

// --- Report Model ---
export interface Report {
  id: string;
  adId: string;
  userId: string;
  reason: string;
  createdAt: number;
  status: 'pending' | 'reviewed' | 'rejected';
}

// --- Comment/Rating Model ---
export interface Comment {
  id: string;
  adId: string;
  userId: string;
  text: string;
  rating?: number;
  createdAt: number;
}

// --- Notification Model ---
export interface Notification {
  id: string;
  userId: string;
  type: string;
  message: string;
  adId?: string;
  createdAt: number;
  read: boolean;
}

// --- Payment Model ---
export interface Payment {
  id: string;
  adId: string;
  userId: string;
  amount: number;
  type: 'feature' | 'urgent' | 'highlight';
  status: 'pending' | 'paid' | 'failed';
  createdAt: number;
}

// --- Ad History Model ---
export interface AdHistory {
  id: string;
  adId: string;
  userId: string;
  action: string;
  timestamp: number;
}

// --- Tag Model ---
export interface Tag {
  id: string;
  name: string;
}

// --- Settings Model ---
export interface Settings {
  key: string;
  value: any;
}

// --- Role/Access Model ---
export type Role = 'user' | 'business' | 'admin' | 'super-admin';

export interface Access {
  userId: string;
  role: Role;
  permissions: string[];
}

// --- Message/Chat Model ---
export interface Message {
  id: string;
  adId: string;
  fromUserId: string;
  toUserId: string;
  text: string;
  createdAt: number;
  read: boolean;
}

// --- Bookmark/Favorite Model ---
export interface Favorite {
  userId: string;
  adId: string;
  createdAt: number;
}

// --- SEO Model ---
export interface SEO {
  adId: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
}
