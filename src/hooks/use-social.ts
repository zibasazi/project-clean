import { useState, useEffect, useCallback } from 'react';
import { ChatUser } from '@/lib/chat/types';

interface UseSocialOptions {
  userId?: string;
  autoLoad?: boolean;
}

export function useSocial({ userId, autoLoad = true }: UseSocialOptions = {}) {
  const [followers, setFollowers] = useState<ChatUser[]>([]);
  const [following, setFollowing] = useState<ChatUser[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFollowers = useCallback(async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/social/followers?userId=${userId}`);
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
  }, [userId]);

  const loadFollowing = useCallback(async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/social/following?userId=${userId}`);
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
  }, [userId]);

  const followUser = useCallback(async (targetUserId: string) => {
    try {
      setError(null);
      
      const response = await fetch('/api/social/follow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ followingId: targetUserId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to follow user');
      }
      
      // Refresh data
      await Promise.all([loadFollowers(), loadFollowing()]);
    } catch (err) {
      console.error('Error following user:', err);
      setError(err instanceof Error ? err.message : 'Failed to follow user');
      throw err;
    }
  }, [loadFollowers, loadFollowing]);

  const unfollowUser = useCallback(async (targetUserId: string) => {
    try {
      setError(null);
      
      const response = await fetch('/api/social/unfollow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ followingId: targetUserId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to unfollow user');
      }
      
      // Refresh data
      await Promise.all([loadFollowers(), loadFollowing()]);
    } catch (err) {
      console.error('Error unfollowing user:', err);
      setError(err instanceof Error ? err.message : 'Failed to unfollow user');
      throw err;
    }
  }, [loadFollowers, loadFollowing]);

  const refreshSocialData = useCallback(async () => {
    await Promise.all([loadFollowers(), loadFollowing()]);
  }, [loadFollowers, loadFollowing]);

  const isFollowing = useCallback((targetUserId: string) => {
    return following.some(user => user.id === targetUserId);
  }, [following]);

  // Auto-load data when userId changes
  useEffect(() => {
    if (userId && autoLoad) {
      refreshSocialData();
    }
  }, [userId, autoLoad, refreshSocialData]);

  return {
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
    isFollowing,
  };
}
