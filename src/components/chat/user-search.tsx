'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, User, Users, CheckCircle, X } from 'lucide-react';
import { socialService } from '@/lib/chat/social-service';
import type { ChatUser, UserSearchQuery } from '@/lib/chat/types';

interface UserSearchProps {
  onUserSelect?: (user: ChatUser) => void;
  onClose?: () => void;
  placeholder?: string;
  showCloseButton?: boolean;
}

export function UserSearch({ 
  onUserSelect, 
  onClose, 
  placeholder = "جستجوی کاربران...",
  showCloseButton = true 
}: UserSearchProps) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchType, setSearchType] = useState<'all' | 'username' | 'name'>('all');

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim().length >= 2) {
        performSearch();
      } else {
        setUsers([]);
        setHasSearched(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchType]);

  const performSearch = useCallback(async () => {
    if (query.trim().length < 2) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const searchQuery: UserSearchQuery = {
        query: query.trim(),
        type: searchType,
        limit: 20,
        offset: 0,
        onlineOnly: false,
        verifiedOnly: false,
      };

      const result = await socialService.searchUsers(searchQuery);
      setUsers(result.users);
    } catch (error) {
      console.error('Error searching users:', error);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, searchType]);

  const handleUserClick = (user: ChatUser) => {
    if (onUserSelect) {
      onUserSelect(user);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  return (
    <div className="bg-background border rounded-lg shadow-lg max-w-md w-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="text-lg font-semibold">جستجوی کاربران</h3>
        {showCloseButton && onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="w-full pr-10 pl-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            dir="rtl"
          />
        </div>

        {/* Search Type Tabs */}
        <div className="flex space-x-1 space-x-reverse">
          {[
            { value: 'all', label: 'همه', icon: Users },
            { value: 'username', label: 'نام کاربری', icon: User },
            { value: 'name', label: 'نام', icon: User },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setSearchType(value as any)}
              className={`flex items-center space-x-1 space-x-reverse px-3 py-1 rounded-md text-sm transition-colors ${
                searchType === value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="max-h-96 overflow-y-auto">
        {isLoading && (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="mr-2">در حال جستجو...</span>
          </div>
        )}

        {!isLoading && hasSearched && users.length === 0 && (
          <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
            <User className="w-12 h-12 mb-2" />
            <p>کاربری یافت نشد</p>
            <p className="text-sm">لطفاً کلمات کلیدی دیگری امتحان کنید</p>
          </div>
        )}

        {!isLoading && users.length > 0 && (
          <div className="space-y-1 p-2">
            {users.map((user) => (
              <div
                key={user.id}
                onClick={() => handleUserClick(user)}
                className="flex items-center space-x-3 space-x-reverse p-3 hover:bg-muted rounded-md cursor-pointer transition-colors"
              >
                {/* Avatar */}
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.displayName || user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  {user.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
                  )}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <p className="font-medium truncate">
                      {user.displayName || user.name}
                    </p>
                    {user.isVerified && (
                      <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    @{user.username}
                  </p>
                  {user.bio && (
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {user.bio}
                    </p>
                  )}
                </div>

                {/* Status */}
                <div className="text-right">
                  {user.isOnline ? (
                    <span className="text-xs text-green-600">آنلاین</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {user.lastSeen ? 'آفلاین' : 'نامشخص'}
                    </span>
                  )}
                  {user.followersCount !== undefined && (
                    <p className="text-xs text-muted-foreground">
                      {user.followersCount} دنبال‌کننده
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!hasSearched && (
          <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
            <Search className="w-12 h-12 mb-2" />
            <p>برای جستجوی کاربران شروع به تایپ کنید</p>
            <p className="text-sm">حداقل 2 کاراکتر وارد کنید</p>
          </div>
        )}
      </div>
    </div>
  );
}
