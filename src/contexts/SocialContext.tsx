'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ChatUser } from '@/lib/chat/types';

interface SocialContextType {
  followers: ChatUser[];
  following: ChatUser[];
  followersCount: number;
  followingCount: number;
  isLoading: boolean;
  error: string | null;
  followUser: (userId: string) => Promise<void>;
  unfollowUser: (userId: string) => Promise<void>;
  loadFollowers: () => Promise<void>;
  loadFollowing: () => Promise<void>;
  refreshSocialData: () => Promise<void>;
}

const SocialContext = createContext<SocialContextType | undefined>(undefined);

interface SocialProviderProps {
  children: ReactNode;
  currentUserId?: string;
}

export function SocialProvider({ children, currentUserId }: SocialProviderProps) {
  const [followers, setFollowers] = useState<ChatUser[]>([]);
  const [following, setFollowing] = useState<ChatUser[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFollowers = async () => {
    if (!currentUserId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/social/followers?userId=${currentUserId}`);
      if (!response.ok) {
        throw new Error('Failed to load followers');
      }
      
      const data = await response.json();
      setFollowers(data.followers || []);
      setFollowersCount(data.followersCount || 0);
    } catch (err) {
      console.error('Error loading followers:', err);
      setError(err instanceof Error ? err.message : 'Failed to load followers');
    } finally {
      setIsLoading(false);
    }
  };

  const loadFollowing = async () => {
    if (!currentUserId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/social/following?userId=${currentUserId}`);
      if (!response.ok) {
        throw new Error('Failed to load following');
      }
      
      const data = await response.json();
      setFollowing(data.following || []);
      setFollowingCount(data.followingCount || 0);
    } catch (err) {
      console.error('Error loading following:', err);
      setError(err instanceof Error ? err.message : 'Failed to load following');
    } finally {
      setIsLoading(false);
    }
  };

  const followUser = async (userId: string) => {
    try {
      setError(null);
      
      const response = await fetch('/api/social/follow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ followingId: userId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to follow user');
      }
      
      // Refresh social data
      await refreshSocialData();
    } catch (err) {
      console.error('Error following user:', err);
      setError(err instanceof Error ? err.message : 'Failed to follow user');
      throw err;
    }
  };

  const unfollowUser = async (userId: string) => {
    try {
      setError(null);
      
      const response = await fetch('/api/social/unfollow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ followingId: userId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to unfollow user');
      }
      
      // Refresh social data
      await refreshSocialData();
    } catch (err) {
      console.error('Error unfollowing user:', err);
      setError(err instanceof Error ? err.message : 'Failed to unfollow user');
      throw err;
    }
  };

  const refreshSocialData = async () => {
    await Promise.all([loadFollowers(), loadFollowing()]);
  };

  // Load data when currentUserId changes
  useEffect(() => {
    if (currentUserId) {
      refreshSocialData();
    }
  }, [currentUserId]);

  const contextValue: SocialContextType = {
    followers,
    following,
    followersCount,
    followingCount,
    isLoading,
    error,
    followUser,
    unfollowUser,
    loadFollowers,
    loadFollowing,
    refreshSocialData,
  };

  return (
    <SocialContext.Provider value={contextValue}>
      {children}
    </SocialContext.Provider>
  );
}

export function useSocial() {
  const context = useContext(SocialContext);
  if (context === undefined) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
}
