// Social Network Service
// Handles user search, following, mentions, and social features

import type { 
  ChatUser, 
  UserSearchQuery, 
  UserSearchResult, 
  UserFollow, 
  UserMention,
  UserActivity 
} from './types';

class SocialService {
  private baseUrl: string;
  private ws: WebSocket | null = null;

  constructor(baseUrl: string = 'http://localhost:9002') {
    this.baseUrl = baseUrl;
  }

  // User Search
  async searchUsers(query: UserSearchQuery): Promise<UserSearchResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/search-users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(query),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  // Get user by username
  async getUserByUsername(username: string): Promise<ChatUser | null> {
    try {
      // Remove @ if present
      const cleanUsername = username.replace('@', '');
      
      const response = await fetch(`${this.baseUrl}/api/social/user/${cleanUsername}`);
      
      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting user by username:', error);
      return null;
    }
  }

  // Get user profile
  async getUserProfile(userId: string): Promise<ChatUser | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/profile/${userId}`);
      
      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  // Follow user
  async followUser(userId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/follow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Error following user:', error);
      return false;
    }
  }

  // Unfollow user
  async unfollowUser(userId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/unfollow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Error unfollowing user:', error);
      return false;
    }
  }

  // Get followers
  async getFollowers(userId: string, limit: number = 20, offset: number = 0): Promise<ChatUser[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/followers/${userId}?limit=${limit}&offset=${offset}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting followers:', error);
      return [];
    }
  }

  // Get following
  async getFollowing(userId: string, limit: number = 20, offset: number = 0): Promise<ChatUser[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/following/${userId}?limit=${limit}&offset=${offset}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting following:', error);
      return [];
    }
  }

  // Check if user is following another user
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/is-following/${followerId}/${followingId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error checking follow status:', error);
      return false;
    }
  }

  // Update user profile
  async updateProfile(profileData: Partial<ChatUser>): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Error updating profile:', error);
      return false;
    }
  }

  // Check username availability
  async isUsernameAvailable(username: string): Promise<boolean> {
    try {
      const cleanUsername = username.replace('@', '');
      const response = await fetch(`${this.baseUrl}/api/social/username-available/${cleanUsername}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error checking username availability:', error);
      return false;
    }
  }

  // Get user activity
  async getUserActivity(userId: string, limit: number = 20, offset: number = 0): Promise<UserActivity[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/activity/${userId}?limit=${limit}&offset=${offset}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting user activity:', error);
      return [];
    }
  }

  // Parse mentions from text
  parseMentions(text: string): { username: string; position: number; length: number }[] {
    const mentionRegex = /@(\w+)/g;
    const mentions: { username: string; position: number; length: number }[] = [];
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push({
        username: match[1],
        position: match.index,
        length: match[0].length,
      });
    }

    return mentions;
  }

  // Replace mentions with clickable links
  formatMentions(text: string): string {
    return text.replace(/@(\w+)/g, '<span class="mention" data-username="$1">@$1</span>');
  }

  // Get trending users
  async getTrendingUsers(limit: number = 10): Promise<ChatUser[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/trending?limit=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting trending users:', error);
      return [];
    }
  }

  // Get suggested users
  async getSuggestedUsers(limit: number = 10): Promise<ChatUser[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/social/suggested?limit=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error getting suggested users:', error);
      return [];
    }
  }
}

// Create singleton instance
export const socialService = new SocialService();
export default socialService;
