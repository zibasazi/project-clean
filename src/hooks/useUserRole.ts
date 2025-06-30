
'use client';

// This custom hook is deprecated and replaced by useAuth.
// Kept for compatibility, can be removed later.

import { useAuth } from './useAuth';

export type { UserProfile } from '@/contexts/AuthContext';

export function useUserRole() {
  return useAuth();
}
