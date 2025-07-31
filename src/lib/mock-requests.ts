import type { Timestamp } from 'firebase/firestore';

export type Request = {
  id: string; // Document ID from Firestore
  title: string;
  userId: string; 
  userName: string;
  username: string; // The unique @id for linking to public profiles
  avatarFallback: string;
  avatarImage?: string;
  email?: string; // Contact email of the user
  dataAiHint?: string;
  category: string; // This will now be the slug/value for filtering, e.g., "real-estate-apartment-sale"
  categoryPath: string; // This is the display path, e.g., "املاک / فروش مسکونی / آپارتمان"
  description: string;
  timestamp: number; // Changed from Timestamp to number (milliseconds for serialization)
  province: string;
  city: string;
  neighborhood?: string;
  jumps?: number;
  status: 'pending' | 'approved' | 'rejected';
  specifics?: { [key: string]: any }; // Structured data for specific fields
};

// This is a new type definition for user profiles, separate from Firebase Auth User
export interface UserProfile {
  uid: string;
  email: string | null;
  phoneNumber: string | null;
  displayName: string | null;
  photoURL?: string | null;
  username: string; // The unique @id
  bio?: string;
  createdAt: number; // Storing as number (milliseconds) for serialization safety
  role: 'user' | 'business' | 'admin' | 'super-admin';
}

export type CategoryTrait = {
  id: string;
  name: string;
  type: 'text' | 'number' | 'tags' | 'gallery';
  description?: string;
};

export interface Business {
  id: string; // Document ID from Firestore
  userId: string;
  userName: string;
  username: string;
  businessName: string;
  description: string;
  category: string;
  categoryPath: string;
  province: string;
  city: string;
  timestamp: number;
  status: 'pending' | 'approved' | 'rejected';
  avatarImage?: string | null;
  coverImage?: string | null;
  avatarFallback: string;
  traits: Record<string, any>; // For dynamic, structured data based on category
}


// This file is now only used for type definition.
// The mock data array is kept empty to prevent breaking imports in other files.
// Data is now fetched directly from Firestore.
export const MOCK_REQUESTS: Request[] = [];
