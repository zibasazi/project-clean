'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, 
  CheckCircle, 
  MapPin, 
  Calendar, 
  Globe, 
  MessageCircle, 
  Users, 
  UserPlus, 
  UserMinus,
  X,
  ExternalLink
} from 'lucide-react';
import { socialService } from '@/lib/chat/social-service';
import type { ChatUser } from '@/lib/chat/types';

interface UserProfileProps {
  user: ChatUser;
  currentUserId?: string;
  onClose?: () => void;
  onStartChat?: (user: ChatUser) => void;
  showCloseButton?: boolean;
}

export function UserProfile({ 
  user, 
  currentUserId, 
  onClose, 
  onStartChat,
  showCloseButton = true 
}: UserProfileProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [followersCount, setFollowersCount] = useState(user.followersCount || 0);
  const [followingCount, setFollowingCount] = useState(user.followingCount || 0);

  useEffect(() => {
    if (currentUserId && user.id !== currentUserId) {
      checkFollowStatus();
    }
  }, [currentUserId, user.id]);

  const checkFollowStatus = async () => {
    if (!currentUserId || user.id === currentUserId) return;

    try {
      const following = await socialService.isFollowing(currentUserId, user.id);
      setIsFollowing(following);
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollow = async () => {
    if (!currentUserId || user.id === currentUserId) return;

    setIsLoading(true);
    try {
      if (isFollowing) {
        const success = await socialService.unfollowUser(user.id);
        if (success) {
          setIsFollowing(false);
          setFollowersCount(prev => Math.max(0, prev - 1));
        }
      } else {
        const success = await socialService.followUser(user.id);
        if (success) {
          setIsFollowing(true);
          setFollowersCount(prev => prev + 1);
        }
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChat = () => {
    if (onStartChat) {
      onStartChat(user);
    }
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'نامشخص';
    return new Date(timestamp).toLocaleDateString('fa-IR');
  };

  const formatLastSeen = (lastSeen?: number) => {
    if (!lastSeen) return 'نامشخص';
    
    const now = Date.now();
    const diff = now - lastSeen;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'همین الان';
    if (minutes < 60) return `${minutes} دقیقه پیش`;
    if (hours < 24) return `${hours} ساعت پیش`;
    if (days < 7) return `${days} روز پیش`;
    
    return formatDate(lastSeen);
  };

  return (
    <div className="bg-background border rounded-lg shadow-lg max-w-md w-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="text-lg font-semibold">پروفایل کاربر</h3>
        {showCloseButton && onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Profile Content */}
      <div className="p-4 space-y-4">
        {/* Avatar and Basic Info */}
        <div className="text-center space-y-3">
          <div className="relative inline-block">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.displayName || user.name}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-primary" />
              )}
            </div>
            {user.isOnline && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-background"></div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-center space-x-2 space-x-reverse">
              <h2 className="text-xl font-bold">{user.displayName || user.name}</h2>
              {user.isVerified && (
                <CheckCircle className="w-5 h-5 text-blue-500" />
              )}
            </div>
            <p className="text-muted-foreground">@{user.username}</p>
            {user.bio && (
              <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="space-y-1">
            <p className="text-2xl font-bold">{followersCount}</p>
            <p className="text-xs text-muted-foreground">دنبال‌کننده</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold">{followingCount}</p>
            <p className="text-xs text-muted-foreground">دنبال‌شده</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold">{user.postsCount || 0}</p>
            <p className="text-xs text-muted-foreground">پست</p>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2 text-sm">
          {user.location && (
            <div className="flex items-center space-x-2 space-x-reverse text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{user.location}</span>
            </div>
          )}
          
          {user.website && (
            <div className="flex items-center space-x-2 space-x-reverse text-muted-foreground">
              <Globe className="w-4 h-4" />
              <a 
                href={user.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors flex items-center space-x-1 space-x-reverse"
              >
                <span>{user.website}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          <div className="flex items-center space-x-2 space-x-reverse text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>عضو از {formatDate(user.joinedAt)}</span>
          </div>

          <div className="flex items-center space-x-2 space-x-reverse text-muted-foreground">
            <div className={`w-2 h-2 rounded-full ${user.isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <span>
              {user.isOnline ? 'آنلاین' : `آخرین بازدید ${formatLastSeen(user.lastSeen)}`}
            </span>
          </div>
        </div>

        {/* Social Links */}
        {user.socialLinks && Object.keys(user.socialLinks).length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm">شبکه‌های اجتماعی</h4>
            <div className="flex space-x-2 space-x-reverse">
              {user.socialLinks.telegram && (
                <a
                  href={user.socialLinks.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              {user.socialLinks.instagram && (
                <a
                  href={user.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-pink-500 text-white rounded-md hover:bg-pink-600 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        {currentUserId && user.id !== currentUserId && (
          <div className="flex space-x-2 space-x-reverse">
            <button
              onClick={handleFollow}
              disabled={isLoading}
              className={`flex-1 flex items-center justify-center space-x-2 space-x-reverse px-4 py-2 rounded-md transition-colors ${
                isFollowing
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground'
              }`}
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              ) : isFollowing ? (
                <>
                  <UserMinus className="w-4 h-4" />
                  <span>دنبال نکن</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>دنبال کن</span>
                </>
              )}
            </button>

            {onStartChat && (
              <button
                onClick={handleStartChat}
                className="flex-1 flex items-center justify-center space-x-2 space-x-reverse px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>شروع گفتگو</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
