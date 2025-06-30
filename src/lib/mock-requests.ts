
import type { Timestamp } from 'firebase/firestore';

export type Request = {
  id: string; // Document ID from Firestore
  userId: string; // UID from Firebase Auth
  userName: string;
  avatarFallback: string;
  avatarImage?: string;
  dataAiHint?: string;
  category: string;
  description: string;
  timestamp: number; // Changed from Timestamp to number (milliseconds for serialization)
  location: string;
  jumps?: number;
  isOwnRequest?: boolean; // This will be calculated on the client
  specifics?: { [key: string]: any }; // Structured data for specific fields
};

// This file is now only used for type definition.
// The mock data array is kept empty to prevent breaking imports in other files.
// Data is now fetched directly from Firestore.
export const MOCK_REQUESTS: Request[] = [];
