'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { onlineStatusService, UserPresence } from '@/lib/chat/online-status-service';
import { 
  Circle, 
  Clock, 
  Eye, 
  EyeOff, 
  MoreHorizontal,
  Settings,
  UserPlus,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface OnlineStatusIndicatorProps {
  userId: string;
  userName: string;
  userAvatar?: string;
  showStatus?: boolean;
  showLastSeen?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const OnlineStatusIndicator: React.FC<OnlineStatusIndicatorProps> = ({
  userId,
  userName,
  userAvatar,
  showStatus = true,
  showLastSeen = true,
  size = 'md',
  className,
}) => {
  const [presence, setPresence] = useState<UserPresence | null>(null);

  useEffect(() => {
    const unsubscribe = onlineStatusService.subscribe((allPresence) => {
      const userPresence = allPresence.find(p => p.userId === userId);
      setPresence(userPresence || null);
    });

    return unsubscribe;
  }, [userId]);

  if (!presence) {
    return (
      <div className={cn('flex items-center space-x-2', className)}>
        <div className="relative">
          <Avatar className={getSizeClasses(size)}>
            <AvatarImage src={userAvatar} alt={userName} />
            <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-gray-400 rounded-full border-2 border-white dark:border-gray-900" />
        </div>
        {showStatus && (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {userName}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              آفلاین
            </span>
          </div>
        )}
      </div>
    );
  }

  const isOnline = presence.isOnline;
  const statusColor = onlineStatusService.getStatusColor(presence.status);
  const statusIcon = onlineStatusService.getStatusIcon(presence.status);
  const statusText = onlineStatusService.getStatusText(presence.status);
  const lastSeenText = onlineStatusService.formatLastSeen(presence.lastSeen);

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <div className="relative">
        <Avatar className={getSizeClasses(size)}>
          <AvatarImage src={userAvatar} alt={userName} />
          <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className={cn(
          'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900',
          isOnline ? 'bg-green-500' : 'bg-gray-400'
        )} />
      </div>
      
      {showStatus && (
        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {userName}
            </span>
            {isOnline && (
              <Badge 
                variant="secondary" 
                className={cn('text-xs', statusColor)}
              >
                {statusIcon} {statusText}
              </Badge>
            )}
          </div>
          
          {showLastSeen && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {isOnline ? 'آنلاین' : lastSeenText}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// Online users list component
interface OnlineUsersListProps {
  className?: string;
  maxUsers?: number;
  showCount?: boolean;
}

export const OnlineUsersList: React.FC<OnlineUsersListProps> = ({
  className,
  maxUsers = 10,
  showCount = true,
}) => {
  const [onlineUsers, setOnlineUsers] = useState<UserPresence[]>([]);

  useEffect(() => {
    const unsubscribe = onlineStatusService.subscribe((allPresence) => {
      const online = allPresence
        .filter(p => p.isOnline)
        .slice(0, maxUsers);
      setOnlineUsers(online);
    });

    return unsubscribe;
  }, [maxUsers]);

  if (onlineUsers.length === 0) {
    return (
      <div className={cn('text-center py-4', className)}>
        <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          هیچ کاربر آنلاینی وجود ندارد
        </p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {showCount && (
        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            کاربران آنلاین ({onlineUsers.length})
          </span>
        </div>
      )}
      
      <div className="space-y-1">
        {onlineUsers.map((user) => (
          <OnlineStatusIndicator
            key={user.userId}
            userId={user.userId}
            userName={`کاربر ${user.userId.slice(-4)}`}
            showStatus={true}
            showLastSeen={false}
            size="sm"
            className="px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md"
          />
        ))}
      </div>
    </div>
  );
};

// Status selector component
interface StatusSelectorProps {
  currentUserId: string;
  onStatusChange?: (status: 'available' | 'busy' | 'away' | 'invisible') => void;
  className?: string;
}

export const StatusSelector: React.FC<StatusSelectorProps> = ({
  currentUserId,
  onStatusChange,
  className,
}) => {
  const [currentStatus, setCurrentStatus] = useState<'available' | 'busy' | 'away' | 'invisible'>('available');

  useEffect(() => {
    const unsubscribe = onlineStatusService.subscribe((allPresence) => {
      const userPresence = allPresence.find(p => p.userId === currentUserId);
      if (userPresence) {
        setCurrentStatus(userPresence.status);
      }
    });

    return unsubscribe;
  }, [currentUserId]);

  const handleStatusChange = (status: 'available' | 'busy' | 'away' | 'invisible') => {
    onlineStatusService.updateUserStatus(currentUserId, status);
    setCurrentStatus(status);
    onStatusChange?.(status);
  };

  const statusOptions = [
    { value: 'available' as const, label: 'در دسترس', icon: '🟢', color: 'text-green-500' },
    { value: 'busy' as const, label: 'مشغول', icon: '🔴', color: 'text-red-500' },
    { value: 'away' as const, label: 'دور از دسترس', icon: '🟡', color: 'text-yellow-500' },
    { value: 'invisible' as const, label: 'نامرئی', icon: '⚪', color: 'text-gray-500' },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={cn('gap-2', className)}>
          <span className={onlineStatusService.getStatusColor(currentStatus)}>
            {onlineStatusService.getStatusIcon(currentStatus)}
          </span>
          {onlineStatusService.getStatusText(currentStatus)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>وضعیت آنلاین</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {statusOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleStatusChange(option.value)}
            className="flex items-center gap-2"
          >
            <span className={option.color}>{option.icon}</span>
            <span>{option.label}</span>
            {currentStatus === option.value && (
              <Circle className="w-3 h-3 ml-auto text-blue-500" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Helper function for size classes
function getSizeClasses(size: 'sm' | 'md' | 'lg'): string {
  switch (size) {
    case 'sm':
      return 'w-6 h-6';
    case 'md':
      return 'w-8 h-8';
    case 'lg':
      return 'w-12 h-12';
    default:
      return 'w-8 h-8';
  }
}
