
'use client';

import { useAuth } from './useAuth';
import type { UserProfile as UserProfileType } from '@/contexts/AuthContext';

// Export the type so other files can use it.
export type UserProfile = UserProfileType;

export function useUserRole() {
  return useAuth();
}
