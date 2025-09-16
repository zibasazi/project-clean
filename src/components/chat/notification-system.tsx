'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { AdvancedButton } from '@/components/ui/advanced-button';
import { 
  Bell, 
  X, 
  Check, 
  CheckCheck, 
  MessageCircle, 
  User, 
  Phone, 
  Video,
  Volume2,
  VolumeX,
  Settings,
  Trash2,
  Archive,
  Star
} from 'lucide-react';

export interface Notification {
  id: string;
  type: 'message' | 'call' | 'video_call' | 'system' | 'mention';
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  isArchived: boolean;
  isStarred: boolean;
  senderId?: string;
  senderName?: string;
  conversationId?: string;
  messageId?: string;
  avatar?: string;
  priority: 'low' | 'medium' | 'high';
  actions?: NotificationAction[];
}

export interface NotificationAction {
  id: string;
  label: string;
  action: () => void;
  variant?: 'primary' | 'secondary' | 'destructive';
}

export interface NotificationSystemProps {
  notifications: Notification[];
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
  onArchive: (notificationId: string) => void;
  onStar: (notificationId: string) => void;
  onDelete: (notificationId: string) => void;
  onAction: (notificationId: string, actionId: string) => void;
  className?: string;
}

export const NotificationSystem: React.FC<NotificationSystemProps> = ({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onArchive,
  onStar,
  onDelete,
  onAction,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'archived' | 'starred'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Filter notifications based on current filter
  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.isRead;
      case 'archived':
        return notification.isArchived;
      case 'starred':
        return notification.isStarred;
      default:
        return !notification.isArchived;
    }
  });

  // Get unread count
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Play notification sound
  const playNotificationSound = () => {
    if (soundEnabled && !isPlayingSound) {
      setIsPlayingSound(true);
      
      // Create audio context for notification sound
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
      
      setTimeout(() => setIsPlayingSound(false), 300);
    }
  };

  // Show browser notification
  const showBrowserNotification = (notification: Notification) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: notification.avatar || '/favicon.ico',
        tag: notification.id,
        requireInteraction: notification.priority === 'high'
      });
    }
  };

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return Notification.permission === 'granted';
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
    
    // Handle different notification types
    switch (notification.type) {
      case 'message':
        // Navigate to conversation
        if (notification.conversationId) {
          // Navigate to conversation
          console.log('Navigate to conversation:', notification.conversationId);
        }
        break;
      case 'call':
      case 'video_call':
        // Handle call
        console.log('Handle call:', notification.type);
        break;
      default:
        break;
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) {
      return 'همین الان';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} دقیقه پیش`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} ساعت پیش`;
    } else {
      return date.toLocaleDateString('fa-IR');
    }
  };

  // Get notification icon
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'message':
        return MessageCircle;
      case 'call':
        return Phone;
      case 'video_call':
        return Video;
      case 'mention':
        return User;
      default:
        return Bell;
    }
  };

  // Get priority color
  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high':
        return 'border-red-500 bg-red-50 dark:bg-red-900/20';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
      default:
        return 'border-gray-200 dark:border-gray-700';
    }
  };

  // Close notification panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Play sound for new notifications
  useEffect(() => {
    const newNotifications = notifications.filter(n => !n.isRead);
    if (newNotifications.length > 0) {
      playNotificationSound();
      showBrowserNotification(newNotifications[0]);
    }
  }, [notifications]);

  return (
    <div className={cn('relative', className)} ref={notificationRef}>
      {/* Notification Bell */}
      <AdvancedButton
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
        aria-label="اعلان‌ها"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </AdvancedButton>

      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                اعلان‌ها
              </h3>
              <div className="flex items-center gap-2">
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </AdvancedButton>
                <AdvancedButton
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAllAsRead}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <CheckCheck className="w-4 h-4" />
                </AdvancedButton>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-1">
              {[
                { id: 'all', label: 'همه' },
                { id: 'unread', label: 'خوانده نشده' },
                { id: 'starred', label: 'ستاره‌دار' },
                { id: 'archived', label: 'آرشیو' }
              ].map((filterOption) => (
                <AdvancedButton
                  key={filterOption.id}
                  variant={filter === filterOption.id ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setFilter(filterOption.id as any)}
                  className="text-xs"
                >
                  {filterOption.label}
                </AdvancedButton>
              ))}
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-64 overflow-y-auto">
            {filteredNotifications.length > 0 ? (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredNotifications.map((notification) => {
                  const Icon = getNotificationIcon(notification.type);
                  return (
                    <div
                      key={notification.id}
                      className={cn(
                        'p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer',
                        !notification.isRead && 'bg-blue-50 dark:bg-blue-900/20',
                        getPriorityColor(notification.priority)
                      )}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          {notification.avatar ? (
                            <img
                              src={notification.avatar}
                              alt={notification.senderName}
                              className="w-8 h-8 rounded-full"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                              <Icon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {notification.title}
                            </h4>
                            <div className="flex items-center gap-1">
                              {notification.isStarred && (
                                <Star className="w-3 h-3 text-yellow-500" />
                              )}
                              {!notification.isRead && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                              )}
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {formatTimestamp(notification.timestamp)}
                            </span>
                            
                            <div className="flex items-center gap-1">
                              {!notification.isRead && (
                                <AdvancedButton
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onMarkAsRead(notification.id);
                                  }}
                                  className="text-gray-500 hover:text-gray-700 p-1"
                                >
                                  <Check className="w-3 h-3" />
                                </AdvancedButton>
                              )}
                              
                              <AdvancedButton
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onStar(notification.id);
                                }}
                                className="text-gray-500 hover:text-gray-700 p-1"
                              >
                                <Star className={cn(
                                  "w-3 h-3",
                                  notification.isStarred && "text-yellow-500"
                                )} />
                              </AdvancedButton>
                              
                              <AdvancedButton
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onArchive(notification.id);
                                }}
                                className="text-gray-500 hover:text-gray-700 p-1"
                              >
                                <Archive className="w-3 h-3" />
                              </AdvancedButton>
                              
                              <AdvancedButton
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDelete(notification.id);
                                }}
                                className="text-red-500 hover:text-red-700 p-1"
                              >
                                <Trash2 className="w-3 h-3" />
                              </AdvancedButton>
                            </div>
                          </div>
                          
                          {/* Actions */}
                          {notification.actions && notification.actions.length > 0 && (
                            <div className="mt-2 flex gap-2">
                              {notification.actions.map((action) => (
                                <AdvancedButton
                                  key={action.id}
                                  variant={action.variant || 'secondary'}
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAction(notification.id, action.id);
                                  }}
                                  className="text-xs"
                                >
                                  {action.label}
                                </AdvancedButton>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
                <Bell className="w-12 h-12 mb-2" />
                <p className="text-sm">اعلانی وجود ندارد</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationSystem;
